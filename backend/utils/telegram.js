import Setting from '../models/Setting.js';
import { isDbConnected } from '../config/db.js';

export const TELEGRAM_SETTING_KEY = 'telegram_config';
const TELEGRAM_TIMEOUT_MS = 8000;

/** Escape user-supplied text before embedding inside Telegram HTML messages. */
export const escapeHtml = (value = '') => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

/** Split comma-separated Telegram chat IDs or @channel usernames cleanly. */
export const parseChatIds = (rawChatId = '') => String(rawChatId || '')
  .split(',')
  .map((part) => part.trim())
  .filter(Boolean);

/** Reject @...bot usernames early with an actionable setup hint. */
export const assertValidChatIds = (rawChatId = '') => {
  const chatIds = parseChatIds(rawChatId);
  for (const id of chatIds) {
    if (id.startsWith('@') && /bot$/i.test(id)) {
      throw new Error(
        `Chat ID "${id}" is a bot username. Open ${id} on Telegram, press Start (/start), then click "Detect My Chat ID" (or paste your numeric User ID, e.g. 123456789).`,
      );
    }
    if (!/^-?\d+$/.test(id) && !/^@[A-Za-z0-9_]{5,}$/.test(id)) {
      throw new Error(
        `Invalid Chat ID "${id}". Use your numeric Telegram User ID (e.g. 123456789), group ID (-100...), or public @channel username.`,
      );
    }
  }
  return chatIds;
};

/** Fetch bot identity (/getMe) plus recent users/groups from Telegram getUpdates. */
export const detectTelegramChats = async ({ botToken, fetchImpl = fetch }) => {
  const cleanToken = String(botToken || '').trim();
  if (!cleanToken) {
    throw new Error('Paste your Telegram Bot Token first, then press Start (/start) on your bot.');
  }

  const fetchTelegramJson = async (method) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${cleanToken}/${method}`, { signal: controller.signal });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        throw new Error(data?.description || `Telegram API error (${res.status})`);
      }
      return data.result;
    } finally {
      clearTimeout(timeout);
    }
  };

  const [meResult, updatesResult] = await Promise.all([
    fetchTelegramJson('getMe').catch(() => null),
    fetchTelegramJson('getUpdates?limit=25'),
  ]);

  const found = new Map();
  for (const update of updatesResult || []) {
    const chat = update?.message?.chat
      || update?.edited_message?.chat
      || update?.callback_query?.message?.chat
      || update?.my_chat_member?.chat
      || update?.channel_post?.chat;
    if (!chat?.id) continue;
    const idStr = String(chat.id);
    if (found.has(idStr)) continue;
    const displayName = chat.title
      || [chat.first_name, chat.last_name].filter(Boolean).join(' ')
      || (chat.username ? `@${chat.username}` : idStr);
    found.set(idStr, {
      id: idStr,
      type: chat.type || 'private',
      label: chat.username ? `${displayName} (@${chat.username})` : displayName,
    });
  }

  return {
    botUsername: meResult?.username || '',
    botName: meResult?.first_name || '',
    chats: Array.from(found.values()),
  };
};

/** Resolve active Telegram configuration from MongoDB Admin Settings or backend/.env. */
export const getEffectiveTelegramConfig = async () => {
  const doc = isDbConnected()
    ? await Setting.findOne({ key: TELEGRAM_SETTING_KEY }).lean()
    : null;
  const saved = doc?.value || {};

  const adminToken = String(saved.botToken || '').trim();
  const envToken = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const botToken = adminToken || envToken;

  const adminChatId = String(saved.chatId || '').trim();
  const envChatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  const chatId = adminChatId || envChatId;

  const enabled = typeof saved.enabled === 'boolean' ? saved.enabled : true;

  return {
    enabled,
    botToken,
    chatId,
    hasBotToken: Boolean(botToken),
    configured: Boolean(botToken && chatId),
    source: adminToken || adminChatId ? 'admin' : (envToken || envChatId ? 'env' : 'none'),
  };
};

/** Strip sensitive Bot Token before sending Telegram settings to Admin UI. */
export const sanitizePublicTelegramConfig = (cfg) => ({
  enabled: Boolean(cfg.enabled),
  chatId: cfg.chatId || '',
  hasBotToken: Boolean(cfg.botToken),
  botTokenMask: cfg.botToken ? `••••${cfg.botToken.slice(-6)}` : '',
  configured: Boolean(cfg.botToken && cfg.chatId),
  source: cfg.source || 'none',
});

/** Send a single HTML-formatted message via Telegram Bot API sendMessage. */
export const sendTelegramMessage = async ({
  botToken,
  chatId,
  text,
  fetchImpl = fetch,
}) => {
  const cleanToken = String(botToken || '').trim();
  const chatIds = assertValidChatIds(chatId);
  if (!cleanToken) {
    throw new Error('Telegram Bot Token is not configured.');
  }
  if (chatIds.length === 0) {
    throw new Error('Telegram Admin Chat ID is required.');
  }

  const endpoint = `https://api.telegram.org/bot${cleanToken}/sendMessage`;
  const results = [];

  for (const targetChatId of chatIds) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);
    let res;
    try {
      res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: targetChatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      throw new Error(data?.description || `Telegram API error (${res.status})`);
    }
    results.push({
      chatId: targetChatId,
      messageId: data.result?.message_id ?? null,
    });
  }

  return results;
};

const TRIGGER_LABELS = {
  cod: '💵 <b>Cash on Delivery (COD)</b>',
  khqr_paid: '✅ <b>Bakong KHQR — បង់ប្រាក់ជោគជ័យភ្លាមៗ (Paid)</b>',
  admin_confirm: '🛡️ <b>Admin Verified Slip (Paid)</b>',
};

/** Format a confirmed store order into an Admin-friendly Telegram HTML alert. */
export const formatOrderTelegramHtml = ({ order, trigger = 'khqr_paid' }) => {
  const carrierLabel = order.shippingCarrier === 'JND' ? 'J&amp;T Express' : 'VET Express';
  const totalUsd = Number(order.total || 0).toFixed(2);
  const totalKhr = Number(order.totalKhr || Math.round(Number(order.total || 0) * 4100)).toLocaleString('en-US');
  const shippingText = Number(order.shippingFee || 0) <= 0
    ? 'Free Shipping'
    : `$${Number(order.shippingFee).toFixed(2)}`;

  const itemLines = (order.items || []).map((item) => {
    const size = item.selectedSize ? ` (${escapeHtml(item.selectedSize)})` : '';
    const lineTotal = (Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2);
    return `• ${escapeHtml(item.name)}${size} × <b>${Number(item.quantity || 1)}</b> — $${lineTotal}`;
  });

  const adminBaseUrl = String(process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
  const timeStr = new Date(order.paidAt || order.createdAt || Date.now()).toLocaleString('en-GB', {
    timeZone: 'Asia/Phnom_Penh',
    hour12: true,
  });

  const lines = [
    `🛍️ <b>ការកុម្ម៉ង់ថ្មី! NEW ORDER #${escapeHtml(order.orderNumber)}</b>`,
    TRIGGER_LABELS[trigger] || `📦 <b>${escapeHtml(order.paymentMethod || 'ORDER')}</b>`,
    '',
    `👤 <b>អតិថិជន:</b> ${escapeHtml(order.customerName)}`,
    `📞 <b>ទូរស័ព្ទ / Telegram:</b> ${escapeHtml(order.customerPhone)}`,
    `📍 <b>អាសយដ្ឋាន:</b> ${escapeHtml(order.customerAddress)}, ${escapeHtml(order.customerDistrict)}, ${escapeHtml(order.selectedProvince)}`,
    `🚚 <b>ដឹកជញ្ជូន:</b> ${carrierLabel} (${shippingText})`,
  ];

  if (order.customerNote) {
    lines.push(`📝 <b>កំណត់ចំណាំ:</b> ${escapeHtml(order.customerNote)}`);
  }

  lines.push('', '<b>ទំនិញដែលបានកុម្ម៉ង់:</b>', ...itemLines, '');

  if (Number(order.discount || 0) > 0) {
    lines.push(`🏷️ <b>បញ្ចុះតម្លៃ (${escapeHtml(order.couponCode || 'PROMO')}):</b> -$${Number(order.discount).toFixed(2)}`);
  }

  lines.push(`💰 <b>សរុប (Total):</b> <b>$${totalUsd}</b> (៛${totalKhr})`);

  if (order.payerAccountId) {
    lines.push(`🏦 <b>គណនីបង់ប្រាក់:</b> ${escapeHtml(order.payerAccountId)}`);
  }
  lines.push(`🕒 <b>ម៉ោង (ICT):</b> ${escapeHtml(timeStr)}`);

  if (adminBaseUrl) {
    lines.push(`🔗 <a href="${escapeHtml(adminBaseUrl)}/admin">បើកផ្ទាំងគ្រប់គ្រង Admin Orders</a>`);
  }

  return lines.join('\n');
};

/** Send Admin Telegram alert for a confirmed/COD order without blocking checkout flow. */
export const notifyAdminNewOrder = async ({ order, trigger = 'khqr_paid', fetchImpl = fetch } = {}) => {
  try {
    if (!order?.orderNumber) return { sent: false, reason: 'missing_order' };
    const cfg = await getEffectiveTelegramConfig();
    if (!cfg.enabled || !cfg.configured) {
      return { sent: false, reason: 'not_configured_or_disabled' };
    }

    const text = formatOrderTelegramHtml({ order, trigger });
    const results = await sendTelegramMessage({
      botToken: cfg.botToken,
      chatId: cfg.chatId,
      text,
      fetchImpl,
    });
    return { sent: true, results };
  } catch (error) {
    console.warn(`⚠️  Telegram order notification skipped (#${order?.orderNumber || '?'}): ${error.message}`);
    return { sent: false, reason: error.message };
  }
};
