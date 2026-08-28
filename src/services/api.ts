// Unified API Service Layer for LuxeMart

const getAuthToken = (): string | null => {
  return localStorage.getItem('luxemart_auth_token');
};

const authHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // 1. AUTH
  async login(email: string, password: string) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  async adminLogin(email: string, password: string) {
    const res = await fetch('/api/auth/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  async register(data: { name: string; email: string; password: string; phone?: string }) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getCurrentUser() {
    const res = await fetch('/api/auth/me', {
      headers: authHeaders(),
    });
    return res.json();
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
    const res = await fetch(`/api/products?${query.toString()}`);
    return res.json();
  },

  async getFeaturedProducts() {
    const res = await fetch('/api/products/featured');
    return res.json();
  },

  async getBestsellers() {
    const res = await fetch('/api/products/bestsellers');
    return res.json();
  },

  async getNewArrivals() {
    const res = await fetch('/api/products/new-arrivals');
    return res.json();
  },

  async getProductBySlug(slug: string) {
    const res = await fetch(`/api/products/slug/${encodeURIComponent(slug)}`);
    return res.json();
  },

  async getProductById(id: string) {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
    return res.json();
  },

  async getRelatedProducts(id: string) {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}/related`);
    return res.json();
  },

  async getProductReviews(id: string) {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}/reviews`);
    return res.json();
  },

  async submitReview(productId: string, data: { rating: number; title?: string; comment: string }) {
    const res = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async submitProductReview(productId: string, data: { rating: number; title?: string; comment: string }) {
    return this.submitReview(productId, data);
  },

  // 3. CATEGORIES & BANNERS
  async getCategories() {
    const res = await fetch('/api/categories');
    return res.json();
  },

  async getCategoryBySlug(slug: string) {
    const res = await fetch(`/api/categories/${encodeURIComponent(slug)}`);
    return res.json();
  },

  async getBanners() {
    const res = await fetch('/api/banners');
    return res.json();
  },

  async validateCoupon(code: string, orderAmount: number) {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, orderAmount }),
    });
    return res.json();
  },

  // 4. ORDERS & CUSTOMER ACCOUNT
  async placeOrder(orderData: any) {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(orderData),
    });
    return res.json();
  },

  async getMyOrders() {
    const res = await fetch('/api/orders/my-orders', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async getOrderById(id: string) {
    const res = await fetch(`/api/orders/my-orders/${encodeURIComponent(id)}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // 5. USER PROFILE & ADDRESSES
  async getProfile() {
    const res = await fetch('/api/user/profile', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async updateProfile(data: any) {
    const res = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getAddresses() {
    const res = await fetch('/api/user/addresses', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async addAddress(address: any) {
    const res = await fetch('/api/user/addresses', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(address),
    });
    return res.json();
  },

  async updateAddress(id: string, address: any) {
    const res = await fetch(`/api/user/addresses/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(address),
    });
    return res.json();
  },

  async deleteAddress(id: string) {
    const res = await fetch(`/api/user/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async getWishlist() {
    const res = await fetch('/api/user/wishlist', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async toggleWishlist(productId: string) {
    const res = await fetch('/api/user/wishlist/toggle', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ productId }),
    });
    return res.json();
  },

  // 6. ADMIN ENDPOINTS (Strictly Admin only)
  async getAdminStats() {
    const res = await fetch('/api/admin/dashboard/stats', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAdminProducts() {
    const res = await fetch('/api/admin/products', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async createAdminProduct(productData: any) {
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(productData),
    });
    return res.json();
  },

  async updateAdminProduct(id: string, productData: any) {
    const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(productData),
    });
    return res.json();
  },

  async deleteAdminProduct(id: string) {
    const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async toggleAdminProductStatus(id: string) {
    const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}/toggle-status`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAdminOrders() {
    const res = await fetch('/api/admin/orders', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async updateAdminOrderStatus(id: string, status: string, note?: string, trackingNumber?: string) {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status, note, trackingNumber }),
    });
    return res.json();
  },

  async getAdminCategories() {
    const res = await fetch('/api/admin/categories', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async createAdminCategory(data: any) {
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateAdminCategory(id: string, data: any) {
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteAdminCategory(id: string) {
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAdminCustomers() {
    const res = await fetch('/api/admin/customers', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async toggleAdminCustomerStatus(id: string) {
    const res = await fetch(`/api/admin/customers/${encodeURIComponent(id)}/toggle-status`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAdminCoupons() {
    const res = await fetch('/api/admin/coupons', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async createAdminCoupon(data: any) {
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteAdminCoupon(id: string) {
    const res = await fetch(`/api/admin/coupons/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAdminBanners() {
    const res = await fetch('/api/admin/banners', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async createAdminBanner(data: any) {
    const res = await fetch('/api/admin/banners', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteAdminBanner(id: string) {
    const res = await fetch(`/api/admin/banners/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAdminInventory() {
    const res = await fetch('/api/admin/inventory', {
      headers: authHeaders(),
    });
    return res.json();
  },

  async updateAdminInventoryStock(id: string, stock: number) {
    const res = await fetch(`/api/admin/inventory/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ stock }),
    });
    return res.json();
  },

  async reseedDatabase() {
    const res = await fetch('/api/seed', {
      method: 'POST',
      headers: authHeaders(),
    });
    return res.json();
  },
};
