import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './config/env.js';
import { validateEnvironment } from './config/env.js';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB, getDbError, isDbConnected } from './config/db.js';
import { seedIfEmpty } from './seed.js';
import productRoutes from './routes/products.js';
import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import cmsRoutes from './routes/cms.js';
import paymentRoutes from './routes/payments.js';
import subscriberRoutes from './routes/subscribers.js';
import addressRoutes from './routes/addresses.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistDir = path.resolve(__dirname, '..', 'frontend', 'dist');
const frontendIndexHtml = path.join(frontendDistDir, 'index.html');

app.set('trust proxy', 1);

const allowedOrigins = [
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(','),
  process.env.RENDER_EXTERNAL_URL || '',
]
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized) || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
}));

app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (_req, res) => {
  const dbConnected = isDbConnected();
  res.status(dbConnected ? 200 : 503).json({
    ok: dbConnected,
    service: 'localbrand-cambodia-api',
    dbConnected,
    dbState: mongoose.connection.readyState,
    dbError: getDbError(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/subscribers', subscriberRoutes);
app.use('/api/addresses', addressRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

if (fs.existsSync(frontendIndexHtml)) {
  app.use('/localbrand', express.static(frontendDistDir));
  app.use(express.static(frontendDistDir));
  app.get('*', (_req, res) => {
    res.sendFile(frontendIndexHtml);
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      service: 'localbrand-cambodia-api',
      health: '/api/health',
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error('Unhandled backend error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const startServer = async () => {
  const environment = validateEnvironment();
  if (!environment.valid) {
    console.error('❌ Backend configuration is invalid:');
    environment.errors.forEach((error) => console.error(`   - ${error}`));
    process.exitCode = 1;
    return;
  }

  const connected = await connectDB();
  if (connected) {
    try {
      await seedIfEmpty();
    } catch (error) {
      console.error('⚠️  Auto-seed warning:', error.message);
    }
  }

  app.listen(PORT, '0.0.0.0', 2048, () => {
    console.log(`🚀 Localbrand Node.js backend running at http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer();
