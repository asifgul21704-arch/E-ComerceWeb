export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  statusText?: string;
  bio?: string;
  memberSince?: string;
  isActive?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug?: string;
  description: string;
  shortDescription?: string;
  category: string;
  categorySlug?: string;
  subcategory?: string;
  brand: string;
  price: number;
  discountPrice?: number;
  salePrice?: number;
  discount?: number; // e.g. 50 for 50%
  rating: number;
  reviewsCount: number;
  images: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  sku?: string;
  stock: number;
  soldQuantity?: number;
  featured?: boolean;
  isFeatured?: boolean;
  newArrival?: boolean;
  isNewArrival?: boolean;
  isBestseller?: boolean;
  isTrending?: boolean;
  isActive?: boolean;
  tags?: string[];
  specifications?: Record<string, string>;
  shippingInfo?: string;
  returnPolicy?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName?: string;
  productCount?: number;
  itemCount?: number;
  colorBg?: string; // tinted soft background
  iconColor?: string;
  image?: string;
  description?: string;
  subcategories?: string[];
  isActive?: boolean;
}

export interface CartItem {
  id: string; // unique cart item id (e.g. productId_size_color)
  product: Product;
  selectedSize: string;
  selectedColor: { name: string; hex: string };
  quantity: number;
  selected: boolean;
}

export interface WishlistItem {
  product: Product;
  addedAt: string;
}

export interface Address {
  id: string;
  title?: string;
  fullName?: string;
  name?: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  street?: string;
  addressLine?: string;
  postalCode?: string;
  zipCode?: string;
  isDefault: boolean;
  type?: 'Home' | 'Office' | 'Other';
}

export interface PaymentCard {
  id: string;
  cardHolder: string;
  cardNumber: string; // masked e.g. **** **** **** 3456
  cardNumberFull?: string;
  expiryDate: string; // MM/YY
  cvv?: string;
  cardType: 'mastercard' | 'visa' | 'amex';
  isDefault: boolean;
}

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Confirmed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface TrackingStep {
  status: string;
  date: string;
  completed?: boolean;
  description?: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date?: string;
  userId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  items: CartItem[] | any[];
  subtotal: number;
  discount?: number;
  discountAmount?: number;
  couponCode?: string;
  shipping?: number;
  shippingFee?: number;
  tax?: number;
  total: number;
  status?: OrderStatus;
  orderStatus?: OrderStatus;
  paymentStatus?: 'pending' | 'paid' | 'failed';
  trackingNumber?: string;
  shippingAddress: Address | any;
  paymentMethod: any;
  shippingMethod?: {
    type: 'standard' | 'express';
    title: string;
    price: number;
    estimatedDays: string;
  };
  estimatedDelivery?: string;
  trackingTimeline?: TrackingStep[];
  timeline?: TrackingStep[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UserReview {
  id: string;
  productId?: string;
  userId?: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title?: string;
  date?: string;
  createdAt?: string;
  comment: string;
  verifiedPurchase?: boolean;
  status?: 'approved' | 'pending' | 'hidden';
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  startDate?: string;
  expiryDate?: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  createdAt?: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  desktopImage: string;
  mobileImage?: string;
  buttonText: string;
  targetUrl: string;
  badge?: string;
  priority: number;
  isActive: boolean;
  createdAt?: string;
}

export interface FilterState {
  category: string;
  subcategory?: string;
  minPrice: number;
  maxPrice: number;
  brands: string[];
  sizes: string[];
  colors: string[];
  minRating: number;
  inStockOnly: boolean;
  sortBy: 'featured' | 'newest' | 'price-low' | 'price-high' | 'rating' | 'popular' | 'discount';
  searchQuery: string;
}
