import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import { defaultProducts } from '../data/defaultProducts.js';

const promoProducts = defaultProducts.filter(
  (p) => typeof p.oldPrice === 'number' && p.oldPrice > p.price,
);

const run = async () => {
  await connectDB();

  const maxDoc = await Product.findOne().sort({ id: -1 }).lean();
  let nextId = (maxDoc?.id || 0) + 1;

  let inserted = 0;
  let updated = 0;

  for (const item of promoProducts) {
    const existing = await Product.findOne({ name: item.name });
    if (existing) {
      await Product.updateOne(
        { _id: existing._id },
        {
          $set: {
            price: item.price,
            oldPrice: item.oldPrice,
            tag: item.tag,
            tagKm: item.tagKm,
          },
        },
      );
      updated++;
    } else {
      const { id: _ignored, ...rest } = item;
      await Product.create({
        ...rest,
        id: nextId++,
      });
      inserted++;
    }
  }

  console.log(
    `Promotions sync complete: ${inserted} inserted, ${updated} updated.`,
  );
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Failed to upsert promotion products:', err);
  process.exit(1);
});
