import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';

// Customer Layout Components
import { Navbar } from './components/layout/Navbar';
import { SidebarDrawer } from './components/layout/SidebarDrawer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Footer } from './components/layout/Footer';
import { Toast } from './components/common/Toast';
import { QuickViewModal } from './components/products/QuickViewModal';

// Route Guards
import { CustomerProtectedRoute } from './components/auth/CustomerProtectedRoute';
import { AdminProtectedRoute } from './components/auth/AdminProtectedRoute';

// Admin Layout & Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage';
import { AdminBannersPage } from './pages/admin/AdminBannersPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

// Customer Public & Protected Pages
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { OrdersPage } from './pages/OrdersPage';
import { WishlistPage } from './pages/WishlistPage';
import { ProfilePage } from './pages/ProfilePage';
import { AddressesPage } from './pages/AddressesPage';
import { PaymentMethodsPage } from './pages/PaymentMethodsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';

// Scroll to top on navigation
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Customer Main Shell Layout
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans antialiased selection:bg-[#272561] selection:text-white">
      {/* Top Navigation */}
      <Navbar />

      {/* Global Sidebar Drawer for mobile and desktop quick navigation */}
      <SidebarDrawer />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {children}
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Floating Bottom Bar */}
      <MobileBottomNav />

      {/* Quick View Product Modal */}
      <QuickViewModal />

      {/* Global Notification Toast */}
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* ================= ADMIN AUTH & DASHBOARD ROUTES ================= */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminLayout />
              </AdminProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="banners" element={<AdminBannersPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* ================= CUSTOMER PUBLIC & PROTECTED ROUTES ================= */}
          <Route
            path="/*"
            element={
              <MainLayout>
                <Routes>
                  {/* Public Storefront Routes (No Login Required) */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/category/:slug" element={<CategoryPage />} />
                  <Route path="/product/:id" element={<ProductDetailsPage />} />
                  <Route path="/search" element={<SearchResultsPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />

                  {/* Protected Customer Routes (Authentication Required) */}
                  <Route
                    path="/checkout"
                    element={
                      <CustomerProtectedRoute>
                        <CheckoutPage />
                      </CustomerProtectedRoute>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <CustomerProtectedRoute>
                        <OrdersPage />
                      </CustomerProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <CustomerProtectedRoute>
                        <ProfilePage />
                      </CustomerProtectedRoute>
                    }
                  />
                  <Route
                    path="/account/profile"
                    element={
                      <CustomerProtectedRoute>
                        <ProfilePage />
                      </CustomerProtectedRoute>
                    }
                  />
                  <Route
                    path="/addresses"
                    element={
                      <CustomerProtectedRoute>
                        <AddressesPage />
                      </CustomerProtectedRoute>
                    }
                  />
                  <Route
                    path="/payments"
                    element={
                      <CustomerProtectedRoute>
                        <PaymentMethodsPage />
                      </CustomerProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <CustomerProtectedRoute>
                        <SettingsPage />
                      </CustomerProtectedRoute>
                    }
                  />

                  {/* 404 Catch-All */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </MainLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
