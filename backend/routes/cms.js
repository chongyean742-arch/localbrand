import express from 'express';
import Setting from '../models/Setting.js';
import { isDbConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

export const CMS_SETTING_KEY = 'storefront_media';

export const CATEGORY_KEYS = ['Bags', 'Clothing', 'Shoes', 'Accessories', 'Travel'];

export const DEFAULT_CMS_MEDIA = {
  heroImage: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1600&q=90',
  heroCaption: '',
  storyImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85',
  categoryImages: {
    Bags: '',
    Clothing: '',
    Shoes: '',
    Accessories: '',
    Travel: '',
  },
};

const DATA_IMAGE_RE = /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_IMAGE_CHARS = 4_000_000;

export const validateImageValue = (raw, fieldName = 'image') => {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (val.length > MAX_IMAGE_CHARS) {
    throw new Error(`${fieldName} is too large (max ~3MB after compression)`);
  }
  if (/^https?:\/\//i.test(val) || val.startsWith('/') || DATA_IMAGE_RE.test(val)) {
    return val;
  }
  throw new Error(`Invalid ${fieldName} format. Use an https:// URL or uploaded image file.`);
};

export const normalizeCmsMedia = (raw = {}, { strict = false } = {}) => {
  const safeHero = strict
    ? validateImageValue(raw.heroImage, 'heroImage')
    : (() => { try { return validateImageValue(raw.heroImage); } catch { return ''; } })();

  const safeStory = strict
    ? validateImageValue(raw.storyImage, 'storyImage')
    : (() => { try { return validateImageValue(raw.storyImage); } catch { return ''; } })();

  const rawCategories = raw.categoryImages && typeof raw.categoryImages === 'object' ? raw.categoryImages : {};
  const categoryImages = {};
  for (const key of CATEGORY_KEYS) {
    categoryImages[key] = strict
      ? validateImageValue(rawCategories[key], `categoryImages.${key}`)
      : (() => { try { return validateImageValue(rawCategories[key]); } catch { return ''; } })();
  }

  return {
    heroImage: safeHero || DEFAULT_CMS_MEDIA.heroImage,
    heroCaption: String(raw.heroCaption ?? '').trim().slice(0, 140),
    storyImage: safeStory || DEFAULT_CMS_MEDIA.storyImage,
    categoryImages,
  };
};

const CMS_CACHE_TTL_MS = 30_000;
let _cmsCache = null;
let _cmsCacheExpiresAt = 0;

router.get('/', async (_req, res) => {
  if (!isDbConnected()) {
    return res.json({ cms: DEFAULT_CMS_MEDIA, source: 'fallback' });
  }
  const now = Date.now();
  if (_cmsCache && now < _cmsCacheExpiresAt) {
    return res.json(_cmsCache);
  }
  try {
    const doc = await Setting.findOne({ key: CMS_SETTING_KEY }).lean();
    const payload = {
      cms: normalizeCmsMedia(doc?.value || {}),
      source: doc ? 'mongodb' : 'default',
    };
    _cmsCache = payload;
    _cmsCacheExpiresAt = now + CMS_CACHE_TTL_MS;
    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put('/', requireAdmin, async (req, res) => {
  _cmsCache = null;
  _cmsCacheExpiresAt = 0;
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database not connected. Configure MONGODB_URI password in backend/.env first.' });
  }
  try {
    const existingDoc = await Setting.findOne({ key: CMS_SETTING_KEY }).lean();
    const merged = {
      ...(existingDoc?.value || {}),
      ...(req.body || {}),
      categoryImages: {
        ...(existingDoc?.value?.categoryImages || {}),
        ...(req.body?.categoryImages || {}),
      },
    };
    const normalized = normalizeCmsMedia(merged, { strict: true });

    await Setting.findOneAndUpdate(
      { key: CMS_SETTING_KEY },
      { key: CMS_SETTING_KEY, value: normalized },
      { upsert: true, new: true },
    );

    return res.json({ cms: normalized });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

export default router;
