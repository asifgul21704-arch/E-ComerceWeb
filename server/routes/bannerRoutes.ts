import { Router, Request, Response } from 'express';
import { db } from '../db';

const router = Router();

// GET /api/banners (public active banners)
router.get('/', (req: Request, res: Response) => {
  const activeBanners = db.banners
    .filter((b) => b.isActive)
    .sort((a, b) => (a.priority || 1) - (b.priority || 1));
  return res.json({ success: true, data: activeBanners });
});

export default router;
