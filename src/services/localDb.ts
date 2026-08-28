// Client-side persistent storage engine for static hosting (Vercel, Netlify, offline)
import { CATEGORIES, PRODUCTS, INITIAL_ADDRESSES, INITIAL_ORDERS } from '../data/mockData';
import { Product, Category, Order, Address } from '../types';

const STORAGE_KEYS = {
  USERS: 'luxemart_db_users',
  PRODUCTS: 'luxemart_db_products',
  CATEGORIES: 'luxemart_db_categories',
  ORDERS: 'luxemart_db_orders',
  ADDRESSES: 'luxemart_db_addresses',
  COUPONS: 'luxemart_db_coupons',
  BANNERS: 'luxemart_db_banners',
  REVIEWS: 'luxemart_db_reviews',
};

const DEFAULT_USERS = [
  {
    id: 'usr-admin-1',
    name: 'Asif Gul (Admin)',
    email: 'admin@luxemart.com',
    password: 'admin123',
    role: 'admin',
    phone: '+1 (555) 019-2834',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    statusText: 'Store Administrator',
    bio: 'Lead Administrator and Store Executive Manager.',
    isActive: true,
    memberSince: '2025',
  },
  {
    id: 'usr-cust-1',
    name: 'Sajidor Rahman',
    email: 'sajidor.rahman@gmail.com',
    password: 'customer123',
    role: 'customer',
    phone: '+1 (555) 234-5678',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    statusText: 'Gold Tier VIP Customer',
    bio: 'Fashion collector and lifestyle curator based in Seattle.',
    isActive: true,
    memberSince: '2026',
  },
];

const DEFAULT_COUPONS = [
  { id: 'c-1', code: 'DISCOUNT50', discountPercent: 50, minSpend: 50, maxDiscount: 100, isActive: true },
  { id: 'c-2', code: 'WELCOME10', discountPercent: 10, minSpend: 30, maxDiscount: 50, isActive: true },
  { id: 'c-3', code: 'LUXE20', discountPercent: 20, minSpend: 80, maxDiscount: 150, isActive: true },
  { id: 'c-4', code: 'FLASH25', discountPercent: 25, minSpend: 60, maxDiscount: 80, isActive: true },
];

const DEFAULT_BANNERS = [
  {
    id: 'ban-1',
    title: 'Discover Your Signature Style',
    subtitle: 'Premium fashion and everyday essentials delivered straight to your door.',
    badge: 'Autumn Collection 2026',
    discountText: '50% OFF',
    buttonText: 'Shop Now',
    link: '/shop',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    isActive: true,
  },
];

class LocalDbService {
  private getItem<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn('LocalStorage save failed:', err);
    }
  }

  // USERS
  getUsers() {
    return this.getItem(STORAGE_KEYS.USERS, DEFAULT_USERS);
  }

  findUserByEmail(email: string) {
    const users = this.getUsers();
    return users.find((u) => u.email.toLowerCase().trim() === email.toLowerCase().trim());
  }

  registerUser(userData: { name: string; email: string; password: string; phone?: string }) {
    const users = this.getUsers();
    const existing = users.find((u) => u.email.toLowerCase().trim() === userData.email.toLowerCase().trim());
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: 'customer',
      phone: userData.phone || '',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      statusText: 'Verified Customer',
      bio: '',
      isActive: true,
      memberSince: new Date().getFullYear().toString(),
    };
    users.push(newUser);
    this.setItem(STORAGE_KEYS.USERS, users);
    return newUser;
  }

  // PRODUCTS
  getProducts(): Product[] {
    const stored = this.getItem<Product[]>(STORAGE_KEYS.PRODUCTS, []);
    if (stored.length > 0) return stored;
    this.setItem(STORAGE_KEYS.PRODUCTS, PRODUCTS);
    return PRODUCTS;
  }

  saveProducts(products: Product[]) {
    this.setItem(STORAGE_KEYS.PRODUCTS, products);
  }

  addProduct(productData: any): Product {
    const products = this.getProducts();
    const newId = `prod-${Date.now()}`;
    const newProd: Product = {
      id: newId,
      name: productData.name || 'New Product',
      slug: productData.slug || `product-${Date.now()}`,
      description: productData.description || 'Premium crafted quality design.',
      category: productData.category || 'Clothing',
      categorySlug: (productData.category || 'clothing').toLowerCase().replace(/\s+/g, '-'),
      brand: productData.brand || 'LuxeMart',
      price: Number(productData.price) || 99,
      salePrice: productData.salePrice ? Number(productData.salePrice) : undefined,
      discountPrice: productData.salePrice ? Number(productData.salePrice) : Number(productData.price) || 99,
      rating: 5.0,
      reviewsCount: 1,
      images: Array.isArray(productData.images) && productData.images.length > 0
        ? productData.images
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
      sizes: Array.isArray(productData.sizes) && productData.sizes.length > 0 ? productData.sizes : ['M', 'L', 'XL'],
      colors: Array.isArray(productData.colors) && productData.colors.length > 0
        ? productData.colors
        : [{ name: 'Classic', hex: '#1e293b' }],
      sku: productData.sku || `SKU-${Date.now()}`,
      stock: Number(productData.stock) ?? 15,
      soldQuantity: 0,
      featured: Boolean(productData.isFeatured || productData.featured),
      isFeatured: Boolean(productData.isFeatured || productData.featured),
      newArrival: Boolean(productData.isNewArrival || productData.newArrival || true),
      isNewArrival: Boolean(productData.isNewArrival || productData.newArrival || true),
      isBestseller: Boolean(productData.isBestseller),
      isTrending: Boolean(productData.isTrending),
      isActive: productData.isActive !== false,
      tags: Array.isArray(productData.tags) ? productData.tags : [],
      specifications: productData.specifications || {},
    };
    products.unshift(newProd);
    this.saveProducts(products);
    return newProd;
  }

  updateProduct(id: string, updates: any): Product | null {
    const products = this.getProducts();
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) return null;
    const current = products[index];
    const updated = {
      ...current,
      ...updates,
      price: updates.price !== undefined ? Number(updates.price) : current.price,
      salePrice: updates.salePrice !== undefined ? (updates.salePrice ? Number(updates.salePrice) : undefined) : current.salePrice,
      discountPrice: updates.salePrice !== undefined
        ? (updates.salePrice ? Number(updates.salePrice) : Number(updates.price || current.price))
        : current.discountPrice,
      stock: updates.stock !== undefined ? Number(updates.stock) : current.stock,
      isFeatured: updates.isFeatured !== undefined ? Boolean(updates.isFeatured) : current.isFeatured,
      isNewArrival: updates.isNewArrival !== undefined ? Boolean(updates.isNewArrival) : current.isNewArrival,
    };
    products[index] = updated;
    this.saveProducts(products);
    return updated;
  }

  deleteProduct(id: string): boolean {
    const products = this.getProducts();
    const filtered = products.filter((p) => String(p.id) !== String(id));
    this.saveProducts(filtered);
    return filtered.length !== products.length;
  }

  // CATEGORIES
  getCategories(): Category[] {
    const stored = this.getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);
    if (stored.length > 0) return stored;
    this.setItem(STORAGE_KEYS.CATEGORIES, CATEGORIES);
    return CATEGORIES;
  }

  saveCategories(cats: Category[]) {
    this.setItem(STORAGE_KEYS.CATEGORIES, cats);
  }

  addCategory(data: any): Category {
    const cats = this.getCategories();
    const slug = data.slug || data.name.toLowerCase().replace(/\s+/g, '-');
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: data.name,
      slug,
      iconName: data.iconName || 'ShoppingBag',
      productCount: 0,
      colorBg: data.colorBg || 'bg-indigo-50 text-indigo-600',
      iconColor: data.iconColor || '#4F46E5',
      image: data.image,
      description: data.description,
    };
    cats.push(newCat);
    this.saveCategories(cats);
    return newCat;
  }

  updateCategory(id: string, data: any): Category | null {
    const cats = this.getCategories();
    const idx = cats.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    cats[idx] = { ...cats[idx], ...data };
    this.saveCategories(cats);
    return cats[idx];
  }

  deleteCategory(id: string): boolean {
    const cats = this.getCategories();
    const filtered = cats.filter((c) => c.id !== id);
    this.saveCategories(filtered);
    return filtered.length !== cats.length;
  }

  // ORDERS
  getOrders(): Order[] {
    const stored = this.getItem<Order[]>(STORAGE_KEYS.ORDERS, []);
    if (stored.length > 0) return stored;
    this.setItem(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    return INITIAL_ORDERS;
  }

  saveOrders(orders: Order[]) {
    this.setItem(STORAGE_KEYS.ORDERS, orders);
  }

  createOrder(orderData: any, userEmail: string = 'sajidor.rahman@gmail.com'): Order {
    const orders = this.getOrders();
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `LX-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      items: orderData.items || [],
      subtotal: orderData.subtotal || 0,
      tax: orderData.tax || 0,
      shipping: orderData.shipping || 0,
      discount: orderData.discount || 0,
      total: orderData.total || 0,
      status: 'Confirmed',
      shippingAddress: orderData.shippingAddress || INITIAL_ADDRESSES[0],
      paymentMethod: orderData.paymentMethod || {
        type: 'card',
        title: 'Credit Card',
        details: userEmail,
      },
      estimatedDelivery: '3-5 Business Days',
      trackingTimeline: [
        { status: 'Confirmed', date: 'Just now', completed: true, description: 'Order confirmed and verified' },
        { status: 'Processing', date: 'Upcoming', completed: false, description: 'Preparing items for packing' },
      ],
    };
    orders.unshift(newOrder);
    this.saveOrders(orders);
    return newOrder;
  }

  // COUPONS
  getCoupons() {
    return this.getItem(STORAGE_KEYS.COUPONS, DEFAULT_COUPONS);
  }

  saveCoupons(coupons: any[]) {
    this.setItem(STORAGE_KEYS.COUPONS, coupons);
  }

  // BANNERS
  getBanners() {
    return this.getItem(STORAGE_KEYS.BANNERS, DEFAULT_BANNERS);
  }

  saveBanners(banners: any[]) {
    this.setItem(STORAGE_KEYS.BANNERS, banners);
  }

  // ADDRESSES
  getAddresses(): Address[] {
    return this.getItem(STORAGE_KEYS.ADDRESSES, INITIAL_ADDRESSES);
  }

  saveAddresses(addresses: Address[]) {
    this.setItem(STORAGE_KEYS.ADDRESSES, addresses);
  }
}

export const localDb = new LocalDbService();
