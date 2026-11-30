import { Router } from 'express';
import { JOURNAL_ARTICLES } from '../data/seed.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ articles: JOURNAL_ARTICLES });
});

router.get('/:slug', (req, res) => {
  const article = JOURNAL_ARTICLES.find((a) => a.slug === req.params.slug);
  if (!article) {
    return res.status(404).json({ error: 'Article not found' });
  }
  return res.json(article);
});

export default router;
