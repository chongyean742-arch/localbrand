import express from 'express';
import Address from '../models/Address.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const serializeAddress = (doc) => ({
  id: String(doc._id),
  label: doc.label,
  recipientName: doc.recipientName,
  phone: doc.phone,
  province: doc.province,
  district: doc.district,
  commune: doc.commune,
  village: doc.village,
  streetAddress: doc.streetAddress,
  carrier: doc.carrier,
  isDefault: Boolean(doc.isDefault),
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const list = await Address.find({ userId: req.user.userId }).sort({
      isDefault: -1,
      updatedAt: -1,
    });
    return res.json({ addresses: list.map(serializeAddress) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const isDefault = Boolean(req.body?.isDefault);
    if (isDefault) {
      await Address.updateMany(
        { userId: req.user.userId },
        { $set: { isDefault: false } },
      );
    }
    const created = await Address.create({
      userId: req.user.userId,
      label: req.body?.label || 'ផ្ទះ (Home)',
      recipientName: req.body?.recipientName || '',
      phone: req.body?.phone || '',
      province: req.body?.province || 'Phnom Penh (រាជធានីភ្នំពេញ)',
      district: req.body?.district || '',
      commune: req.body?.commune || '',
      village: req.body?.village || '',
      streetAddress: req.body?.streetAddress || '',
      carrier: req.body?.carrier || 'VET Express',
      isDefault,
    });
    return res.status(201).json({ address: serializeAddress(created) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const isDefault = Boolean(req.body?.isDefault);
    if (isDefault) {
      await Address.updateMany(
        { userId: req.user.userId },
        { $set: { isDefault: false } },
      );
    }
    const updated = await Address.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      {
        $set: {
          label: req.body?.label || 'ផ្ទះ (Home)',
          recipientName: req.body?.recipientName || '',
          phone: req.body?.phone || '',
          province: req.body?.province || 'Phnom Penh (រាជធានីភ្នំពេញ)',
          district: req.body?.district || '',
          commune: req.body?.commune || '',
          village: req.body?.village || '',
          streetAddress: req.body?.streetAddress || '',
          carrier: req.body?.carrier || 'VET Express',
          isDefault,
        },
      },
      { new: true },
    );
    if (!updated) return res.status(404).json({ error: 'Address not found' });
    return res.json({ address: serializeAddress(updated) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const deleted = await Address.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!deleted) return res.status(404).json({ error: 'Address not found' });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
