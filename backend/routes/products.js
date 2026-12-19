import express from 'express';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { defaultProducts } from '../data/defaultProducts.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateImageValue } from './cms.js';

const router = express.Router();

const PRODUCTS_CACHE_TTL_MS = 30_000;
let _productsCache = null;
let _productsCacheExpiresAt = 0;

export const invalidateProductsCache = () => {
  _productsCache = null;
  _productsCacheExpiresAt = 0;
};

router.get('/', async (req, res) => {
  try {
    const { category, search, sort } = req.query;

    if (!isDbConnected()) {
      let list = [...defaultProducts];
      if (category && category !== 'All') {
        list = list.filter((p) => p.category === category);
      }
      if (search) {
        const q = String(search).toLowerCase();
        list = list.filter((p) => `${p.name} ${p.nameKm} ${p.category} ${p.categoryKm} ${p.color} ${p.colorKm}`.toLowerCase().includes(q));
      }
      if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
      if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
      if (sort === 'newest') list.sort((a, b) => Number(b.tag === 'New') - Number(a.tag === 'New'));
      return res.json({ products: list, source: 'fallback' });
    }

    const now = Date.now();
    if (!_productsCache || now >= _productsCacheExpiresAt) {
      const fresh = await Product.find({}).lean();
      fresh.sort((a, b) => a.id - b.id);
      _productsCache = fresh;
      _productsCacheExpiresAt = now + PRODUCTS_CACHE_TTL_MS;
    }

    let items = [..._productsCache];
    if (category && category !== 'All') {
      items = items.filter((p) => p.category === category);
    }

    if (search) {
      const q = String(search).toLowerCase();
      items = items.filter((p) => `${p.name} ${p.nameKm} ${p.category} ${p.categoryKm} ${p.color} ${p.colorKm}`.toLowerCase().includes(q));
    }

    if (sort === 'price-low') items.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high') items.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') items.sort((a, b) => Number(b.tag === 'New') - Number(a.tag === 'New'));

    return res.json({ products: items, source: 'mongodb' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const numId = Number(req.params.id);
    if (!isDbConnected()) {
      const found = defaultProducts.find((p) => p.id === numId);
      return found ? res.json({ product: found }) : res.status(404).json({ error: 'Product not found' });
    }

    const product = Number.isFinite(numId)
      ? await Product.findOne({ id: numId }).lean()
      : await Product.findById(req.params.id).lean();

    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json({ product });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

const categoryMapKm = {
  Bags: 'កាតាប & កាបូប',
  Clothing: 'សម្លៀកបំពាក់',
  Shoes: 'ស្បែកជើង',
  Accessories: 'គ្រឿងតុបតែង',
  Travel: 'ធ្វើដំណើរ',
};

const tagMapKm = {
  New: 'ថ្មី',
  Bestseller: 'លក់ដាច់បំផុត',
  Sale: 'បញ្ចុះតម្លៃ',
  Limited: 'ចំនួនកំណត់',
};

router.post('/', requireAdmin, async (req, res) => {
  invalidateProductsCache();
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
  }
  try {
    const {
      name, nameKm, category, categoryKm, price, oldPrice,
      image, tag, tagKm, color, colorKm, stock, description, descriptionKm,
    } = req.body;

    if (!name || price === undefined || !category || !image) {
      return res.status(400).json({ error: 'name, category, price, and image are required' });
    }
    const cleanImage = validateImageValue(image, 'image');
    if (!cleanImage) {
      return res.status(400).json({ error: 'A valid product image URL or uploaded image is required' });
    }

    const highest = await Product.findOne().sort({ id: -1 }).select('id').lean();
    const nextId = (highest?.id || 0) + 1;

    const product = await Product.create({
      id: nextId,
      name: String(name).trim(),
      nameKm: String(nameKm || name).trim(),
      category,
      categoryKm: categoryKm || categoryMapKm[category] || category,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      image: cleanImage,
      tag: tag || 'New',
      tagKm: tagKm || tagMapKm[tag || 'New'] || 'ថ្មី',
      color: color || 'Classic',
      colorKm: colorKm || color || 'ធម្មជាតិ',
      stock: Number(stock ?? 10),
      description: description || 'Thoughtfully made everyday essential.',
      descriptionKm: descriptionKm || 'ផលិតផលគុណភាពខ្ពស់ រចនាឡើងយ៉ាងផ្ចិតផ្ចង់។',
    });

    return res.status(201).json({ product });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  invalidateProductsCache();
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const numId = Number(req.params.id);
    const {
      name, nameKm, category, categoryKm, price, oldPrice,
      image, tag, tagKm, color, colorKm, stock, description, descriptionKm,
    } = req.body;

    const $set = {};
    const $unset = {};

    if (name !== undefined) $set.name = String(name).trim();
    if (nameKm !== undefined) $set.nameKm = String(nameKm).trim();
    if (category !== undefined) {
      $set.category = category;
      $set.categoryKm = categoryKm || categoryMapKm[category] || category;
    } else if (categoryKm !== undefined) {
      $set.categoryKm = String(categoryKm).trim();
    }
    if (price !== undefined) $set.price = Number(price);
    if (oldPrice !== undefined) {
      if (oldPrice === '' || oldPrice === null || Number(oldPrice) <= 0) {
        $unset.oldPrice = 1;
      } else {
        $set.oldPrice = Number(oldPrice);
      }
    }
    if (image !== undefined) {
      const cleanImage = validateImageValue(image, 'image');
      if (cleanImage) $set.image = cleanImage;
    }
    if (tag !== undefined) {
      $set.tag = tag;
      $set.tagKm = tagKm || tagMapKm[tag] || tag;
    } else if (tagKm !== undefined) {
      $set.tagKm = String(tagKm).trim();
    }
    if (color !== undefined) {
      $set.color = String(color).trim();
      if (colorKm === undefined) $set.colorKm = String(color).trim();
    }
    if (colorKm !== undefined) $set.colorKm = String(colorKm).trim();
    if (stock !== undefined) $set.stock = Math.max(0, Math.floor(Number(stock)));
    if (description !== undefined) $set.description = String(description);
    if (descriptionKm !== undefined) $set.descriptionKm = String(descriptionKm);

    const updateDoc = {};
    if (Object.keys($set).length) updateDoc.$set = $set;
    if (Object.keys($unset).length) updateDoc.$unset = $unset;

    const updated = await Product.findOneAndUpdate(
      { id: numId },
      updateDoc,
      { new: true, runValidators: true },
    ).lean();

    if (!updated) return res.status(404).json({ error: 'Product not found' });
    return res.json({ product: updated });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  invalidateProductsCache();
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const numId = Number(req.params.id);
    const deleted = await Product.findOneAndDelete({ id: numId }).lean();
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    return res.json({ deleted: true, id: numId });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
