import { Router } from 'express';
import { generateReference, readDb, writeDb } from '../store/jsonStore.js';

const router = Router();

router.post('/', async (req, res) => {
  const { name, phone, topic = 'General inquiry', message } = req.body;
  if (!name?.trim() || !phone?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Name, phone, and message are required.' });
  }

  const db = await readDb();
  const inquiry = {
    reference: generateReference('INQ'),
    name: name.trim(),
    phone: phone.trim(),
    topic,
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };

  db.inquiries.push(inquiry);
  await writeDb(db);

  return res.status(201).json(inquiry);
});

export default router;
