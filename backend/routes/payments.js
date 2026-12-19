import express from 'express';
import khqrPkg from 'bakong-khqr';
import QRCode from 'qrcode';
import Order from '../models/Order.js';
import PaymentSession from '../models/PaymentSession.js';
import Setting from '../models/Setting.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { sendReceiptEmail } from '../utils/mailer.js';
import { notifyAdminNewOrder } from '../utils/telegram.js';

const { BakongKHQR, IndividualInfo, MerchantInfo, khqrData } = khqrPkg;

const router = express.Router();

export const BAKONG_SETTING_KEY = 'bakong_config';
const KHR_RATE = 4100;
const KHQR_TTL_MS = 15 * 60 * 1000;

export const parseJwtMeta = (token = '') => {
  try {
    const parts = String(token || '').split('.');
    if (parts.length < 2) return { expMs: null, expired: false };
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    const expMs = payload?.exp ? Number(payload.exp) * 1000 : null;
    return {
      expMs,
      expiresAt: expMs ? new Date(expMs).toISOString() : null,
      expired: Boolean(expMs && expMs <= Date.now()),
    };
  } catch {
    return { expMs: null, expiresAt: null, expired: false };
  }
};

export const getEffectiveBakongConfig = async () => {
  const doc = isDbConnected()
    ? await Setting.findOne({ key: BAKONG_SETTING_KEY }).lean()
    : null;
  const saved = doc?.value || {};
  const rawToken = String(saved.apiToken || process.env.BAKONG_API_TOKEN || '').trim();
  const jwtMeta = rawToken ? parseJwtMeta(rawToken) : { expiresAt: null, expired: false };
  const developerEmail = String(saved.developerEmail || process.env.BAKONG_DEVELOPER_EMAIL || '').trim();

  return {
    bakongAccountId: String(saved.bakongAccountId || process.env.BAKONG_ACCOUNT_ID || '').trim(),
    merchantName: (String(saved.merchantName || process.env.BAKONG_MERCHANT_NAME || 'LOCALBRAND SHOP').trim() || 'LOCALBRAND SHOP').slice(0, 25),
    merchantCity: (String(saved.merchantCity || process.env.BAKONG_MERCHANT_CITY || 'Phnom Penh').trim() || 'Phnom Penh').slice(0, 15),
    mobileNumber: String(saved.mobileNumber || process.env.BAKONG_MOBILE_NUMBER || '').trim().slice(0, 20),
    currency: String(saved.currency || process.env.BAKONG_CURRENCY || 'USD').toUpperCase() === 'KHR' ? 'KHR' : 'USD',
    accountType: saved.accountType === 'merchant' ? 'merchant' : 'individual',
    merchantId: String(saved.merchantId || process.env.BAKONG_MERCHANT_ID || '').trim(),
    acquiringBank: String(saved.acquiringBank || process.env.BAKONG_ACQUIRING_BANK || '').trim(),
    developerEmail,
    apiUrl: String(saved.apiUrl || process.env.BAKONG_API_URL || 'https://api-bakong.nbc.gov.kh/v1').replace(/\/+$/, ''),
    apiToken: rawToken,
    hasApiToken: Boolean(rawToken),
    tokenExpiresAt: jwtMeta.expiresAt,
    tokenExpired: jwtMeta.expired,
    autoVerifyReady: Boolean((rawToken && !jwtMeta.expired) || developerEmail),
    apiTokenSource: saved.apiToken ? 'admin' : (process.env.BAKONG_API_TOKEN ? 'env' : 'none'),
  };
};

export const sanitizePublicBakongConfig = (cfg) => ({
  bakongAccountId: cfg.bakongAccountId,
  merchantName: cfg.merchantName,
  merchantCity: cfg.merchantCity,
  mobileNumber: cfg.mobileNumber,
  currency: cfg.currency,
  accountType: cfg.accountType,
  merchantId: cfg.merchantId,
  acquiringBank: cfg.acquiringBank,
  developerEmail: cfg.developerEmail,
  apiUrl: cfg.apiUrl,
  hasApiToken: cfg.hasApiToken,
  tokenExpiresAt: cfg.tokenExpiresAt,
  tokenExpired: cfg.tokenExpired,
  autoVerifyReady: cfg.autoVerifyReady,
  apiTokenMask: cfg.apiToken ? `••••${cfg.apiToken.slice(-6)}` : '',
  configured: Boolean(cfg.bakongAccountId),
});

export const renewBakongTokenWithEmail = async ({ email, apiUrl = 'https://api-bakong.nbc.gov.kh/v1' }) => {
  const cleanEmail = String(email || '').trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('A valid registered Bakong developer email is required to renew the token.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  let res;
  try {
    res = await fetch(`${apiUrl}/renew_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  const data = await res.json().catch(() => null);
  const issuedToken = data?.data?.token ? String(data.data.token).trim() : '';
  if (!res.ok || data?.responseCode !== 0 || !issuedToken) {
    throw new Error(data?.responseMessage || `Bakong token renewal failed (${res.status})`);
  }

  if (isDbConnected()) {
    const currentDoc = await Setting.findOne({ key: BAKONG_SETTING_KEY }).lean();
    const nextValue = {
      ...(currentDoc?.value || {}),
      developerEmail: cleanEmail,
      apiToken: issuedToken,
    };
    await Setting.findOneAndUpdate(
      { key: BAKONG_SETTING_KEY },
      { key: BAKONG_SETTING_KEY, value: nextValue },
      { upsert: true, new: true },
    );
  }

  return issuedToken;
};

export const buildDynamicKhqr = async ({ cfg, amountUsd, billNumber, currencyOverride }) => {
  if (!cfg.bakongAccountId) {
    throw new Error('Bakong Account ID is not configured yet.');
  }

  const currencyCode = (currencyOverride || cfg.currency || 'USD').toUpperCase() === 'KHR' ? 'KHR' : 'USD';
  const currencyEnum = currencyCode === 'KHR' ? khqrData.currency.khr : khqrData.currency.usd;
  const amountValue = currencyCode === 'KHR'
    ? Math.max(100, Math.round(Number(amountUsd || 0) * KHR_RATE))
    : Math.max(0.01, Number(Number(amountUsd || 0).toFixed(2)));

  const expiresAtMs = Date.now() + KHQR_TTL_MS;
  const optionalData = {
    currency: currencyEnum,
    amount: amountValue,
    billNumber: String(billNumber || 'LB-KH').slice(0, 25),
    storeLabel: cfg.merchantName.slice(0, 25),
    terminalLabel: 'Web Checkout',
    purposeOfTransaction: 'Online Order',
    expirationTimestamp: expiresAtMs,
    ...(cfg.mobileNumber ? { mobileNumber: cfg.mobileNumber } : {}),
  };

  const khqr = new BakongKHQR();
  let sdkRes;
  if (cfg.accountType === 'merchant' && cfg.merchantId && cfg.acquiringBank) {
    const merchantInfo = new MerchantInfo(
      cfg.bakongAccountId,
      cfg.merchantName,
      cfg.merchantCity,
      cfg.merchantId,
      cfg.acquiringBank,
      optionalData,
    );
    sdkRes = khqr.generateMerchant(merchantInfo);
  } else {
    const individualInfo = new IndividualInfo(
      cfg.bakongAccountId,
      cfg.merchantName,
      cfg.merchantCity,
      optionalData,
    );
    sdkRes = khqr.generateIndividual(individualInfo);
  }

  if (!sdkRes || sdkRes.status?.code !== 0 || !sdkRes.data?.qr) {
    throw new Error(sdkRes?.status?.message || 'Unable to generate valid Bakong KHQR payload');
  }

  const verified = BakongKHQR.verify(sdkRes.data.qr);
  if (!verified?.isValid) {
    throw new Error('Generated KHQR CRC verification failed');
  }

  const qrDataUrl = await QRCode.toDataURL(sdkRes.data.qr, {
    width: 360,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#111827',
      light: '#ffffff',
    },
  });

  return {
    qrString: sdkRes.data.qr,
    md5: sdkRes.data.md5,
    qrDataUrl,
    currency: currencyCode,
    amount: amountValue,
    expiresAt: new Date(expiresAtMs),
  };
};

router.get('/khqr/public-status', async (_req, res) => {
  try {
    const cfg = await getEffectiveBakongConfig();
    return res.json({
      configured: Boolean(cfg.bakongAccountId),
      autoVerifyEnabled: cfg.autoVerifyReady,
      currency: cfg.currency,
      merchantName: cfg.merchantName,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/khqr/generate', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  try {
    const orderNumber = decodeURIComponent(String(req.body?.orderNumber || '')).replace(/^#/, '').trim().toUpperCase();
    if (!orderNumber) {
      return res.status(400).json({ error: 'orderNumber is required' });
    }

    const order = await Order.findOne({ orderNumber });
    const session = order ? null : await PaymentSession.findOne({ orderNumber });
    const record = order || session;

    if (!record) {
      return res.status(404).json({ error: `Order #${orderNumber} not found` });
    }

    const cfg = await getEffectiveBakongConfig();

    if (order && order.paymentStatus === 'Paid') {
      return res.json({
        configured: Boolean(cfg.bakongAccountId),
        autoVerifyEnabled: cfg.autoVerifyReady,
        paid: true,
        paymentStatus: 'Paid',
        status: order.status,
        orderNumber: order.orderNumber,
        paidAt: order.paidAt,
        khqrHash: order.khqrHash,
        payerAccountId: order.payerAccountId,
        merchantName: cfg.merchantName,
      });
    }

    if (!cfg.bakongAccountId) {
      return res.json({
        configured: false,
        autoVerifyEnabled: false,
        paid: false,
        paymentStatus: 'Pending',
        orderNumber: record.orderNumber,
        merchantName: cfg.merchantName,
        error: 'Bakong Account ID is not configured yet. Set it in Admin → Settings or backend/.env.',
      });
    }

    const targetCurrency = req.body?.currency
      ? (String(req.body.currency).toUpperCase() === 'KHR' ? 'KHR' : 'USD')
      : cfg.currency;

    const hasValidExisting = (
      !req.body?.regenerate
      && Boolean(record.khqrString)
      && Boolean(record.khqrMd5)
      && record.khqrAccountId === cfg.bakongAccountId
      && record.khqrCurrency === targetCurrency
      && record.khqrExpiresAt
      && new Date(record.khqrExpiresAt).getTime() > Date.now() + 30_000
      && BakongKHQR.verify(record.khqrString)?.isValid
    );

    let generated;
    if (hasValidExisting) {
      const qrDataUrl = await QRCode.toDataURL(record.khqrString, {
        width: 360,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: { dark: '#111827', light: '#ffffff' },
      });
      generated = {
        qrString: record.khqrString,
        md5: record.khqrMd5,
        qrDataUrl,
        currency: record.khqrCurrency,
        amount: record.khqrAmount,
        expiresAt: record.khqrExpiresAt,
      };
    } else {
      generated = await buildDynamicKhqr({
        cfg,
        amountUsd: record.total,
        billNumber: record.orderNumber,
        currencyOverride: targetCurrency,
      });

      record.khqrMd5 = generated.md5;
      record.khqrAccountId = cfg.bakongAccountId;
      record.khqrString = generated.qrString;
      record.khqrCurrency = generated.currency;
      record.khqrAmount = generated.amount;
      record.khqrExpiresAt = generated.expiresAt;
      await record.save();
    }

    return res.json({
      configured: true,
      autoVerifyEnabled: cfg.autoVerifyReady,
      paid: false,
      paymentStatus: 'Pending',
      orderNumber: record.orderNumber,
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
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

const buildPaidOrderPayload = (order, transaction) => ({
  paid: true,
  paymentStatus: 'Paid',
  status: order.status,
  orderNumber: order.orderNumber,
  paidAt: order.paidAt,
  khqrHash: order.khqrHash,
  payerAccountId: order.payerAccountId,
  order,
  ...(transaction ? { transaction } : {}),
});

const sleepMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const promotePaymentSessionToOrder = async ({
  session,
  khqrHash = '',
  payerAccountId = '',
  paidAt = new Date(),
}) => {
  let confirmedOrder = await Order.findOne({ orderNumber: session.orderNumber });
  let newlyCreated = false;
  if (!confirmedOrder) {
    for (const item of session.items || []) {
      const updatedStock = await Product.findOneAndUpdate(
        { id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      );
      if (!updatedStock) {
        // Payment already settled: clamp remaining stock to 0 so confirmed order is never dropped
        await Product.updateOne({ id: item.productId }, { $set: { stock: 0 } });
      }
    }

    try {
      confirmedOrder = await Order.create({
        orderNumber: session.orderNumber,
        userId: session.userId,
        items: session.items,
        subtotal: session.subtotal,
        discount: session.discount,
        couponCode: session.couponCode,
        shippingFee: session.shippingFee,
        total: session.total,
        totalKhr: session.totalKhr,
        shippingCarrier: session.shippingCarrier,
        paymentMethod: session.paymentMethod || 'KHQR',
        paymentStatus: 'Paid',
        status: 'Confirmed',
        customerName: session.customerName,
        customerPhone: session.customerPhone,
        selectedProvince: session.selectedProvince,
        customerDistrict: session.customerDistrict,
        customerAddress: session.customerAddress,
        customerNote: session.customerNote,
        khqrMd5: session.khqrMd5,
        khqrAccountId: session.khqrAccountId,
        khqrString: session.khqrString,
        khqrCurrency: session.khqrCurrency,
        khqrAmount: session.khqrAmount,
        khqrExpiresAt: session.khqrExpiresAt,
        khqrHash,
        payerAccountId,
        paidAt,
      });
      newlyCreated = true;
    } catch (createErr) {
      if (createErr?.code === 11000) {
        confirmedOrder = await Order.findOne({ orderNumber: session.orderNumber });
      } else {
        throw createErr;
      }
    }
  }
  await PaymentSession.deleteOne({ _id: session._id });
  if (newlyCreated && confirmedOrder) {
    const trigger = khqrHash === 'manual-admin-confirm' ? 'admin_confirm' : 'khqr_paid';
    void notifyAdminNewOrder({ order: confirmedOrder, trigger });
    sendReceiptEmail(confirmedOrder).catch(() => {});
  }
  return confirmedOrder;
};

router.post('/khqr/check', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  let lockedSession = null;
  let promoted = false;

  const releaseLock = async () => {
    if (!lockedSession || promoted) return;
    const sessionId = lockedSession._id;
    lockedSession = null;
    await PaymentSession.updateOne(
      { _id: sessionId, status: 'Completing' },
      { $set: { status: 'Pending' } },
    ).catch(() => {});
  };

  const sendPending = async (payload) => {
    await releaseLock();
    return res.json({ paid: false, paymentStatus: 'Pending', ...payload });
  };

  try {
    const orderNumber = decodeURIComponent(String(req.body?.orderNumber || '')).replace(/^#/, '').trim().toUpperCase();
    if (!orderNumber) {
      return res.status(400).json({ error: 'orderNumber is required' });
    }

    const existingOrder = await Order.findOne({ orderNumber });
    if (existingOrder?.paymentStatus === 'Paid') {
      return res.json(buildPaidOrderPayload(existingOrder));
    }

    let record = existingOrder;
    if (!existingOrder) {
      const staleThreshold = new Date(Date.now() - 15_000);
      // Acquire atomic lock on Pending or timed-out Completing session so concurrent checks cannot promote twice
      lockedSession = await PaymentSession.findOneAndUpdate(
        {
          orderNumber,
          $or: [
            { status: 'Pending' },
            { status: 'Completing', updatedAt: { $lt: staleThreshold } },
          ],
        },
        { $set: { status: 'Completing' } },
        { new: true },
      );

      if (!lockedSession) {
        // Wait briefly for in-flight worker checking Bakong right now so caller receives accurate paid/pending status
        for (let attempt = 0; attempt < 25; attempt += 1) {
          const completedOrder = await Order.findOne({ orderNumber });
          if (completedOrder?.paymentStatus === 'Paid') {
            return res.json(buildPaidOrderPayload(completedOrder));
          }
          const currentSession = await PaymentSession.findOne({ orderNumber });
          if (!currentSession) break;
          if (currentSession.status === 'Pending') {
            return res.json({
              paid: false,
              paymentStatus: 'Pending',
              autoVerifyEnabled: true,
              expiresAt: currentSession.khqrExpiresAt,
              responseMessage: 'Waiting for payment',
            });
          }
          await sleepMs(100);
        }

        const finalOrder = await Order.findOne({ orderNumber });
        if (finalOrder?.paymentStatus === 'Paid') {
          return res.json(buildPaidOrderPayload(finalOrder));
        }

        const activeSession = await PaymentSession.findOne({ orderNumber });
        if (activeSession) {
          return res.json({
            paid: false,
            paymentStatus: 'Pending',
            autoVerifyEnabled: true,
            expiresAt: activeSession.khqrExpiresAt,
            inProgress: true,
          });
        }

        return res.status(404).json({ error: `Payment session #${orderNumber} not found or expired` });
      }
      record = lockedSession;
    }

    const cfg = await getEffectiveBakongConfig();
    if (!record.khqrMd5) {
      return sendPending({
        autoVerifyEnabled: cfg.autoVerifyReady,
        message: 'KHQR has not been generated for this order yet.',
      });
    }

    let activeToken = cfg.apiToken;
    if ((!activeToken || cfg.tokenExpired) && cfg.developerEmail) {
      try {
        activeToken = await renewBakongTokenWithEmail({ email: cfg.developerEmail, apiUrl: cfg.apiUrl });
      } catch {
        // fallback below returns tokenInvalid cleanly
      }
    }

    if (!activeToken) {
      return sendPending({
        autoVerifyEnabled: false,
        tokenInvalid: cfg.tokenExpired,
        expiresAt: record.khqrExpiresAt,
        message: 'Bakong Developer API Token is not configured for automatic check.',
      });
    }

    const queryBakongMd5 = async (bearer) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        return await fetch(`${cfg.apiUrl}/check_transaction_by_md5`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${bearer}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ md5: record.khqrMd5 }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }
    };

    let apiRes = await queryBakongMd5(activeToken);
    let result = await apiRes.json().catch(() => null);

    // If NBC rejected token with 401 or errorCode 6 and developerEmail is configured, auto-renew and retry once
    if ((apiRes.status === 401 || apiRes.status === 403 || result?.errorCode === 6) && cfg.developerEmail) {
      try {
        activeToken = await renewBakongTokenWithEmail({ email: cfg.developerEmail, apiUrl: cfg.apiUrl });
        apiRes = await queryBakongMd5(activeToken);
        result = await apiRes.json().catch(() => null);
      } catch {
        // leave 401/403 status intact
      }
    }

    if (apiRes.status === 401 || apiRes.status === 403 || result?.errorCode === 6) {
      return sendPending({
        autoVerifyEnabled: false,
        tokenInvalid: true,
        expiresAt: record.khqrExpiresAt,
      });
    }

    const bakongMsg = String(result?.responseMessage || '');
    if (apiRes.status === 429 || /limit|exceeded|too many|quota/i.test(bakongMsg)) {
      return sendPending({
        autoVerifyEnabled: false,
        rateLimited: true,
        expiresAt: record.khqrExpiresAt,
        responseMessage: bakongMsg,
        error: 'Bakong Open API daily check limit reached. Send your payment slip to Telegram for manual confirmation.',
      });
    }

    if (result?.responseCode === 0 && result?.data) {
      const txAmount = Number(result.data.amount || 0);
      const expectedAmount = Number(record.khqrAmount || 0);
      if (expectedAmount > 0 && txAmount + 0.01 < expectedAmount) {
        return sendPending({
          autoVerifyEnabled: true,
          expiresAt: record.khqrExpiresAt,
          error: 'Received partial amount that does not match order total.',
        });
      }

      const rawPaidTime = result.data.paidAt || result.data.acknowledgedDateMs || result.data.createdDateMs;
      const parsedPaidDate = rawPaidTime ? new Date(rawPaidTime) : new Date();
      const paidAt = Number.isNaN(parsedPaidDate.getTime()) ? new Date() : parsedPaidDate;
      const khqrHash = String(result.data.hash || '');
      const payerAccountId = String(result.data.fromAccountId || '');

      let confirmedOrder;
      if (existingOrder) {
        const wasPaid = existingOrder.paymentStatus === 'Paid';
        existingOrder.paymentStatus = 'Paid';
        if (existingOrder.status === 'Processing') existingOrder.status = 'Confirmed';
        existingOrder.khqrHash = khqrHash;
        existingOrder.payerAccountId = payerAccountId;
        await existingOrder.save();
        sendReceiptEmail(existingOrder).catch(() => {});
        existingOrder.paidAt = paidAt;
        confirmedOrder = await existingOrder.save();
        if (!wasPaid) {
          void notifyAdminNewOrder({ order: confirmedOrder, trigger: 'khqr_paid' });
        }
      } else {
        confirmedOrder = await promotePaymentSessionToOrder({
          session: lockedSession,
          khqrHash,
          payerAccountId,
          paidAt,
        });
        promoted = true;
      }

      return res.json(buildPaidOrderPayload(confirmedOrder, result.data));
    }

    return sendPending({
      autoVerifyEnabled: true,
      expiresAt: record.khqrExpiresAt,
      responseMessage: result?.responseMessage || 'Waiting for payment',
    });
  } catch (error) {
    return sendPending({
      autoVerifyEnabled: true,
      error: error?.name === 'AbortError' ? 'Bakong API verification timed out' : error.message,
    });
  } finally {
    await releaseLock();
  }
});

router.post('/khqr/cancel', requireAuth, async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const orderNumber = decodeURIComponent(String(req.body?.orderNumber || '')).replace(/^#/, '').trim().toUpperCase();
    if (!orderNumber) {
      return res.status(400).json({ error: 'orderNumber is required' });
    }

    const query = req.user.role === 'admin'
      ? { orderNumber }
      : { orderNumber, userId: req.user.userId };

    // Remove pending PaymentSession cleanly without touching inventory
    const session = await PaymentSession.findOne(query);
    if (session) {
      await PaymentSession.deleteOne({ _id: session._id });
      return res.json({ cancelled: true, orderNumber });
    }

    // Legacy fallback: cancel unpaid non-COD Order and restore reserved stock
    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ error: `Pending order #${orderNumber} not found` });
    }
    if (order.paymentStatus === 'Paid' || order.paymentMethod === 'COD') {
      return res.status(400).json({ error: 'Completed or COD orders cannot be cancelled here' });
    }

    for (const item of order.items || []) {
      await Product.updateOne(
        { id: item.productId },
        { $inc: { stock: Number(item.quantity || 0) } },
      );
    }
    await Order.deleteOne({ _id: order._id });

    return res.json({ cancelled: true, orderNumber });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
