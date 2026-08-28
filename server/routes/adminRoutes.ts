import { Router, Request, Response } from 'express';
import { db, ProductDoc, CategoryDoc, CouponDoc, BannerDoc, OrderDoc } from '../db';
import { verifyToken, requireAdmin } from '../middleware/auth';

const router = Router();

// Strict security: require valid JWT AND admin role on ALL /api/admin/* endpoints
router.use(verifyToken);
router.use(requireAdmin);

// ==========================================
// 1. ADMIN DASHBOARD OVERVIEW & STATS
// ==========================================
router.get('/dashboard/stats', (req: Request, res: Response) => {
  try {
    const totalOrders = db.orders.length;
    const totalRevenue = db.orders.reduce((acc, o) => (o.paymentStatus === 'paid' ? acc + o.total : acc), 0);
    const totalCustomers = db.users.filter((u) => u.role === 'customer').length;
    const totalProducts = db.products.length;
    const pendingOrders = db.orders.filter((o) => ['Pending', 'Confirmed', 'Processing'].includes(o.orderStatus)).length;
    const completedOrders = db.orders.filter((o) => o.orderStatus === 'Delivered').length;
    const lowStockProducts = db.products.filter((p) => p.stock <= 10).length;

    // Sales by Category calculation
    const categorySalesMap: Record<string, { count: number; revenue: number }> = {};
    db.orders.forEach((ord) => {
      ord.items.forEach((item) => {
        const prod = db.products.find((p) => p.id === item.productId);
        const cat = prod?.category || 'General';
        if (!categorySalesMap[cat]) {
          categorySalesMap[cat] = { count: 0, revenue: 0 };
        }
        categorySalesMap[cat].count += item.quantity;
        categorySalesMap[cat].revenue += item.price * item.quantity;
      });
    });

    const categoryBreakdown = Object.entries(categorySalesMap).map(([name, data]) => ({
      name,
      unitsSold: data.count,
      revenue: Number(data.revenue.toFixed(2)),
    }));

    // Monthly / Weekly sales trend simulation based on recorded orders
    const recentOrders = db.orders.slice(0, 8);

    return res.json({
      success: true,
      data: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        completedOrders,
        lowStockProducts,
        categoryBreakdown,
        recentOrders,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to compute admin statistics' });
  }
});

// ==========================================
// 2. PRODUCT MANAGEMENT (CRUD)
// ==========================================
router.get('/products', (req: Request, res: Response) => {
  return res.json({
    success: true,
    data: db.products,
  });
});

router.post('/products', (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      shortDescription,
      price,
      salePrice,
      category,
      subcategory,
      brand,
      sku,
      stock,
      images,
      colors,
      sizes,
      tags,
      specifications,
      isFeatured,
      isBestseller,
      isNewArrival,
    } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({ success: false, message: 'Product name, price, and category are required' });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const parsedPrice = Number(price);
    const parsedSale = salePrice ? Number(salePrice) : undefined;
    const discount = parsedSale ? Math.round(((parsedPrice - parsedSale) / parsedPrice) * 100) : 0;

    const newProduct: ProductDoc = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      slug: `${slug}-${Math.floor(100 + Math.random() * 900)}`,
      description: description?.trim() || 'No description provided.',
      shortDescription: shortDescription?.trim() || '',
      price: parsedPrice,
      salePrice: parsedSale,
      discount: discount > 0 ? discount : undefined,
      category: category.trim(),
      subcategory: subcategory?.trim(),
      brand: brand?.trim() || 'LuxeMart Brand',
      sku: sku?.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      stock: Number(stock) || 0,
      soldQuantity: 0,
      images: Array.isArray(images) && images.length > 0
        ? images
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
      colors: Array.isArray(colors) ? colors : [],
      sizes: Array.isArray(sizes) ? sizes : [],
      tags: Array.isArray(tags) ? tags : [],
      specifications: typeof specifications === 'object' ? specifications : {},
      rating: 5.0,
      reviewsCount: 0,
      isFeatured: Boolean(isFeatured),
      isBestseller: Boolean(isBestseller),
      isNewArrival: isNewArrival !== undefined ? Boolean(isNewArrival) : true,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    db.persist();

    return res.status(201).json({
      success: true,
      message: 'Product created successfully!',
      data: newProduct,
    });
  } catch (error) {
    console.error('Error adding product:', error);
    return res.status(500).json({ success: false, message: 'Failed to create product' });
  }
});

router.put('/products/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const prodIndex = db.products.findIndex((p) => p.id === id);
  if (prodIndex === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const existing = db.products[prodIndex];
  const {
    name,
    description,
    shortDescription,
    price,
    salePrice,
    category,
    subcategory,
    brand,
    sku,
    stock,
    images,
    colors,
    sizes,
    tags,
    specifications,
    isFeatured,
    isBestseller,
    isNewArrival,
    isActive,
  } = req.body;

  const parsedPrice = price !== undefined ? Number(price) : existing.price;
  const parsedSale = salePrice !== undefined ? Number(salePrice) : existing.salePrice;
  const discount = parsedSale ? Math.round(((parsedPrice - parsedSale) / parsedPrice) * 100) : 0;

  db.products[prodIndex] = {
    ...existing,
    name: name?.trim() ?? existing.name,
    description: description?.trim() ?? existing.description,
    shortDescription: shortDescription?.trim() ?? existing.shortDescription,
    price: parsedPrice,
    salePrice: parsedSale,
    discount: discount > 0 ? discount : undefined,
    category: category?.trim() ?? existing.category,
    subcategory: subcategory !== undefined ? subcategory?.trim() : existing.subcategory,
    brand: brand?.trim() ?? existing.brand,
    sku: sku?.trim() ?? existing.sku,
    stock: stock !== undefined ? Number(stock) : existing.stock,
    images: Array.isArray(images) && images.length > 0 ? images : existing.images,
    colors: Array.isArray(colors) ? colors : existing.colors,
    sizes: Array.isArray(sizes) ? sizes : existing.sizes,
    tags: Array.isArray(tags) ? tags : existing.tags,
    specifications: typeof specifications === 'object' ? specifications : existing.specifications,
    isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : existing.isFeatured,
    isBestseller: isBestseller !== undefined ? Boolean(isBestseller) : existing.isBestseller,
    isNewArrival: isNewArrival !== undefined ? Boolean(isNewArrival) : existing.isNewArrival,
    isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
    updatedAt: new Date().toISOString(),
  };

  db.persist();

  return res.json({
    success: true,
    message: 'Product updated successfully',
    data: db.products[prodIndex],
  });
});

router.delete('/products/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  db.products.splice(idx, 1);
  db.persist();

  return res.json({ success: true, message: 'Product deleted successfully' });
});

router.patch('/products/:id/toggle-status', (req: Request, res: Response) => {
  const { id } = req.params;
  const prod = db.products.find((p) => p.id === id);
  if (!prod) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  prod.isActive = !prod.isActive;
  prod.updatedAt = new Date().toISOString();
  db.persist();

  return res.json({
    success: true,
    message: `Product is now ${prod.isActive ? 'Active' : 'Disabled'}`,
    isActive: prod.isActive,
  });
});

// ==========================================
// 3. CATEGORY MANAGEMENT
// ==========================================
router.get('/categories', (req: Request, res: Response) => {
  return res.json({ success: true, data: db.categories });
});

router.post('/categories', (req: Request, res: Response) => {
  const { name, image, description, subcategories } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Category name is required' });
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const newCat: CategoryDoc = {
    id: `cat-${Date.now()}`,
    name: name.trim(),
    slug,
    image: image || 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
    description: description?.trim() || '',
    itemCount: 0,
    subcategories: Array.isArray(subcategories) ? subcategories : [],
    isActive: true,
  };

  db.categories.push(newCat);
  db.persist();

  return res.status(201).json({ success: true, message: 'Category created', data: newCat });
});

router.put('/categories/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const cat = db.categories.find((c) => c.id === id);
  if (!cat) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }

  const { name, image, description, subcategories, isActive } = req.body;
  if (name) cat.name = name.trim();
  if (image) cat.image = image;
  if (description !== undefined) cat.description = description.trim();
  if (Array.isArray(subcategories)) cat.subcategories = subcategories;
  if (isActive !== undefined) cat.isActive = Boolean(isActive);

  db.persist();
  return res.json({ success: true, message: 'Category updated', data: cat });
});

router.delete('/categories/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }

  db.categories.splice(idx, 1);
  db.persist();
  return res.json({ success: true, message: 'Category deleted' });
});

// ==========================================
// 4. ORDER MANAGEMENT
// ==========================================
router.get('/orders', (req: Request, res: Response) => {
  return res.json({ success: true, data: db.orders });
});

router.put('/orders/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, note, trackingNumber } = req.body;

  const validStatuses: OrderDoc['orderStatus'][] = [
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status value' });
  }

  const order = db.orders.find((o) => o.id === id || o.orderNumber === id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;

  if (status === 'Delivered') {
    order.paymentStatus = 'paid';
  }

  order.timeline.push({
    status: `Status changed to ${status}`,
    date: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    note: note || `Updated by Administrator`,
  });

  order.updatedAt = new Date().toISOString();
  db.persist();

  return res.json({
    success: true,
    message: `Order status updated to "${status}"`,
    data: order,
  });
});

// ==========================================
// 5. CUSTOMER MANAGEMENT
// ==========================================
router.get('/customers', (req: Request, res: Response) => {
  const customers = db.users
    .filter((u) => u.role === 'customer')
    .map((u) => {
      const userOrders = db.orders.filter((o) => o.userId === u.id);
      const totalSpent = userOrders.reduce((sum, o) => (o.paymentStatus === 'paid' ? sum + o.total : sum), 0);
      const { passwordHash: _, ...safeUser } = u;
      return {
        ...safeUser,
        orderCount: userOrders.length,
        totalSpent: Number(totalSpent.toFixed(2)),
      };
    });

  return res.json({ success: true, data: customers });
});

router.patch('/customers/:id/toggle-status', (req: Request, res: Response) => {
  const { id } = req.params;
  const user = db.users.find((u) => u.id === id && u.role === 'customer');
  if (!user) {
    return res.status(404).json({ success: false, message: 'Customer account not found' });
  }

  user.isActive = !user.isActive;
  user.updatedAt = new Date().toISOString();
  db.persist();

  return res.json({
    success: true,
    message: `Customer account is now ${user.isActive ? 'Active' : 'Suspended'}`,
    isActive: user.isActive,
  });
});

// ==========================================
// 6. COUPON MANAGEMENT
// ==========================================
router.get('/coupons', (req: Request, res: Response) => {
  return res.json({ success: true, data: db.coupons });
});

router.post('/coupons', (req: Request, res: Response) => {
  const { code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit, isActive } = req.body;

  if (!code || !discountValue) {
    return res.status(400).json({ success: false, message: 'Code and discount value are required' });
  }

  const newCoupon: CouponDoc = {
    id: `cp-${Date.now()}`,
    code: code.trim().toUpperCase(),
    discountType: discountType === 'fixed' ? 'fixed' : 'percentage',
    discountValue: Number(discountValue),
    minOrderAmount: Number(minOrderAmount) || 0,
    maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
    usageLimit: usageLimit ? Number(usageLimit) : undefined,
    usedCount: 0,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
    createdAt: new Date().toISOString(),
  };

  db.coupons.push(newCoupon);
  db.persist();

  return res.status(201).json({ success: true, message: 'Coupon created successfully', data: newCoupon });
});

router.delete('/coupons/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = db.coupons.findIndex((c) => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Coupon not found' });
  }

  db.coupons.splice(idx, 1);
  db.persist();
  return res.json({ success: true, message: 'Coupon deleted' });
});

// ==========================================
// 7. BANNER MANAGEMENT
// ==========================================
router.get('/banners', (req: Request, res: Response) => {
  return res.json({ success: true, data: db.banners });
});

router.post('/banners', (req: Request, res: Response) => {
  const { title, subtitle, description, desktopImage, mobileImage, buttonText, targetUrl, badge, priority } = req.body;

  if (!title || !desktopImage) {
    return res.status(400).json({ success: false, message: 'Banner title and desktop image are required' });
  }

  const newBanner: BannerDoc = {
    id: `ban-${Date.now()}`,
    title: title.trim(),
    subtitle: subtitle?.trim(),
    description: description?.trim(),
    desktopImage: desktopImage.trim(),
    mobileImage: mobileImage?.trim(),
    buttonText: buttonText?.trim() || 'Shop Now',
    targetUrl: targetUrl?.trim() || '/products',
    badge: badge?.trim(),
    priority: Number(priority) || 1,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  db.banners.push(newBanner);
  db.persist();

  return res.status(201).json({ success: true, message: 'Promotional banner created', data: newBanner });
});

router.delete('/banners/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = db.banners.findIndex((b) => b.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Banner not found' });
  }

  db.banners.splice(idx, 1);
  db.persist();
  return res.json({ success: true, message: 'Banner removed' });
});

// ==========================================
// 8. INVENTORY MANAGEMENT
// ==========================================
router.get('/inventory', (req: Request, res: Response) => {
  const inventory = db.products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    price: p.salePrice ?? p.price,
    stock: p.stock,
    soldQuantity: p.soldQuantity || 0,
    status: p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock',
  }));
  return res.json({ success: true, data: inventory });
});

router.patch('/inventory/:id/stock', (req: Request, res: Response) => {
  const { id } = req.params;
  const { stock } = req.body;

  if (stock === undefined || isNaN(Number(stock))) {
    return res.status(400).json({ success: false, message: 'Valid stock quantity is required' });
  }

  const product = db.products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  product.stock = Number(stock);
  product.updatedAt = new Date().toISOString();
  db.persist();

  return res.json({
    success: true,
    message: `Stock for "${product.name}" updated to ${product.stock}`,
    data: { id: product.id, stock: product.stock },
  });
});

export default router;
