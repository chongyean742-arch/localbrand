import nodemailer from 'nodemailer';
import User from '../models/User.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return null;

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
  return transporter;
}

export async function sendReceiptEmail(order) {
  const tx = getTransporter();
  if (!tx || !order) return;

  let to = order.customerEmail;
  if (!to && order.userId) {
    try {
      const user = await User.findById(order.userId).select('email').lean();
      to = user?.email || '';
    } catch (_) {}
  }
  if (!to) {
    console.warn('Skipping receipt email: no recipient email for order', order.orderNumber);
    return;
  }

  const total = Number(order.total || 0).toFixed(2);
  const itemsHtml = Array.isArray(order.items)
    ? order.items
        .map(
          (i) =>
            `<li>${i.name || 'Item'} × ${i.quantity || 1} — $${Number(
              (i.price || 0) * (i.quantity || 1),
            ).toFixed(2)}</li>`,
        )
        .join('')
    : '';

  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
      <h2 style="color:#1D4ED8;margin-top:0;">localbrand. — E-Receipt</h2>
      <p>Thank you for your order <strong>#${order.orderNumber}</strong>!</p>
      <p><strong>Payment Method:</strong> ${order.paymentMethod || 'KHQR'} (${order.paymentStatus || 'Paid'})</p>
      <p><strong>Delivery:</strong> ${order.shippingCarrier || 'VET Express'} · ${order.selectedProvince || ''}</p>
      <ul>${itemsHtml}</ul>
      <p style="font-size:18px;"><strong>Total: $${total}</strong></p>
      <p style="color:#64748b;font-size:12px;">LOCALBRAND SHOP · Cambodia</p>
    </div>
  `;

  try {
    await tx.sendMail({
      from: `"LOCALBRAND SHOP" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Receipt for Order #${order.orderNumber} — localbrand.`,
      html,
    });
    console.log('✅ Receipt email sent to:', to, 'for order:', order.orderNumber);
  } catch (err) {
    console.error('Failed to send receipt email:', err.message);
  }
}
