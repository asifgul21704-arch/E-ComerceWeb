import { Router, Request, Response } from 'express';
import { db } from '../db';

const router = Router();

// GET /api/categories
router.get('/', (req: Request, res: Response) => {
  const categories = db.categories.filter((c) => c.isActive);
  return res.json({ success: true, data: categories });
});

// GET /api/categories/:slug
router.get('/:slug', (req: Request, res: Response) => {
  const { slug } = req.params;
  const category = db.categories.find(
    (c) => c.slug.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase() === slug.toLowerCase()
  );
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }
  return res.json({ success: true, data: category });
});

export default router;
