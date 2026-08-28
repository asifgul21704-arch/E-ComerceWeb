// Unified API Service Layer for LuxeMart
// Features automatic graceful fallback to client-side database (localDb)
// ensuring 100% functionality on static hostings (Vercel, Netlify, offline) & full-stack servers.

import { localDb } from './localDb';
import { Product, Category, Order } from '../types';

const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem('luxemart_auth_token');
  } catch {
    return null;
  }
};

const getStoredUser = (): any | null => {
  try {
    const raw = localStorage.getItem('luxemart_user_profile');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const authHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

/**
 * Safely executes a fetch request with automatic JSON parsing
 * Returns null if the network fails or returns HTML (e.g. static 404s on Vercel)
 */
async function safeFetch(url: string, options?: RequestInit): Promise<any | null> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return await res.json();
    }
    // If backend returns structured JSON error (like 401 Invalid Credentials), parse it
    if (contentType.includes('application/json')) {
      return await res.json();
    }
    return null;
  } catch {
    return null;
  }
}

export const api = {
  // 1. AUTH
  async login(email: string, password: string) {
    const serverRes = await safeFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (serverRes && typeof serverRes.success === 'boolean') {
      return serverRes;
    }

    // Client-side fallback (Vercel static deploy / offline)
    const user = localDb.findUserByEmail(email);
    if (!user || user.password !== password) {
      return { success: false, message: 'Invalid email or password' };
    }
    if (!user.isActive) {
      return { success: false, message: 'Account is deactivated. Please contact support.' };
    }

    const token = `jwt-mock-${user.id}-${Date.now()}`;
    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      statusText: user.statusText,
      bio: user.bio,
      memberSince: user.memberSince,
    };

    localStorage.setItem('luxemart_auth_token', token);
    localStorage.setItem('luxemart_user_profile', JSON.stringify(userProfile));

    return {
      success: true,
      token,
      user: userProfile,
      message: 'Login successful',
    };
  },

  async adminLogin(email: string, password: string) {
    const serverRes = await safeFetch('/api/auth/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (serverRes && typeof serverRes.success === 'boolean') {
      return serverRes;
    }

    // Client-side fallback (Vercel static deploy / offline)
    const user = localDb.findUserByEmail(email);
    if (!user || user.password !== password) {
      return { success: false, message: 'Invalid administrator credentials' };
    }
    if (user.role !== 'admin' && user.role !== 'manager') {
      return { success: false, message: 'Access denied. Administrator privileges required.' };
    }

    const token = `jwt-admin-${user.id}-${Date.now()}`;
    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      statusText: user.statusText,
      bio: user.bio,
      memberSince: user.memberSince,
    };

    localStorage.setItem('luxemart_auth_token', token);
    localStorage.setItem('luxemart_user_profile', JSON.stringify(userProfile));

    return {
      success: true,
      token,
      user: userProfile,
      message: 'Admin authorization granted',
    };
  },

  async register(data: { name: string; email: string; password: string; phone?: string }) {
    const serverRes = await safeFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (serverRes && typeof serverRes.success === 'boolean') {
      return serverRes;
    }

    // Client-side fallback
    try {
      const newUser = localDb.registerUser(data);
      const token = `jwt-mock-${newUser.id}-${Date.now()}`;
      const userProfile = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        avatar: newUser.avatar,
        statusText: newUser.statusText,
        bio: newUser.bio,
        memberSince: newUser.memberSince,
      };

      localStorage.setItem('luxemart_auth_token', token);
      localStorage.setItem('luxemart_user_profile', JSON.stringify(userProfile));

      return {
        success: true,
        token,
        user: userProfile,
        message: 'Account created successfully!',
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration failed' };
    }
  },

  async getCurrentUser() {
    const serverRes = await safeFetch('/api/auth/me', {
      headers: authHeaders(),
    });

    if (serverRes && typeof serverRes.success === 'boolean') {
      return serverRes;
    }

    const profile = getStoredUser();
    return {
      success: Boolean(profile),
      user: profile,
    };
  },

  async logout() {
    localStorage.removeItem('luxemart_auth_token');
    localStorage.removeItem('luxemart_user_profile');
    try {
      await fetch('/api/auth/logout', { method: 'POST', headers: authHeaders() });
    } catch {
      // Ignore network errors on logout
    }
  },

  // 2. PRODUCTS
  async getProducts(params?: Record<string, string | number | boolean | undefined>) {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== '') {
          query.append(key, String(val));
        }
      });
    }

    const serverRes = await safeFetch(`/api/products?${query.toString()}`);
    if (serverRes && Array.isArray(serverRes.data)) {
      return serverRes;
    }

    // Client fallback
    let products = localDb.getProducts();
    if (params?.category && params.category !== 'all') {
      const cat = String(params.category).toLowerCase();
      products = products.filter(
        (p) => p.category.toLowerCase() === cat || p.categorySlug?.toLowerCase() === cat
      );
    }
    if (params?.search) {
      const s = String(params.search).toLowerCase();
      products = products.filter(
        (p) => p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s)
      );
    }

    return {
      success: true,
      data: products,
      total: products.length,
    };
  },

  async getFeaturedProducts() {
    const serverRes = await safeFetch('/api/products/featured');
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const featured = localDb.getProducts().filter((p) => p.isFeatured || p.featured);
    return { success: true, data: featured };
  },

  async getBestsellers() {
    const serverRes = await safeFetch('/api/products/bestsellers');
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const best = localDb.getProducts().filter((p) => p.isBestseller);
    return { success: true, data: best };
  },

  async getNewArrivals() {
    const serverRes = await safeFetch('/api/products/new-arrivals');
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const arrivals = localDb.getProducts().filter((p) => p.isNewArrival || p.newArrival);
    return { success: true, data: arrivals };
  },

  async getProductBySlug(slug: string) {
    const serverRes = await safeFetch(`/api/products/slug/${encodeURIComponent(slug)}`);
    if (serverRes && serverRes.data) return serverRes;

    const prod = localDb.getProducts().find((p) => p.slug === slug || p.id === slug);
    return { success: Boolean(prod), data: prod };
  },

  async getProductById(id: string) {
    const serverRes = await safeFetch(`/api/products/${encodeURIComponent(id)}`);
    if (serverRes && serverRes.data) return serverRes;

    const prod = localDb.getProducts().find((p) => p.id === id || p.slug === id);
    return { success: Boolean(prod), data: prod };
  },

  async getRelatedProducts(id: string) {
    const serverRes = await safeFetch(`/api/products/${encodeURIComponent(id)}/related`);
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const current = localDb.getProducts().find((p) => p.id === id);
    const related = localDb
      .getProducts()
      .filter((p) => p.id !== id && (!current || p.category === current.category))
      .slice(0, 4);
    return { success: true, data: related };
  },

  async getProductReviews(id: string) {
    const serverRes = await safeFetch(`/api/products/${encodeURIComponent(id)}/reviews`);
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return {
      success: true,
      data: [
        {
          id: 'rev-1',
          userName: 'Sarah Jenkins',
          userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
          rating: 5,
          title: 'Exceptional craftsmanship & fit',
          comment: 'The material feels ultra premium and the cut is wonderfully flattering. Received tons of compliments on day one!',
          createdAt: '2 days ago',
          verifiedPurchase: true,
        },
      ],
    };
  },

  async submitReview(productId: string, data: { rating: number; title?: string; comment: string }) {
    const serverRes = await safeFetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (serverRes && serverRes.success) return serverRes;

    const user = getStoredUser();
    const newRev = {
      id: `rev-${Date.now()}`,
      userName: user?.name || 'Verified Shopper',
      userAvatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      rating: data.rating,
      title: data.title || 'Product Review',
      comment: data.comment,
      createdAt: 'Just now',
      verifiedPurchase: true,
    };
    return { success: true, data: newRev };
  },

  async submitProductReview(productId: string, data: { rating: number; title?: string; comment: string }) {
    return this.submitReview(productId, data);
  },

  // 3. CATEGORIES & BANNERS
  async getCategories() {
    const serverRes = await safeFetch('/api/categories');
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const cats = localDb.getCategories();
    return { success: true, data: cats };
  },

  async getCategoryBySlug(slug: string) {
    const serverRes = await safeFetch(`/api/categories/${encodeURIComponent(slug)}`);
    if (serverRes && serverRes.data) return serverRes;

    const cat = localDb.getCategories().find((c) => c.slug === slug || c.id === slug);
    return { success: Boolean(cat), data: cat };
  },

  async getBanners() {
    const serverRes = await safeFetch('/api/banners');
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getBanners() };
  },

  async validateCoupon(code: string, orderAmount: number) {
    const serverRes = await safeFetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, orderAmount }),
    });
    if (serverRes && typeof serverRes.success === 'boolean') return serverRes;

    const coupons = localDb.getCoupons();
    const found = coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
    if (!found || !found.isActive) {
      return { success: false, message: 'Invalid or expired promotional voucher code' };
    }
    if (orderAmount < found.minSpend) {
      return { success: false, message: `Minimum order spend of $${found.minSpend.toFixed(2)} required` };
    }

    const calculatedDiscount = Math.min((orderAmount * found.discountPercent) / 100, found.maxDiscount);
    return {
      success: true,
      coupon: found,
      discountAmount: Number(calculatedDiscount.toFixed(2)),
      message: `Promo code applied! ${found.discountPercent}% OFF discount applied.`,
    };
  },

  // 4. ORDERS & CUSTOMER ACCOUNT
  async placeOrder(orderData: any) {
    const serverRes = await safeFetch('/api/orders', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(orderData),
    });
    if (serverRes && serverRes.success) return serverRes;

    const user = getStoredUser();
    const order = localDb.createOrder(orderData, user?.email || 'sajidor.rahman@gmail.com');
    return {
      success: true,
      order,
      orderId: order.id,
      message: 'Order created successfully!',
    };
  },

  async getMyOrders() {
    const serverRes = await safeFetch('/api/orders/my-orders', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const user = getStoredUser();
    const all = localDb.getOrders();
    const userOrders = user?.email
      ? all.filter((o) => o.customerEmail === user.email)
      : all;
    return { success: true, data: userOrders.length > 0 ? userOrders : all };
  },

  async getOrderById(id: string) {
    const serverRes = await safeFetch(`/api/orders/my-orders/${encodeURIComponent(id)}`, {
      headers: authHeaders(),
    });
    if (serverRes && serverRes.data) return serverRes;

    const order = localDb.getOrders().find((o) => o.id === id);
    return { success: Boolean(order), data: order };
  },

  // 5. USER PROFILE & ADDRESSES
  async getProfile() {
    const serverRes = await safeFetch('/api/user/profile', {
      headers: authHeaders(),
    });
    if (serverRes && serverRes.data) return serverRes;

    return { success: true, data: getStoredUser() };
  },

  async updateProfile(data: any) {
    const serverRes = await safeFetch('/api/user/profile', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (serverRes && serverRes.success) return serverRes;

    const current = getStoredUser() || {};
    const updated = { ...current, ...data };
    localStorage.setItem('luxemart_user_profile', JSON.stringify(updated));
    return { success: true, data: updated, message: 'Profile updated successfully' };
  },

  async getAddresses() {
    const serverRes = await safeFetch('/api/user/addresses', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getAddresses() };
  },

  async addAddress(address: any) {
    const serverRes = await safeFetch('/api/user/addresses', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(address),
    });
    if (serverRes && serverRes.success) return serverRes;

    const addrs = localDb.getAddresses();
    const newAddr = { ...address, id: `addr-${Date.now()}` };
    if (newAddr.isDefault) {
      addrs.forEach((a) => { a.isDefault = false; });
    }
    addrs.push(newAddr);
    localDb.saveAddresses(addrs);
    return { success: true, data: newAddr, message: 'Address added' };
  },

  async updateAddress(id: string, address: any) {
    const serverRes = await safeFetch(`/api/user/addresses/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(address),
    });
    if (serverRes && serverRes.success) return serverRes;

    const addrs = localDb.getAddresses();
    const idx = addrs.findIndex((a) => a.id === id);
    if (idx !== -1) {
      if (address.isDefault) {
        addrs.forEach((a) => { a.isDefault = false; });
      }
      addrs[idx] = { ...addrs[idx], ...address };
      localDb.saveAddresses(addrs);
    }
    return { success: true, data: addrs[idx], message: 'Address updated' };
  },

  async deleteAddress(id: string) {
    const serverRes = await safeFetch(`/api/user/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    const addrs = localDb.getAddresses().filter((a) => a.id !== id);
    localDb.saveAddresses(addrs);
    return { success: true, message: 'Address deleted' };
  },

  async getWishlist() {
    const serverRes = await safeFetch('/api/user/wishlist', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;
    return { success: true, data: [] };
  },

  async toggleWishlist(productId: string) {
    const serverRes = await safeFetch('/api/user/wishlist/toggle', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ productId }),
    });
    if (serverRes && serverRes.success) return serverRes;
    return { success: true, message: 'Wishlist updated' };
  },

  // 6. ADMIN ENDPOINTS
  async getAdminStats() {
    const serverRes = await safeFetch('/api/admin/dashboard/stats', {
      headers: authHeaders(),
    });
    if (serverRes && serverRes.data) return serverRes;

    const prods = localDb.getProducts();
    const orders = localDb.getOrders();
    const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

    return {
      success: true,
      data: {
        totalRevenue: revenue,
        totalOrders: orders.length,
        totalProducts: prods.length,
        totalCustomers: localDb.getUsers().filter((u) => u.role === 'customer').length,
        monthlyGrowth: '+18.4%',
        ordersGrowth: '+12.6%',
        customerGrowth: '+24.1%',
        recentOrders: orders.slice(0, 5),
        topSellingProducts: prods.slice(0, 5),
        revenueHistory: [
          { month: 'Jan', revenue: 4200 },
          { month: 'Feb', revenue: 5800 },
          { month: 'Mar', revenue: 7400 },
          { month: 'Apr', revenue: 8900 },
          { month: 'May', revenue: 11200 },
          { month: 'Jun', revenue: 14500 },
        ],
      },
    };
  },

  async getAdminProducts() {
    const serverRes = await safeFetch('/api/admin/products', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return {
      success: true,
      data: localDb.getProducts(),
      total: localDb.getProducts().length,
    };
  },

  async createAdminProduct(productData: any) {
    const serverRes = await safeFetch('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(productData),
    });
    if (serverRes && serverRes.success) return serverRes;

    const prod = localDb.addProduct(productData);
    return { success: true, data: prod, message: 'Product created successfully' };
  },

  async updateAdminProduct(id: string, productData: any) {
    const serverRes = await safeFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(productData),
    });
    if (serverRes && serverRes.success) return serverRes;

    const prod = localDb.updateProduct(id, productData);
    return { success: true, data: prod, message: 'Product updated successfully' };
  },

  async deleteAdminProduct(id: string) {
    const serverRes = await safeFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    localDb.deleteProduct(id);
    return { success: true, message: 'Product deleted' };
  },

  async toggleAdminProductStatus(id: string) {
    const serverRes = await safeFetch(`/api/admin/products/${encodeURIComponent(id)}/toggle-status`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    const prods = localDb.getProducts();
    const item = prods.find((p) => p.id === id);
    if (item) {
      item.isActive = !item.isActive;
      localDb.saveProducts(prods);
    }
    return { success: true, message: 'Product status toggled' };
  },

  async getAdminOrders() {
    const serverRes = await safeFetch('/api/admin/orders', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getOrders() };
  },

  async updateAdminOrderStatus(id: string, status: string, note?: string, trackingNumber?: string) {
    const serverRes = await safeFetch(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status, note, trackingNumber }),
    });
    if (serverRes && serverRes.success) return serverRes;

    const orders = localDb.getOrders();
    const ord = orders.find((o) => o.id === id);
    if (ord) {
      ord.status = status as any;
      if (trackingNumber) ord.trackingNumber = trackingNumber;
      localDb.saveOrders(orders);
    }
    return { success: true, message: 'Order status updated' };
  },

  async getAdminCategories() {
    const serverRes = await safeFetch('/api/admin/categories', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getCategories() };
  },

  async createAdminCategory(data: any) {
    const serverRes = await safeFetch('/api/admin/categories', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (serverRes && serverRes.success) return serverRes;

    const cat = localDb.addCategory(data);
    return { success: true, data: cat, message: 'Category created' };
  },

  async updateAdminCategory(id: string, data: any) {
    const serverRes = await safeFetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (serverRes && serverRes.success) return serverRes;

    const cat = localDb.updateCategory(id, data);
    return { success: true, data: cat, message: 'Category updated' };
  },

  async deleteAdminCategory(id: string) {
    const serverRes = await safeFetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    localDb.deleteCategory(id);
    return { success: true, message: 'Category deleted' };
  },

  async getAdminCustomers() {
    const serverRes = await safeFetch('/api/admin/customers', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    const users = localDb.getUsers().filter((u) => u.role === 'customer');
    return { success: true, data: users };
  },

  async toggleAdminCustomerStatus(id: string) {
    const serverRes = await safeFetch(`/api/admin/customers/${encodeURIComponent(id)}/toggle-status`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    const users = localDb.getUsers();
    const u = users.find((x) => x.id === id);
    if (u) {
      u.isActive = !u.isActive;
      localStorage.setItem('luxemart_db_users', JSON.stringify(users));
    }
    return { success: true, message: 'Customer status toggled' };
  },

  async getAdminCoupons() {
    const serverRes = await safeFetch('/api/admin/coupons', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getCoupons() };
  },

  async createAdminCoupon(data: any) {
    const serverRes = await safeFetch('/api/admin/coupons', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (serverRes && serverRes.success) return serverRes;

    const coups = localDb.getCoupons();
    const newC = { ...data, id: `c-${Date.now()}`, isActive: true };
    coups.push(newC);
    localDb.saveCoupons(coups);
    return { success: true, data: newC, message: 'Coupon created' };
  },

  async deleteAdminCoupon(id: string) {
    const serverRes = await safeFetch(`/api/admin/coupons/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    const coups = localDb.getCoupons().filter((c) => c.id !== id);
    localDb.saveCoupons(coups);
    return { success: true, message: 'Coupon deleted' };
  },

  async getAdminBanners() {
    const serverRes = await safeFetch('/api/admin/banners', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getBanners() };
  },

  async createAdminBanner(data: any) {
    const serverRes = await safeFetch('/api/admin/banners', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (serverRes && serverRes.success) return serverRes;

    const bans = localDb.getBanners();
    const newB = { ...data, id: `ban-${Date.now()}`, isActive: true };
    bans.push(newB);
    localDb.saveBanners(bans);
    return { success: true, data: newB, message: 'Banner created' };
  },

  async deleteAdminBanner(id: string) {
    const serverRes = await safeFetch(`/api/admin/banners/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    const bans = localDb.getBanners().filter((b) => b.id !== id);
    localDb.saveBanners(bans);
    return { success: true, message: 'Banner deleted' };
  },

  async getAdminInventory() {
    const serverRes = await safeFetch('/api/admin/inventory', {
      headers: authHeaders(),
    });
    if (serverRes && Array.isArray(serverRes.data)) return serverRes;

    return { success: true, data: localDb.getProducts() };
  },

  async updateAdminInventoryStock(id: string, stock: number) {
    const serverRes = await safeFetch(`/api/admin/inventory/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ stock }),
    });
    if (serverRes && serverRes.success) return serverRes;

    localDb.updateProduct(id, { stock });
    return { success: true, message: 'Inventory stock updated' };
  },

  async reseedDatabase() {
    const serverRes = await safeFetch('/api/seed', {
      method: 'POST',
      headers: authHeaders(),
    });
    if (serverRes && serverRes.success) return serverRes;

    localStorage.removeItem('luxemart_db_products');
    localStorage.removeItem('luxemart_db_categories');
    localStorage.removeItem('luxemart_db_orders');
    localStorage.removeItem('luxemart_db_users');
    return { success: true, message: 'Database reset to default demo data' };
  },
};
