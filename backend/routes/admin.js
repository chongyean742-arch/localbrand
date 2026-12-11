import express from 'express';
import Order from '../models/Order.js';
import PaymentSession from '../models/PaymentSession.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';
import User from '../models/User.js';
import Subscriber from '../models/Subscriber.js';
import { isDbConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { CMS_SETTING_KEY, normalizeCmsMedia } from './cms.js';
import {
  BAKONG_SETTING_KEY,
  buildDynamicKhqr,
  getEffectiveBakongConfig,
  promotePaymentSessionToOrder,
  renewBakongTokenWithEmail,
  sanitizePublicBakongConfig,
} from './payments.js';
import {
  TELEGRAM_SETTING_KEY,
  assertValidChatIds,
  detectTelegramChats,
  getEffectiveTelegramConfig,
  sanitizePublicTelegramConfig,
  sendTelegramMessage,
} from '../utils/telegram.js';

const router = express.Router();

router.use(requireAdmin);

router.get('/overview', async (_req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
  }

  try {
    const [products, orders, pendingSessions, users, subscribers, cmsDoc, bakongCfg, telegramCfg] = await Promise.all([
      Product.find().sort({ id: 1 }).lean(),
      // Only show COD orders or confirmed Paid online orders (hide abandoned unpaid KHQR records)
      Order.find({ $or: [{ paymentMethod: 'COD' }, { paymentStatus: 'Paid' }] }).sort({ createdAt: -1 }).lean(),
      PaymentSession.find({ status: { $ne: 'Completed' } }).sort({ createdAt: -1 }).lean(),
      User.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 }).lean(),
      Subscriber.find().sort({ createdAt: -1 }).lean(),
      Setting.findOne({ key: CMS_SETTING_KEY }).lean(),
      getEffectiveBakongConfig(),
      getEffectiveTelegramConfig(),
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
      pendingSessions,
      products,
      customers: Array.from(customerSpend.values()),
      subscribers,
      cms: normalizeCmsMedia(cmsDoc?.value || {}),
      bakongConfig: sanitizePublicBakongConfig(bakongCfg),
      telegramConfig: sanitizePublicTelegramConfig(telegramCfg),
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

router.post('/sessions/:orderNumber/confirm', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const code = decodeURIComponent(req.params.orderNumber).replace(/^#/, '').trim().toUpperCase();
    const session = await PaymentSession.findOne({ orderNumber: code });
    if (!session) {
      const existing = await Order.findOne({ orderNumber: code });
      if (existing) return res.json({ order: existing, alreadyConfirmed: true });
      return res.status(404).json({ error: 'Pending KHQR session not found or already expired' });
    }

    const order = await promotePaymentSessionToOrder({
      session,
      khqrHash: String(req.body?.khqrHash || 'manual-admin-confirm'),
      payerAccountId: String(req.body?.payerAccountId || 'Verified Slip'),
      paidAt: new Date(),
    });
    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/sessions/:orderNumber', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const code = decodeURIComponent(req.params.orderNumber).replace(/^#/, '').trim().toUpperCase();
    const deleted = await PaymentSession.findOneAndDelete({ orderNumber: code }).lean();
    if (!deleted) return res.status(404).json({ error: 'Pending KHQR session not found' });
    return res.json({ deleted: true, orderNumber: code });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put('/bakong', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const currentDoc = await Setting.findOne({ key: BAKONG_SETTING_KEY }).lean();
    const prev = currentDoc?.value || {};

    const nextAccount = String(req.body?.bakongAccountId ?? prev.bakongAccountId ?? '').trim();
    const nextName = String(req.body?.merchantName ?? prev.merchantName ?? 'LOCALBRAND SHOP').trim().slice(0, 25) || 'LOCALBRAND SHOP';
    const nextCity = String(req.body?.merchantCity ?? prev.merchantCity ?? 'Phnom Penh').trim().slice(0, 15) || 'Phnom Penh';
    const nextMobile = String(req.body?.mobileNumber ?? prev.mobileNumber ?? '').trim().slice(0, 20);
    const nextCurrency = String(req.body?.currency ?? prev.currency ?? 'USD').toUpperCase() === 'KHR' ? 'KHR' : 'USD';
    const nextType = req.body?.accountType === 'merchant' ? 'merchant' : 'individual';
    const nextMerchantId = String(req.body?.merchantId ?? prev.merchantId ?? '').trim();
    const nextAcquiringBank = String(req.body?.acquiringBank ?? prev.acquiringBank ?? '').trim();
    const nextDeveloperEmail = String(req.body?.developerEmail ?? prev.developerEmail ?? '').trim();
    const nextApiUrl = String(req.body?.apiUrl ?? prev.apiUrl ?? 'https://api-bakong.nbc.gov.kh/v1').trim().replace(/\/+$/, '');

    let nextToken = prev.apiToken || '';
    if (req.body?.clearToken) {
      nextToken = '';
    } else if (typeof req.body?.apiToken === 'string' && req.body.apiToken.trim()) {
      nextToken = req.body.apiToken.trim();
    }

    if (nextAccount && !nextAccount.includes('@')) {
      return res.status(400).json({ error: 'Bakong Account ID must be like username@aclb, username@aba, or phone@bakong' });
    }
    if (nextType === 'merchant' && nextAccount && (!nextMerchantId || !nextAcquiringBank)) {
      return res.status(400).json({ error: 'Merchant account type requires Merchant ID and Acquiring Bank' });
    }

    const nextValue = {
      bakongAccountId: nextAccount,
      merchantName: nextName,
      merchantCity: nextCity,
      mobileNumber: nextMobile,
      currency: nextCurrency,
      accountType: nextType,
      merchantId: nextMerchantId,
      acquiringBank: nextAcquiringBank,
      developerEmail: nextDeveloperEmail,
      apiUrl: nextApiUrl || 'https://api-bakong.nbc.gov.kh/v1',
      apiToken: nextToken,
    };

    // Dry-run KHQR validation with official SDK when Bakong Account ID is entered
    let testPreview = null;
    if (nextAccount) {
      const effectiveTestCfg = await getEffectiveBakongConfig();
      const testCfg = {
        ...effectiveTestCfg,
        ...nextValue,
        apiToken: nextToken || effectiveTestCfg.apiToken,
      };
      testPreview = await buildDynamicKhqr({
        cfg: testCfg,
        amountUsd: 1.00,
        billNumber: 'TEST-KHQR',
      });
    }

    await Setting.findOneAndUpdate(
      { key: BAKONG_SETTING_KEY },
      { key: BAKONG_SETTING_KEY, value: nextValue },
      { upsert: true, new: true },
    );

    const updatedCfg = await getEffectiveBakongConfig();
    return res.json({
      bakongConfig: sanitizePublicBakongConfig(updatedCfg),
      testPreview: testPreview ? { md5: testPreview.md5, qrDataUrl: testPreview.qrDataUrl } : null,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post('/bakong/renew', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const cfg = await getEffectiveBakongConfig();
    const targetEmail = String(req.body?.developerEmail || cfg.developerEmail || '').trim();
    const targetUrl = String(req.body?.apiUrl || cfg.apiUrl || 'https://api-bakong.nbc.gov.kh/v1').trim().replace(/\/+$/, '');
    await renewBakongTokenWithEmail({ email: targetEmail, apiUrl: targetUrl });
    const updatedCfg = await getEffectiveBakongConfig();
    return res.json({
      renewed: true,
      bakongConfig: sanitizePublicBakongConfig(updatedCfg),
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.put('/telegram', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const currentDoc = await Setting.findOne({ key: TELEGRAM_SETTING_KEY }).lean();
    const prev = currentDoc?.value || {};

    const nextEnabled = req.body?.enabled !== undefined ? Boolean(req.body.enabled) : (prev.enabled ?? true);
    const nextChatId = String(req.body?.chatId ?? prev.chatId ?? '').trim();

    let nextBotToken = prev.botToken || '';
    if (req.body?.clearToken) {
      nextBotToken = '';
    } else if (typeof req.body?.botToken === 'string' && req.body.botToken.trim()) {
      nextBotToken = req.body.botToken.trim();
    }

    if (nextBotToken && !/^\d+:[A-Za-z0-9_-]{20,}$/.test(nextBotToken)) {
      return res.status(400).json({ error: 'Telegram Bot Token format looks invalid (expected e.g. 123456:ABC... from @BotFather).' });
    }
    const validIds = assertValidChatIds(nextChatId);
    if (nextEnabled && validIds.length === 0) {
      return res.status(400).json({ error: 'Admin Chat ID is required when Telegram alerts are enabled.' });
    }

    const nextValue = {
      enabled: nextEnabled,
      chatId: nextChatId,
      botToken: nextBotToken,
    };

    await Setting.findOneAndUpdate(
      { key: TELEGRAM_SETTING_KEY },
      { key: TELEGRAM_SETTING_KEY, value: nextValue },
      { upsert: true, new: true },
    );

    const updatedCfg = await getEffectiveTelegramConfig();
    return res.json({
      telegramConfig: sanitizePublicTelegramConfig(updatedCfg),
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post('/telegram/test', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const savedCfg = await getEffectiveTelegramConfig();
    const botToken = String(req.body?.botToken || '').trim() || savedCfg.botToken;
    const chatId = String(req.body?.chatId || '').trim() || savedCfg.chatId;

    const testHtml = [
      '🔔 <b>localbrand Cambodia — Telegram Bot Connected!</b>',
      '',
      '✅ ការតភ្ជាប់ Telegram Admin Alert ដំណើរការជោគជ័យ!',
      'ចាប់ពីពេលនេះទៅ នៅពេលអតិថិជនបញ្ជាទិញទំនិញ (COD ឬ ស្កេន Bakong KHQR រួច) ប្រព័ន្ធនឹងផ្ញើសារជូនដំណឹងមកទីនេះភ្លាមៗ។',
      '',
      `🕒 Time: ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Phnom_Penh', hour12: true })} ICT`,
    ].join('\n');

    const results = await sendTelegramMessage({
      botToken,
      chatId,
      text: testHtml,
    });

    return res.json({
      sent: true,
      sentToCount: results.length,
      results,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post('/telegram/detect-chat', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const savedCfg = await getEffectiveTelegramConfig();
    const botToken = String(req.body?.botToken || '').trim() || savedCfg.botToken;
    const detected = await detectTelegramChats({ botToken });
    return res.json(detected);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

export default router;
