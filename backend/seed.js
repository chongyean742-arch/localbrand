import './config/env.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';
import { defaultProducts } from './data/defaultProducts.js';

export const seedIfEmpty = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(defaultProducts);
    console.log(`🌱 Seeded ${defaultProducts.length} default products into MongoDB.`);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (adminEmail && adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await User.create({
        name: 'Store Administrator',
        email: adminEmail,
        passwordHash,
        role: 'admin',
      });
      console.log(`🔐 Seeded admin account: ${adminEmail}`);
    }
  }
};

const isMain = process.argv[1] && path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMain) {
  (async () => {
    const ok = await connectDB();
    if (!ok) process.exit(1);
    await seedIfEmpty();
    await mongoose.disconnect();
    console.log('✅ Seed script finished.');
    process.exit(0);
  })();
}
