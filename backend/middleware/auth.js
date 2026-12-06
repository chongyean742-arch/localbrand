import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

let ephemeralSecret = null;

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString('hex');
    console.warn('⚠️  JWT_SECRET is missing or short in backend/.env — using ephemeral session secret.');
  }
  return ephemeralSecret;
};

export const signToken = (payload, expiresIn = '7d') => jwt.sign(payload, getJwtSecret(), { expiresIn });

export const verifyToken = (token) => jwt.verify(token, getJwtSecret());

const extractBearerToken = (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
};

export const requireAuth = (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
};

export const optionalAuth = (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) return next();
  try {
    req.user = verifyToken(token);
  } catch {
    // Guest checkout remains allowed if an old client token expired
  }
  return next();
};

export const requireAdmin = (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }
  try {
    const decoded = verifyToken(token);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired admin token' });
  }
};
