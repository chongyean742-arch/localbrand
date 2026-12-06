import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';
import User from '../models/User.js';
import Subscriber from '../models/Subscriber.js';
import { isDbConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { CMS_SETTING_KEY, normalizeCmsMedia } from './cms.js';

const router = express.Router();

router.use(requireAdmin);

router.get('/overview', async (_req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
  }

  try {
    const [products, orders, users, subscribers, cmsDoc] = await Promise.all([
      Product.find().sort({ id: 1 }).lean(),
      Order.find().sort({ createdAt: -1 }).lean(),
      User.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 }).lean(),
      Subscriber.find().sort({ createdAt: -1 }).lean(),
      Setting.findOne({ key: CMS_SETTING_KEY }).lean(),
    ]);

    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = Number(activeOrders.reduce((sum, o) => sum + (o.total || 0), 0).toFixed(2));
    const lowStockCount = products.filter((p) => p.stock <= 10).length;

    const vetCount = activeOrders.filter((o) => o.shippingCarrier === 'VET').length;
    const jntCount = activeOrders.filter((o) => o.shippingCarrier === 'JND').length;
    const prepaidCount = activeOrders.filter((o) => o.paymentMethod !== 'COD').length;
    const codCount = activeOrders.filter((o) => o.paymentMethod === 'COD').length;

    // Group customer spend from orders + registered users
    const customerSpend = new Map();
    for (const order of activeOrders) {
      const key = order.customerPhone || order.customerName;
      const existing = customerSpend.get(key) || {
        name: order.customerName,
        phone: order.customerPhone,
        province: order.selectedProvince?.split(' ')[0] || 'Cambodia',
        spent: 0,
        ordersCount: 0,
      };
      existing.spent += order.total || 0;
      existing.ordersCount += 1;
      customerSpend.set(key, existing);
    }

    return res.json({
      metrics: {
        totalSales,
        totalSalesKhr: Math.round(totalSales * 4100),
        ordersCount: orders.length,
        productsCount: products.length,
        lowStockCount,
        customersCount: Math.max(users.length, customerSpend.size),
        subscribersCount: subscribers.length,
        vetCount,
        jntCount,
        prepaidCount,
        codCount,
      },
      orders,
      products,
      customers: Array.from(customerSpend.values()),
      subscribers,
      cms: normalizeCmsMedia(cmsDoc?.value || {}),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.patch('/orders/:orderNumber/status', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const code = decodeURIComponent(req.params.orderNumber).replace(/^#/, '').trim().toUpperCase();
    const updates = {};

    if (req.body.status) {
      if (!['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(req.body.status)) {
        return res.status(400).json({ error: 'Invalid order status' });
      }
      updates.status = req.body.status;
    }

    if (req.body.paymentStatus) {
      if (!['Pending', 'Paid'].includes(req.body.paymentStatus)) {
        return res.status(400).json({ error: 'Invalid payment status' });
      }
      updates.paymentStatus = req.body.paymentStatus;
    }

    const updated = await Order.findOneAndUpdate(
      { orderNumber: code },
      { $set: updates },
      { new: true },
    ).lean();

    if (!updated) return res.status(404).json({ error: 'Order not found' });
    return res.json({ order: updated });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/orders/:orderNumber', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const code = decodeURIComponent(req.params.orderNumber).replace(/^#/, '').trim().toUpperCase();
    const deleted = await Order.findOneAndDelete({ orderNumber: code }).lean();
    if (!deleted) return res.status(404).json({ error: 'Order not found' });
    return res.json({ deleted: true, orderNumber: code });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
