import { Category, Product, Address, PaymentCard, Order, UserReview } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'cat-all',
    name: 'All',
    slug: 'all',
    iconName: 'LayoutGrid',
    productCount: 48,
    colorBg: 'bg-indigo-50 text-indigo-600',
    iconColor: '#4F46E5',
  },
  {
    id: 'cat-clothing',
    name: 'Clothing',
    slug: 'clothing',
    iconName: 'Shirt',
    productCount: 24,
    colorBg: 'bg-rose-50 text-rose-500',
    iconColor: '#F43F5E',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-tshirts',
    name: 'T-Shirts',
    slug: 't-shirts',
    iconName: 'Sparkles',
    productCount: 16,
    colorBg: 'bg-amber-50 text-amber-500',
    iconColor: '#F59E0B',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-shoes',
    name: 'Shoes',
    slug: 'shoes',
    iconName: 'Footprints',
    productCount: 18,
    colorBg: 'bg-emerald-50 text-emerald-600',
    iconColor: '#10B981',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-sports',
    name: 'Sports',
    slug: 'sports',
    iconName: 'Activity',
    productCount: 14,
    colorBg: 'bg-cyan-50 text-cyan-600',
    iconColor: '#06B6D4',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-bags',
    name: 'Bags',
    slug: 'bags',
    iconName: 'ShoppingBag',
    productCount: 12,
    colorBg: 'bg-purple-50 text-purple-600',
    iconColor: '#9333EA',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-watches',
    name: 'Watches',
    slug: 'watches',
    iconName: 'Watch',
    productCount: 9,
    colorBg: 'bg-blue-50 text-blue-600',
    iconColor: '#2563EB',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-accessories',
    name: 'Accessories',
    slug: 'accessories',
    iconName: 'Glasses',
    productCount: 20,
    colorBg: 'bg-pink-50 text-pink-500',
    iconColor: '#EC4899',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-jackets',
    name: 'Jackets',
    slug: 'jackets',
    iconName: 'Layers',
    productCount: 15,
    colorBg: 'bg-orange-50 text-orange-600',
    iconColor: '#EA580C',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Autumn Sherpa Coat',
    description: 'Stylish sherpa fleece coat with plush warmth, structured collar, and pleasant soft touch texture from natural blend fibers. Features ergonomic snap buttons and cozy fleece lining.',
    category: 'Clothing',
    categorySlug: 'clothing',
    brand: 'Aura Luxe',
    price: 258.00,
    discountPrice: 129.00,
    discount: 50,
    rating: 4.8,
    reviewsCount: 142,
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Camel Tan', hex: '#C19A6B' },
      { name: 'Midnight Indigo', hex: '#272561' },
      { name: 'Oatmeal Beige', hex: '#E6DCB8' }
    ],
    stock: 28,
    featured: true,
    newArrival: true,
    isTrending: true,
    specifications: {
      'Material': '80% Polyester Sherpa, 20% Organic Wool',
      'Lining': 'Smooth 100% Breathable Viscose',
      'Closure': 'Heavy Duty Concealed Snaps',
      'Care': 'Dry clean only or cold gentle cycle',
      'Fit': 'Modern Relaxed Silhouette'
    },
    shippingInfo: 'Free express delivery within 2-4 business days on orders over $50.',
    returnPolicy: '30-day hassle-free returns and exchanges.'
  },
  {
    id: 'prod-2',
    name: 'Italian Tailored Wool Blazer',
    description: 'Impeccably tailored slim-fit double-breasted suit blazer in premium Italian wool blend. Perfect for formal galas or smart casual evening attire.',
    category: 'Clothing',
    categorySlug: 'clothing',
    brand: 'Milano Sartorial',
    price: 360.00,
    discountPrice: 180.00,
    discount: 50,
    rating: 4.9,
    reviewsCount: 88,
    images: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Royal Sky Blue', hex: '#60A5FA' },
      { name: 'Navy Blue', hex: '#1E3A8A' },
      { name: 'Charcoal Black', hex: '#1F2937' }
    ],
    stock: 14,
    featured: true,
    newArrival: true,
    isTrending: true,
    specifications: {
      'Fabric': '100% Superfine Italian Wool',
      'Lapel': 'Peak Lapel with Pick Stitching',
      'Pockets': 'Dual Flap with Ticket Pocket',
      'Origin': 'Handcrafted in Milan'
    }
  },
  {
    id: 'prod-3',
    name: 'Lacoste Sport Man T-Shirt',
    description: 'Ultra-soft breathable pima cotton training graphic tee. Features ergonomic side vents and moisture-wicking weave for peak everyday performance.',
    category: 'T-Shirts',
    categorySlug: 't-shirts',
    brand: 'Lacoste Sport',
    price: 280.00,
    discountPrice: 280.00,
    rating: 4.8,
    reviewsCount: 215,
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Heather Gray', hex: '#9CA3AF' },
      { name: 'Navy Indigo', hex: '#272561' }
    ],
    stock: 45,
    featured: true,
    newArrival: false,
    isTrending: true
  },
  {
    id: 'prod-4',
    name: 'Lacoste Sport Man Black Shoes',
    description: 'Engineered leather running & street lifestyle sneakers with dynamic impact cushioning, non-slip tread, and ultra-durable vulcanized sole.',
    category: 'Shoes',
    categorySlug: 'shoes',
    brand: 'Lacoste Footwear',
    price: 150.00,
    discountPrice: 100.00,
    discount: 33,
    rating: 4.8,
    reviewsCount: 194,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: [
      { name: 'Triple Black', hex: '#111827' },
      { name: 'Crimson Red', hex: '#DC2626' },
      { name: 'Pure White', hex: '#F9FAFB' }
    ],
    stock: 19,
    featured: true,
    newArrival: true,
    isTrending: true
  },
  {
    id: 'prod-5',
    name: 'Lacoste Smart Watch Pro',
    description: 'Next-gen AMOLED health & athletic smart watch featuring 24/7 heart-rate telemetry, blood oxygen sensors, built-in GPS, and 14-day battery life.',
    category: 'Watches',
    categorySlug: 'watches',
    brand: 'Lacoste Tech',
    price: 320.00,
    discountPrice: 280.00,
    discount: 12,
    rating: 4.8,
    reviewsCount: 310,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['40mm', '44mm'],
    colors: [
      { name: 'Space Black', hex: '#18181B' },
      { name: 'Silver Steel', hex: '#E4E4E7' },
      { name: 'Midnight Blue', hex: '#1E3A8A' }
    ],
    stock: 22,
    featured: true,
    newArrival: true,
    isTrending: true
  },
  {
    id: 'prod-6',
    name: 'Original Apple Air Buds Pro',
    description: 'Active Noise Cancellation and Adaptive Transparency mode earbuds with spatial audio tracking, sweat resistance, and Qi wireless charging case.',
    category: 'Accessories',
    categorySlug: 'accessories',
    brand: 'Apple',
    price: 310.00,
    discountPrice: 280.00,
    discount: 10,
    rating: 4.9,
    reviewsCount: 520,
    images: [
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['One Size'],
    colors: [
      { name: 'Glossy White', hex: '#FFFFFF' },
      { name: 'Matte Charcoal', hex: '#27272A' }
    ],
    stock: 35,
    featured: true,
    newArrival: false,
    isTrending: true
  },
  {
    id: 'prod-7',
    name: 'Pro Athletic Performance Tracksuit',
    description: 'Two-piece zipped athletic tracksuit crafted with 4-way stretch thermo-wicking fabric. Ergonomic thumbholes and taped storm pockets for sports.',
    category: 'Sports',
    categorySlug: 'sports',
    brand: 'Nike Pro',
    price: 340.00,
    discountPrice: 280.00,
    discount: 18,
    rating: 4.7,
    reviewsCount: 160,
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Indigo Purple', hex: '#272561' },
      { name: 'Jet Black', hex: '#000000' },
      { name: 'Sage Green', hex: '#4ade80' }
    ],
    stock: 17,
    featured: false,
    newArrival: true,
    isTrending: false
  },
  {
    id: 'prod-8',
    name: 'Classic Saddle Crossbody Bag',
    description: 'Handmade full-grain Italian leather saddle bag with brushed gold hardware, adjustable strap, internal card slots, and magnetic flap closure.',
    category: 'Bags',
    categorySlug: 'bags',
    brand: 'Cuero Luxe',
    price: 240.00,
    discountPrice: 168.00,
    discount: 30,
    rating: 4.9,
    reviewsCount: 188,
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['Small', 'Medium'],
    colors: [
      { name: 'Cognac Brown', hex: '#9A3412' },
      { name: 'Onyx Black', hex: '#18181B' },
      { name: 'Ivory Cream', hex: '#FEF3C7' }
    ],
    stock: 20,
    featured: true,
    newArrival: true,
    isTrending: true
  },
  {
    id: 'prod-9',
    name: 'Vintage Biker Leather Jacket',
    description: 'Heavyweight lambskin moto jacket with asymmetrical silver zippers, quilted shoulder accents, and soft silk-touch interior lining.',
    category: 'Jackets',
    categorySlug: 'jackets',
    brand: 'Urban Rider',
    price: 490.00,
    discountPrice: 345.00,
    discount: 30,
    rating: 4.8,
    reviewsCount: 76,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Vintage Black', hex: '#18181B' },
      { name: 'Dark Espresso', hex: '#451A03' }
    ],
    stock: 12,
    featured: true,
    newArrival: true,
    isTrending: true
  },
  {
    id: 'prod-10',
    name: 'Minimalist Polarized Aviators',
    description: 'Precision engineered lightweight titanium wire frames with UV400 anti-glare polarized lenses and acetate temple tips.',
    category: 'Accessories',
    categorySlug: 'accessories',
    brand: 'Spectra Optics',
    price: 180.00,
    discountPrice: 90.00,
    discount: 50,
    rating: 4.7,
    reviewsCount: 95,
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['Standard'],
    colors: [
      { name: 'Gold / Amber', hex: '#D97706' },
      { name: 'Gunmetal / Smoke', hex: '#374151' },
      { name: 'Silver / Mirror Blue', hex: '#3B82F6' }
    ],
    stock: 30,
    featured: false,
    newArrival: false,
    isTrending: true
  },
  {
    id: 'prod-11',
    name: 'Urban Commuter Tech Backpack',
    description: 'Water-resistant ballistic nylon 24L backpack with dedicated 16-inch padded laptop sleeve, USB pass-through port, and hidden passport security pocket.',
    category: 'Bags',
    categorySlug: 'bags',
    brand: 'Nomad Gear',
    price: 160.00,
    discountPrice: 128.00,
    discount: 20,
    rating: 4.9,
    reviewsCount: 142,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['24 Liters'],
    colors: [
      { name: 'Stealth Black', hex: '#18181B' },
      { name: 'Slate Gray', hex: '#4B5563' },
      { name: 'Navy Indigo', hex: '#272561' }
    ],
    stock: 25,
    featured: false,
    newArrival: true,
    isTrending: false
  },
  {
    id: 'prod-12',
    name: 'Cloud Cushion Running Trainers',
    description: 'Breathable flyknit sneakers with responsive energy-return foam pods. Lightweight support engineered for high-mileage road workouts or long shifts.',
    category: 'Shoes',
    categorySlug: 'shoes',
    brand: 'AeroStep',
    price: 190.00,
    discountPrice: 95.00,
    discount: 50,
    rating: 4.8,
    reviewsCount: 312,
    images: [
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['7', '8', '9', '10', '11'],
    colors: [
      { name: 'Chalk White', hex: '#F3F4F6' },
      { name: 'Coral Rose', hex: '#FB7185' },
      { name: 'Obsidian Black', hex: '#0F172A' }
    ],
    stock: 18,
    featured: true,
    newArrival: true,
    isTrending: true
  }
];

export const MOCK_REVIEWS: UserReview[] = [
  {
    id: 'rev-1',
    userName: 'Jessica Miller',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    date: '2 days ago',
    comment: 'The quality of the fabric is exceptional! Perfect drape and very comfortable for chilly autumn days. Fits true to size.',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    userName: 'David Chen',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    date: '1 week ago',
    comment: 'Shipping was super quick and the packaging was luxury grade. Definitely ordering in more colors.',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    userName: 'Elena Rostova',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 4,
    date: '2 weeks ago',
    comment: 'Great stylish look. The material feels very plush. Only minor note is the sleeves run slightly long, but easily cuffed.',
    verifiedPurchase: true
  }
];

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    fullName: 'Sajidor Rahman',
    phone: '+1 (555) 234-5678',
    country: 'United States',
    state: 'California',
    city: 'San Francisco',
    addressLine: '742 Evergreen Terrace, Suite 4B',
    postalCode: '94102',
    isDefault: true,
    type: 'Home'
  },
  {
    id: 'addr-2',
    fullName: 'Sajidor Rahman',
    phone: '+1 (555) 876-5432',
    country: 'United States',
    state: 'California',
    city: 'San Jose',
    addressLine: '100 Silicon Way, Tech Tower',
    postalCode: '95113',
    isDefault: false,
    type: 'Office'
  }
];

export const INITIAL_CARDS: PaymentCard[] = [
  {
    id: 'card-1',
    cardHolder: 'SAJIDOR RAHMAN',
    cardNumber: '1234 5678 9012 3456',
    expiryDate: '12/28',
    cvv: '888',
    cardType: 'mastercard',
    isDefault: true
  },
  {
    id: 'card-2',
    cardHolder: 'SAJIDOR RAHMAN',
    cardNumber: '4532 8901 2345 9876',
    expiryDate: '09/27',
    cvv: '123',
    cardType: 'visa',
    isDefault: false
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-98214',
    orderNumber: 'LX-889214',
    date: 'August 24, 2026',
    items: [
      {
        id: 'cart-init-1',
        product: PRODUCTS[0],
        selectedSize: 'M',
        selectedColor: { name: 'Camel Tan', hex: '#C19A6B' },
        quantity: 1,
        selected: true
      },
      {
        id: 'cart-init-2',
        product: PRODUCTS[3],
        selectedSize: '10',
        selectedColor: { name: 'Triple Black', hex: '#111827' },
        quantity: 1,
        selected: true
      }
    ],
    subtotal: 229.00,
    discount: 30.00,
    shipping: 0.00,
    tax: 15.92,
    total: 214.92,
    status: 'Out for Delivery',
    shippingAddress: INITIAL_ADDRESSES[0],
    paymentMethod: {
      type: 'card',
      title: 'Mastercard ending in 3456',
      details: 'SAJIDOR RAHMAN (12/28)'
    },
    shippingMethod: {
      type: 'express',
      title: 'Express Delivery',
      price: 0.00,
      estimatedDays: '1-2 Days'
    },
    estimatedDelivery: 'Tomorrow, Aug 28 by 6:00 PM',
    trackingTimeline: [
      { status: 'Confirmed', date: 'Aug 24, 10:30 AM', completed: true, description: 'Order confirmed and verified' },
      { status: 'Processing', date: 'Aug 25, 02:15 PM', completed: true, description: 'Items securely packed at Central Hub' },
      { status: 'Shipped', date: 'Aug 26, 08:45 AM', completed: true, description: 'Departed sorting facility with carrier' },
      { status: 'Out for Delivery', date: 'Aug 27, 09:12 AM', completed: true, description: 'With courier driver for final drop-off' },
      { status: 'Delivered', date: 'Pending', completed: false, description: 'Awaiting courier confirmation' }
    ]
  },
  {
    id: 'ord-98210',
    orderNumber: 'LX-889210',
    date: 'August 10, 2026',
    items: [
      {
        id: 'cart-init-3',
        product: PRODUCTS[4],
        selectedSize: '44mm',
        selectedColor: { name: 'Space Black', hex: '#18181B' },
        quantity: 1,
        selected: true
      }
    ],
    subtotal: 280.00,
    discount: 28.00,
    shipping: 0.00,
    tax: 20.16,
    total: 272.16,
    status: 'Delivered',
    shippingAddress: INITIAL_ADDRESSES[0],
    paymentMethod: {
      type: 'paypal',
      title: 'PayPal Account',
      details: 'sajidor.rahman@gmail.com'
    },
    shippingMethod: {
      type: 'standard',
      title: 'Standard Ground Delivery',
      price: 0.00,
      estimatedDays: '3-5 Days'
    },
    estimatedDelivery: 'Delivered on Aug 14, 2026',
    trackingTimeline: [
      { status: 'Confirmed', date: 'Aug 10, 04:00 PM', completed: true, description: 'Order payment received' },
      { status: 'Processing', date: 'Aug 11, 09:00 AM', completed: true, description: 'Order fulfilled' },
      { status: 'Shipped', date: 'Aug 12, 11:30 AM', completed: true, description: 'Shipped via FedEx' },
      { status: 'Out for Delivery', date: 'Aug 14, 08:30 AM', completed: true, description: 'On FedEx delivery truck' },
      { status: 'Delivered', date: 'Aug 14, 01:45 PM', completed: true, description: 'Left on porch / front door' }
    ]
  }
];

export const VALID_COUPONS: Record<string, number> = {
  'DISCOUNT50': 50,
  'SAVE20': 20,
  'LUXE15': 15,
  'FREESHIP': 10,
};
