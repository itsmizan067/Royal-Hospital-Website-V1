import { Router } from 'express';
import { DOCTORS } from '../data/seed.js';

const router = Router();

router.get('/', (req, res) => {
  const { search = '', specialty = '', featured } = req.query;
  let results = [...DOCTORS];

  if (featured === 'true') {
    results = results.filter((doc) => doc.featured);
  }

  if (specialty && specialty !== 'All doctors') {
    const target = specialty.toLowerCase();
    results = results.filter(
      (doc) =>
        doc.filterTags.some((tag) => tag.toLowerCase() === target) ||
        doc.specialty.toLowerCase().includes(target)
    );
  }

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    results = results.filter(
      (doc) =>
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.filterTags.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  res.json({
    total: results.length,
    doctors: results,
  });
});

router.get('/:slug', (req, res) => {
  const doctor = DOCTORS.find((doc) => doc.slug === req.params.slug);
  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }
  return res.json(doctor);
});

export default router;
