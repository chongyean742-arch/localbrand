import express from 'express';
import Order from '../models/Order.js';
import PaymentSession from '../models/PaymentSession.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { sendReceiptEmail } from '../utils/mailer.js';
import { buildDynamicKhqr, getEffectiveBakongConfig } from './payments.js';
import { notifyAdminNewOrder } from '../utils/telegram.js';

const router = express.Router();

const KHR_RATE = 4100;

const maskPhone = (phone = '') => {
  const digits = String(phone).trim();
  if (digits.length <= 4) return '****';
  return `${digits.slice(0, 3)} *** ${digits.slice(-3)}`;
};

router.post('/', requireAuth, async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
  }

  try {
    const {
      items,
      couponCode,
      shippingCarrier,
      paymentMethod,
      customerName,
      customerPhone,
      selectedProvince,
      customerDistrict,
      customerAddress,
      customerNote,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart items are required' });
    }
    if (!['VET', 'JND'].includes(shippingCarrier)) {
      return res.status(400).json({ error: 'Invalid shipping carrier' });
    }
    if (!['KHQR', 'ABA', 'ACLEDA', 'COD'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Invalid payment method' });
    }
    if (!customerName || !customerPhone || !selectedProvince || !customerDistrict || !customerAddress) {
      return res.status(400).json({ error: 'Please complete all required shipping address fields' });
    }

    const requestedIds = items.map((item) => Number(item.id ?? item.productId));
    const dbProducts = await Product.find({ id: { $in: requestedIds } });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    const normalizedItems = [];

    for (const item of items) {
      const pid = Number(item.id ?? item.productId);
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const product = productMap.get(pid);

      if (!product) {
        return res.status(404).json({ error: `Product #${pid} is no longer available` });
      }
      if (product.stock < qty) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }

      subtotal += product.price * qty;
      normalizedItems.push({
        productId: product.id,
        name: product.name,
        nameKm: product.nameKm,
        category: product.category,
        color: product.color,
        selectedSize: String(item.selectedSize || '').trim(),
        price: product.price,
        quantity: qty,
        image: product.image,
      });
    }

    const normalizedCoupon = String(couponCode || '').trim().toUpperCase();
    const isTest010 = normalizedCoupon === 'TEST010';
    const discount = isTest010
      ? (subtotal > 0.10 ? Number((subtotal - 0.10).toFixed(2)) : 0)
      : (normalizedCoupon === 'WELCOME10' ? Number((subtotal * 0.1).toFixed(2)) : 0);
    const afterDiscount = Math.max(0, Number((subtotal - discount).toFixed(2)));

    const isPhnomPenh = String(selectedProvince).includes('Phnom Penh');
    const shippingFee = isTest010 || isPhnomPenh || afterDiscount >= 50
      ? 0
      : (shippingCarrier === 'VET' ? 2.00 : 2.50);
    const total = Number((afterDiscount + shippingFee).toFixed(2));
    const totalKhr = Math.round(total * KHR_RATE);

    const prefix = shippingCarrier === 'VET' ? 'VET' : 'JT';
    const orderNumber = `${prefix}-KH${Math.floor(100000 + Math.random() * 900000)}`;
    const userId = req.user?.userId && req.user.userId !== 'env-admin' ? req.user.userId : null;

    const orderData = {
      orderNumber,
      userId,
      items: normalizedItems,
      subtotal,
      discount,
      couponCode: discount > 0 ? normalizedCoupon : '',
      shippingFee,
      total,
      totalKhr,
      shippingCarrier,
      paymentMethod,
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      selectedProvince: String(selectedProvince).trim(),
      customerDistrict: String(customerDistrict).trim(),
      customerAddress: String(customerAddress).trim(),
      customerNote: String(customerNote || '').trim(),
    };

    // COD creates a confirmed-pending-delivery Order immediately and reserves stock atomically
    if (paymentMethod === 'COD') {
      const decremented = [];
      for (const item of normalizedItems) {
        const updated = await Product.findOneAndUpdate(
          { id: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
        );
        if (!updated) {
          for (const prev of decremented) {
            await Product.updateOne({ id: prev.productId }, { $inc: { stock: prev.quantity } });
          }
          return res.status(409).json({ error: `${item.name} just sold out. Please adjust your bag.` });
        }
        decremented.push(item);
      }

      const order = await Order.create({
        ...orderData,
        paymentStatus: 'Pending',
        status: 'Processing',
      });
      sendReceiptEmail(order).catch(() => {});

      void notifyAdminNewOrder({ order, trigger: 'cod' });

      return res.status(201).json({ order });
    }

    // Online/KHQR checkout stays in PaymentSession until Bakong confirms payment (prevents unpaid orders & stock lockup)
    const cfg = await getEffectiveBakongConfig();
    let khqrFields = {};
    let khqrPayload = null;

    if (cfg.bakongAccountId) {
      try {
        const generated = await buildDynamicKhqr({
          cfg,
          amountUsd: total,
          billNumber: orderNumber,
        });
        khqrFields = {
          khqrMd5: generated.md5,
          khqrAccountId: cfg.bakongAccountId,
          khqrString: generated.qrString,
          khqrCurrency: generated.currency,
          khqrAmount: generated.amount,
          khqrExpiresAt: generated.expiresAt,
        };
        khqrPayload = {
          configured: true,
          autoVerifyEnabled: cfg.autoVerifyReady,
          paid: false,
          paymentStatus: 'Pending',
          orderNumber,
          bakongAccountId: cfg.bakongAccountId,
          merchantName: cfg.merchantName,
          currency: generated.currency,
          amount: generated.amount,
          amountFormatted: generated.currency === 'KHR'
            ? `៛${Math.round(generated.amount).toLocaleString()}`
            : `$${Number(generated.amount).toFixed(2)}`,
          qrString: generated.qrString,
          qrDataUrl: generated.qrDataUrl,
          md5: generated.md5,
          expiresAt: generated.expiresAt,
        };
      } catch (qrError) {
        khqrPayload = {
          configured: true,
          autoVerifyEnabled: cfg.autoVerifyReady,
          paid: false,
          paymentStatus: 'Pending',
          orderNumber,
          merchantName: cfg.merchantName,
          error: qrError.message,
        };
      }
    } else {
      khqrPayload = {
        configured: false,
        autoVerifyEnabled: false,
        paid: false,
        paymentStatus: 'Pending',
        orderNumber,
        merchantName: cfg.merchantName,
        error: 'Bakong Account ID is not configured yet. Set it in Admin → Settings or backend/.env.',
      };
    }

    const session = await PaymentSession.create({
      ...orderData,
      ...khqrFields,
      status: 'Pending',
    });

    return res.status(201).json({
      isPaymentSession: true,
      order: {
        ...session.toObject(),
        paymentStatus: 'Pending',
        status: 'Pending Payment',
      },
      khqr: khqrPayload,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/mine', requireAuth, async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const orders = await Order.find({
      userId: req.user.userId,
      $or: [{ paymentMethod: 'COD' }, { paymentStatus: 'Paid' }],
    }).sort({ createdAt: -1 }).lean();
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/track/:orderNumber', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const code = decodeURIComponent(req.params.orderNumber).replace(/^#/, '').trim().toUpperCase();
    const order = await Order.findOne({
      orderNumber: code,
      $or: [{ paymentMethod: 'COD' }, { paymentStatus: 'Paid' }],
    }).lean();
    if (!order) {
      return res.status(404).json({ error: `Order #${code} not found` });
    }

    return res.json({
      tracking: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        shippingCarrier: order.shippingCarrier,
        selectedProvince: order.selectedProvince,
        customerDistrict: order.customerDistrict,
        customerPhoneMasked: maskPhone(order.customerPhone),
        total: order.total,
        totalKhr: order.totalKhr,
        itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/:orderNumber/review', requireAuth, async (req, res) => {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim();
    const rating = Number(req.body?.rating);
    const reviewComment = String(req.body?.comment || req.body?.reviewComment || '').trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
    }

    const order = await Order.findOne({
      orderNumber,
      $or: [{ userId: req.user._id }, { customerEmail: req.user.email }],
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.rating = rating;
    order.reviewComment = reviewComment;
    order.reviewedAt = new Date();
    await order.save();

    return res.json({ ok: true, order });
  } catch (err) {
    console.error('Review order error:', err);
    return res.status(500).json({ error: 'Failed to submit review' });
  }
});

export default router;
