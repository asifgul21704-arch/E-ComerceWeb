import { Router, Request, Response } from 'express';
import { db, ReviewDoc } from '../db';
import { optionalAuth, verifyToken } from '../middleware/auth';

const router = Router();

// GET /api/products
router.get('/', optionalAuth, (req: Request, res: Response) => {
  try {
    const {
      search,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      rating,
      inStock,
      isFeatured,
      isBestseller,
      isNewArrival,
      tag,
      sort = 'popular',
      page = '1',
      limit = '20',
    } = req.query;

    let items = db.products.filter((p) => p.isActive);

    // Search query across name, brand, category, tags, description
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.toLowerCase().trim();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subcategory && p.subcategory.toLowerCase().includes(q)) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(q))) ||
          p.description.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (category && typeof category === 'string' && category !== 'All' && category.trim()) {
      const catLower = category.toLowerCase().trim();
      items = items.filter(
        (p) => p.category.toLowerCase() === catLower || p.category.toLowerCase().includes(catLower)
      );
    }

    // Subcategory filter
    if (subcategory && typeof subcategory === 'string' && subcategory.trim()) {
      const subLower = subcategory.toLowerCase().trim();
      items = items.filter((p) => p.subcategory && p.subcategory.toLowerCase() === subLower);
    }

    // Brand filter
    if (brand && typeof brand === 'string' && brand.trim()) {
      const brandsList = (brand as string).split(',').map((b) => b.trim().toLowerCase());
      items = items.filter((p) => brandsList.includes(p.brand.toLowerCase()));
    }

    // Price range
    if (minPrice && !isNaN(Number(minPrice))) {
      items = items.filter((p) => (p.salePrice ?? p.price) >= Number(minPrice));
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      items = items.filter((p) => (p.salePrice ?? p.price) <= Number(maxPrice));
    }

    // Rating filter
    if (rating && !isNaN(Number(rating))) {
      items = items.filter((p) => p.rating >= Number(rating));
    }

    // In Stock filter
    if (inStock === 'true') {
      items = items.filter((p) => p.stock > 0);
    }

    // Flags
    if (isFeatured === 'true') {
      items = items.filter((p) => p.isFeatured);
    }
    if (isBestseller === 'true') {
      items = items.filter((p) => p.isBestseller);
    }
    if (isNewArrival === 'true') {
      items = items.filter((p) => p.isNewArrival);
    }
    if (tag && typeof tag === 'string') {
      items = items.filter((p) => p.tags?.some((t) => t.toLowerCase() === tag.toLowerCase()));
    }

    // Sorting
    items.sort((a, b) => {
      const priceA = a.salePrice ?? a.price;
      const priceB = b.salePrice ?? b.price;

      switch (sort) {
        case 'price-low':
          return priceA - priceB;
        case 'price-high':
          return priceB - priceA;
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'rating':
          return b.rating - a.rating;
        case 'discount':
          return (b.discount || 0) - (a.discount || 0);
        case 'popular':
        default:
          return (b.soldQuantity || 0) - (a.soldQuantity || 0);
      }
    });

    const total = items.length;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit as string, 10) || 20);
    const totalPages = Math.ceil(total / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedItems = items.slice(startIndex, startIndex + limitNum);

    return res.json({
      success: true,
      data: paginatedItems,
      pagination: {
        total,
        page: pageNum,
        totalPages,
        limit: limitNum,
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
});

// GET /api/products/featured
router.get('/featured', (req: Request, res: Response) => {
  const featured = db.products.filter((p) => p.isActive && p.isFeatured).slice(0, 8);
  return res.json({ success: true, data: featured });
});

// GET /api/products/bestsellers
router.get('/bestsellers', (req: Request, res: Response) => {
  const bestsellers = db.products.filter((p) => p.isActive && p.isBestseller).slice(0, 8);
  return res.json({ success: true, data: bestsellers });
});

// GET /api/products/new-arrivals
router.get('/new-arrivals', (req: Request, res: Response) => {
  const newArrivals = db.products.filter((p) => p.isActive && p.isNewArrival).slice(0, 8);
  return res.json({ success: true, data: newArrivals });
});

// GET /api/products/slug/:slug
router.get('/slug/:slug', (req: Request, res: Response) => {
  const { slug } = req.params;
  const product = db.products.find((p) => p.slug === slug || p.id === slug);
  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  return res.json({ success: true, data: product });
});

// GET /api/products/:id
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const product = db.products.find((p) => p.id === id || p.slug === id);
  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  return res.json({ success: true, data: product });
});

// GET /api/products/:id/related
router.get('/:id/related', (req: Request, res: Response) => {
  const { id } = req.params;
  const product = db.products.find((p) => p.id === id || p.slug === id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const related = db.products
    .filter((p) => p.isActive && p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  return res.json({ success: true, data: related });
});

// GET /api/products/:id/reviews
router.get('/:id/reviews', (req: Request, res: Response) => {
  const { id } = req.params;
  const product = db.products.find((p) => p.id === id || p.slug === id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const reviews = db.reviews.filter((r) => r.productId === product.id && r.status === 'approved');
  return res.json({ success: true, data: reviews });
});

// POST /api/products/:id/reviews (Authenticated customer only)
router.post('/:id/reviews', verifyToken, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, title, comment } = req.body;

    const product = db.products.find((p) => p.id === id || p.slug === id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (!rating || !comment || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({ success: false, message: 'Valid rating (1-5) and review comment are required' });
    }

    const user = db.users.find((u) => u.id === req.user?.id);

    const newReview: ReviewDoc = {
      id: `rev-${Date.now()}`,
      productId: product.id,
      userId: req.user!.id,
      userName: user ? user.name : req.user!.name,
      userAvatar: user?.avatar,
      rating: Number(rating),
      title: title?.trim() || 'Verified Customer Review',
      comment: comment.trim(),
      status: 'approved',
      createdAt: new Date().toISOString(),
    };

    db.reviews.push(newReview);

    // Recalculate product rating & reviewsCount
    const allApproved = db.reviews.filter((r) => r.productId === product.id && r.status === 'approved');
    const totalScore = allApproved.reduce((sum, r) => sum + r.rating, 0);
    product.rating = Number((totalScore / allApproved.length).toFixed(1));
    product.reviewsCount = allApproved.length;
    product.updatedAt = new Date().toISOString();

    db.persist();

    return res.status(201).json({
      success: true,
      message: 'Review posted successfully!',
      data: newReview,
    });
  } catch (error) {
    console.error('Error posting review:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit review' });
  }
});

export default router;
