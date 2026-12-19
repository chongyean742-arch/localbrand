import express from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();
const googleClient = new OAuth2Client();

function getGoogleClientIds() {
  return String(process.env.GOOGLE_CLIENT_ID || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

const requireDb = (res) => {
  if (!isDbConnected()) {
    res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
    return false;
  }
  return true;
};

function serializeUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name || '',
    phone: user.phone || '',
    avatarUrl: user.avatarUrl || '',
    role: user.role,
  };
}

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
      user: serializeUser(user),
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
    if (!user.passwordHash) {
      return res.status(401).json({ error: 'This account uses Google Sign-In. Please continue with Google.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken({ userId: user._id.toString(), email: user.email, role: user.role });
    return res.json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/google', async (req, res) => {
  if (!requireDb(res)) return;
  const audiences = getGoogleClientIds();
  if (audiences.length === 0) {
    return res.status(503).json({
      error: 'Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID).',
    });
  }

  const idToken = String(req.body.idToken || '').trim();
  const accessToken = String(req.body.accessToken || '').trim();
  if (!idToken && !accessToken) {
    return res.status(400).json({ error: 'Google ID token or access token is required' });
  }

  try {
    let payload;
    if (idToken) {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: audiences,
      });
      payload = ticket.getPayload();
    } else {
      const tokenInfoRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
      );
      if (!tokenInfoRes.ok) {
        return res.status(401).json({ error: 'Invalid or expired Google access token' });
      }
      const tokenInfo = await tokenInfoRes.json();
      const tokenAud = String(tokenInfo.aud || tokenInfo.azp || '').trim();
      if (!audiences.includes(tokenAud)) {
        return res.status(401).json({ error: 'Google token audience mismatch' });
      }
      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!userInfoRes.ok) {
        return res.status(401).json({ error: 'Failed to load Google profile' });
      }
      payload = await userInfoRes.json();
    }
    const googleId = payload?.sub;
    const email = String(payload?.email || '').trim().toLowerCase();
    const emailVerified = Boolean(payload?.email_verified);
    const name = String(payload?.name || '').trim();
    const avatarUrl = String(payload?.picture || '').trim();

    if (!googleId || !email || !emailVerified) {
      return res.status(401).json({ error: 'Unverified Google account' });
    }

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    let created = false;
    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        authProvider: 'google',
        avatarUrl,
        role: 'customer',
      });
      created = true;
    } else {
      let changed = false;
      if (!user.googleId) {
        user.googleId = googleId;
        changed = true;
      }
      if (!user.name && name) {
        user.name = name;
        changed = true;
      }
      if (!user.avatarUrl && avatarUrl) {
        user.avatarUrl = avatarUrl;
        changed = true;
      }
      if (changed) await user.save();
    }

    const token = signToken({ userId: user._id.toString(), email: user.email, role: user.role });
    return res.status(created ? 201 : 200).json({
      token,
      user: serializeUser(user),
    });
  } catch (_error) {
    return res.status(401).json({ error: 'Invalid or expired Google ID token' });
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

router.patch('/me', requireAuth, async (req, res) => {
  if (!requireDb(res)) return;
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      updates.name = String(req.body.name || '').trim().slice(0, 120);
    }
    if (req.body.phone !== undefined) {
      updates.phone = String(req.body.phone || '').trim().slice(0, 40);
    }
    if (req.body.avatarUrl !== undefined) {
      const avatar = String(req.body.avatarUrl || '').trim();
      const validAvatar =
        avatar === '' ||
        /^https?:\/\/.+/i.test(avatar) ||
        /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(avatar);
      if (!validAvatar || avatar.length > 2_000_000) {
        return res.status(400).json({ error: 'Invalid avatar image format or size' });
      }
      updates.avatarUrl = avatar;
    }
    if (Array.isArray(req.body.addresses)) {
      updates.addresses = req.body.addresses;
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true },
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: serializeUser(user) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/logout', requireAuth, async (_req, res) => {
  return res.json({ ok: true });
});

router.post('/device-token', requireAuth, async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  const token = String(req.body.token || '').trim();
  if (!token) {
    return res.status(400).json({ error: 'Device token is required' });
  }

  try {
    await User.updateOne(
      { _id: req.user.userId },
      { $addToSet: { deviceTokens: token } },
    );
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
