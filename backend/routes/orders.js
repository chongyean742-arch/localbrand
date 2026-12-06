import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const KHR_RATE = 4100;

const maskPhone = (phone = '') => {
  const digits = String(phone).trim();
  if (digits.length <= 4) return '****';
  return `${digits.slice(0, 3)} *** ${digits.slice(-3)}`;
};

router.post('/', optionalAuth, async (req, res) => {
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
        price: product.price,
        quantity: qty,
        image: product.image,
      });
    }

    const normalizedCoupon = String(couponCode || '').trim().toUpperCase();
    const discount = normalizedCoupon === 'WELCOME10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);

    const isPhnomPenh = String(selectedProvince).includes('Phnom Penh');
    const baseShippingFee = isPhnomPenh
      ? (shippingCarrier === 'VET' ? 1.50 : 1.75)
      : (shippingCarrier === 'VET' ? 2.00 : 2.50);

    const shippingFee = afterDiscount >= 50 ? 0 : baseShippingFee;
    const total = Number((afterDiscount + shippingFee).toFixed(2));
    const totalKhr = Math.round(total * KHR_RATE);

    const prefix = shippingCarrier === 'VET' ? 'VET' : 'JT';
    const orderNumber = `${prefix}-KH${Math.floor(100000 + Math.random() * 900000)}`;

    // Atomically decrement stock where sufficient stock remains
    for (const item of normalizedItems) {
      await Product.updateOne(
        { id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      );
    }

    const order = await Order.create({
      orderNumber,
      userId: req.user?.userId && req.user.userId !== 'env-admin' ? req.user.userId : null,
      items: normalizedItems,
      subtotal,
      discount,
      couponCode: discount > 0 ? normalizedCoupon : '',
      shippingFee,
      total,
      totalKhr,
      shippingCarrier,
      paymentMethod,
      paymentStatus: 'Pending',
      status: 'Processing',
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      selectedProvince: String(selectedProvince).trim(),
      customerDistrict: String(customerDistrict).trim(),
      customerAddress: String(customerAddress).trim(),
      customerNote: String(customerNote || '').trim(),
    });

    return res.status(201).json({ order });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/mine', requireAuth, async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 }).lean();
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
    const order = await Order.findOne({ orderNumber: code }).lean();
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

export default router;
