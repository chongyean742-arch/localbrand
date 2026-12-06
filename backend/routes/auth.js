import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

const requireDb = (res) => {
  if (!isDbConnected()) {
    res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
    return false;
  }
  return true;
};

router.post('/register', async (req, res) => {
  if (!requireDb(res)) return;
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const name = String(req.body.name || '').trim();
    const phone = String(req.body.phone || '').trim();

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, phone, role: 'customer' });
    const token = signToken({ userId: user._id.toString(), email: user.email, role: user.role });

    return res.status(201).json({
      token,
      user: { id: user._id.toString(), email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  if (!requireDb(res)) return;
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken({ userId: user._id.toString(), email: user.email, role: user.role });
    return res.json({
      token,
      user: { id: user._id.toString(), email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/admin-login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (isDbConnected()) {
      const dbAdmin = await User.findOne({ email, role: 'admin' });
      if (dbAdmin) {
        const valid = await bcrypt.compare(password, dbAdmin.passwordHash);
        if (!valid) {
          return res.status(401).json({ error: 'Invalid admin credentials' });
        }
        const token = signToken({ userId: dbAdmin._id.toString(), email: dbAdmin.email, role: 'admin' }, '12h');
        return res.json({ token, admin: { email: dbAdmin.email, role: 'admin' } });
      }
    }

    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD || '';

    if (envEmail && envPassword && email === envEmail && password === envPassword) {
      const token = signToken({ userId: 'env-admin', email: envEmail, role: 'admin' }, '12h');
      return res.json({ token, admin: { email: envEmail, role: 'admin' } });
    }

    return res.status(401).json({ error: 'Invalid admin credentials' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  if (!isDbConnected()) {
    return res.json({ user: { email: req.user.email, role: req.user.role } });
  }
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
