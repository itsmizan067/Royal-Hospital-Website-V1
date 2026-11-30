import { Router } from 'express';
import { DIAGNOSTIC_SERVICES, SPECIALTIES } from '../data/seed.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    specialties: SPECIALTIES,
    services: DIAGNOSTIC_SERVICES,
  });
});

router.get('/:slug', (req, res) => {
  const item =
    SPECIALTIES.find((s) => s.slug === req.params.slug) ||
    DIAGNOSTIC_SERVICES.find((s) => s.slug === req.params.slug);

  if (!item) {
    return res.status(404).json({ error: 'Service or specialty not found' });
  }
  return res.json(item);
});

export default router;
