import express from 'express';
import Subscriber from '../models/Subscriber.js';
import { isDbConnected } from '../config/db.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const contact = String(req.body.contact || req.body.email || '').trim().toLowerCase();
  const lang = String(req.body.lang || 'km');

  if (!contact) {
    return res.status(400).json({ error: 'Email or phone number is required' });
  }

  if (!isDbConnected()) {
    return res.status(201).json({ subscribed: true, contact, source: 'fallback' });
  }

  try {
    await Subscriber.findOneAndUpdate(
      { contact },
      { contact, lang },
      { upsert: true, new: true },
    );
    return res.status(201).json({ subscribed: true, contact, source: 'mongodb' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
