import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface UserDoc {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  phone?: string;
  avatar?: string;
  statusText?: string;
  bio?: string;
  addresses: AddressDoc[];
  wishlistProductIds: string[];
  isActive: boolean;
  memberSince: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddressDoc {
  id: string;
  title: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface ProductDoc {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  salePrice?: number;
  discount?: number; // e.g. 20 for 20%
  category: string;
  subcategory?: string;
  brand: string;
  sku: string;
  stock: number;
  soldQuantity: number;
  images: string[];
  colors?: string[];
  sizes?: string[];
  tags?: string[];
  specifications?: Record<string, string>;
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDoc {
  id: string;
  name: string;
  slug: string;
  image: string;
  description?: string;
  itemCount: number;
  subcategories: string[];
  isActive: boolean;
}

export interface BrandDoc {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  isActive: boolean;
}

export interface OrderDoc {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    size?: string;
    color?: string;
  }[];
  shippingAddress: AddressDoc;
  paymentMethod: 'cod' | 'card' | 'online';
  paymentStatus: 'pending' | 'paid' | 'failed';
  orderStatus: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  couponCode?: string;
  total: number;
  trackingNumber?: string;
  timeline: {
    status: string;
    date: string;
    note?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDoc {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  comment: string;
  status: 'approved' | 'pending' | 'hidden';
  createdAt: string;
}

export interface CouponDoc {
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
  createdAt: string;
}

export interface BannerDoc {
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
  createdAt: string;
}

export interface DatabaseSchema {
  users: UserDoc[];
  products: ProductDoc[];
  categories: CategoryDoc[];
  brands: BrandDoc[];
  orders: OrderDoc[];
  reviews: ReviewDoc[];
  coupons: CouponDoc[];
  banners: BannerDoc[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'luxemart_db.json');

class DatabaseStore {
  private data: DatabaseSchema = {
    users: [],
    products: [],
    categories: [],
    brands: [],
    orders: [],
    reviews: [],
    coupons: [],
    banners: [],
  };

  private isLoaded = false;

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        this.isLoaded = true;
      } else {
        this.seedInitialData();
        this.persist();
      }
    } catch (err) {
      console.error('Error initializing database file, seeding default state:', err);
      this.seedInitialData();
    }
  }

  public persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to persist database:', err);
    }
  }

  public get users() { return this.data.users; }
  public get products() { return this.data.products; }
  public get categories() { return this.data.categories; }
  public get brands() { return this.data.brands; }
  public get orders() { return this.data.orders; }
  public get reviews() { return this.data.reviews; }
  public get coupons() { return this.data.coupons; }
  public get banners() { return this.data.banners; }

  public seedInitialData(force = false) {
    if (this.isLoaded && !force && this.data.products.length > 0) return;

    const salt = bcrypt.genSaltSync(10);
    const adminHash = bcrypt.hashSync('admin123', salt);
    const customerHash = bcrypt.hashSync('customer123', salt);

    const initialUsers: UserDoc[] = [
      {
        id: 'usr-admin-1',
        name: 'Alexander Ross (Admin)',
        email: 'admin@luxemart.com',
        passwordHash: adminHash,
        role: 'admin',
        phone: '+1 (555) 987-6543',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        statusText: 'Store Administrator',
        bio: 'Chief Executive & Store Operations Director at LuxeMart.',
        addresses: [],
        wishlistProductIds: [],
        isActive: true,
        memberSince: 'January 2023',
        createdAt: new Date('2023-01-01').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'usr-customer-1',
        name: 'Sajidor Rahman',
        email: 'customer@luxemart.com',
        passwordHash: customerHash,
        role: 'customer',
        phone: '+1 (555) 234-5678',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        statusText: 'VIP Member',
        bio: 'Passionate about modern luxury fashion and minimalist aesthetics.',
        addresses: [
          {
            id: 'addr-1',
            title: 'Home',
            name: 'Sajidor Rahman',
            phone: '+1 (555) 234-5678',
            street: '742 Evergreen Terrace, Suite 4B',
            city: 'Springfield',
            state: 'OR',
            zipCode: '97477',
            country: 'United States',
            isDefault: true,
          },
          {
            id: 'addr-2',
            title: 'Design Studio',
            name: 'Sajidor Rahman',
            phone: '+1 (555) 876-5432',
            street: '100 Innovation Way, Floor 8',
            city: 'Portland',
            state: 'OR',
            zipCode: '97201',
            country: 'United States',
            isDefault: false,
          },
        ],
        wishlistProductIds: ['prod-1', 'prod-3', 'prod-6'],
        isActive: true,
        memberSince: 'January 2024',
        createdAt: new Date('2024-01-15').toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    const initialCategories: CategoryDoc[] = [
      {
        id: 'cat-clothing',
        name: 'Clothing',
        slug: 'clothing',
        image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
        description: 'Designer apparel, tailored coats, luxury streetwear, and premium evening wear.',
        itemCount: 42,
        subcategories: ['Jackets', 'T-Shirts', 'Trousers', 'Suits', 'Knitwear'],
        isActive: true,
      },
      {
        id: 'cat-shoes',
        name: 'Shoes',
        slug: 'shoes',
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
        description: 'Handcrafted leather sneakers, boots, formal oxfords, and athletic trainers.',
        itemCount: 28,
        subcategories: ['Sneakers', 'Boots', 'Loafers', 'Running'],
        isActive: true,
      },
      {
        id: 'cat-bags',
        name: 'Bags & Luggage',
        slug: 'bags',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
        description: 'Italian leather briefcases, travel duffels, crossbody bags, and minimalist backpacks.',
        itemCount: 19,
        subcategories: ['Backpacks', 'Crossbody', 'Tote Bags', 'Duffels'],
        isActive: true,
      },
      {
        id: 'cat-watches',
        name: 'Watches',
        slug: 'watches',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        description: 'Swiss-crafted chronographs, automatic timepieces, and titanium smartwatches.',
        itemCount: 15,
        subcategories: ['Chronograph', 'Automatic', 'Smartwatch', 'Classic'],
        isActive: true,
      },
      {
        id: 'cat-tshirts',
        name: 'T-Shirts & Polos',
        slug: 't-shirts',
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
        description: 'Heavyweight organic cotton tees, merino wool polos, and graphic statement shirts.',
        itemCount: 25,
        subcategories: ['Basic Crewneck', 'Oversized', 'Polo', 'Graphic'],
        isActive: true,
      },
      {
        id: 'cat-jackets',
        name: 'Jackets & Outerwear',
        slug: 'jackets',
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
        description: 'Full-grain leather bombers, storm-proof parkas, and double-breasted trench coats.',
        itemCount: 22,
        subcategories: ['Bombers', 'Leather', 'Parkas', 'Overcoats'],
        isActive: true,
      },
      {
        id: 'cat-sports',
        name: 'Sports & Active',
        slug: 'sports',
        image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
        description: 'High-performance athletic wear, compression gear, and training accessories.',
        itemCount: 31,
        subcategories: ['Gym Apparel', 'Running Shoes', 'Hydration', 'Gym Bags'],
        isActive: true,
      },
    ];

    const initialBrands: BrandDoc[] = [
      { id: 'b-1', name: 'Atelier Luxe', slug: 'atelier-luxe', isActive: true },
      { id: 'b-2', name: 'AeroPulse', slug: 'aeropulse', isActive: true },
      { id: 'b-3', name: 'Vanguard', slug: 'vanguard', isActive: true },
      { id: 'b-4', name: 'Koto Minimal', slug: 'koto-minimal', isActive: true },
      { id: 'b-5', name: 'Chronos Geneve', slug: 'chronos-geneve', isActive: true },
      { id: 'b-6', name: 'Milano Pelle', slug: 'milano-pelle', isActive: true },
    ];

    const initialProducts: ProductDoc[] = [
      {
        id: 'prod-1',
        name: 'Apex Precision Chronograph Watch',
        slug: 'apex-precision-chronograph-watch',
        description: 'Forged in surgical-grade 316L stainless steel with sapphire crystal and a precision Japanese automatic movement. Waterproof to 100m with illuminated luminescent hands and a top-grain Italian leather strap.',
        shortDescription: 'Surgical-grade steel chronograph with sapphire crystal and genuine leather band.',
        price: 349.0,
        salePrice: 199.0,
        discount: 43,
        category: 'Watches',
        subcategory: 'Chronograph',
        brand: 'Chronos Geneve',
        sku: 'WAT-APX-001',
        stock: 18,
        soldQuantity: 142,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Midnight Black', 'Rose Gold', 'Silver Steel'],
        sizes: ['40mm', '42mm', '44mm'],
        tags: ['Luxury', 'Waterproof', 'Automatic', 'Chronograph'],
        specifications: {
          'Case Material': '316L Stainless Steel',
          'Water Resistance': '10 ATM (100 meters)',
          'Movement': 'Automatic Mechanical',
          'Glass': 'Scratch-Resistant Sapphire Crystal',
          'Strap': 'Full-Grain Italian Calf Leather',
        },
        rating: 4.9,
        reviewsCount: 128,
        isFeatured: true,
        isBestseller: true,
        isNewArrival: false,
        isActive: true,
        createdAt: new Date('2024-01-10').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-2',
        name: 'Merino Wool Minimalist Trench Coat',
        slug: 'merino-wool-minimalist-trench-coat',
        description: 'An architectural masterpiece in menswear and contemporary tailoring. Crafted from 100% fine double-faced Merino wool with horn buttons, clean storm flap, and deep welt pockets.',
        shortDescription: 'Tailored 100% Merino wool double-faced overcoat in charcoal black.',
        price: 480.0,
        salePrice: 320.0,
        discount: 33,
        category: 'Clothing',
        subcategory: 'Jackets',
        brand: 'Atelier Luxe',
        sku: 'CLO-TRN-002',
        stock: 12,
        soldQuantity: 89,
        images: [
          'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Charcoal Grey', 'Camel Tan', 'Obsidian Black'],
        sizes: ['S', 'M', 'L', 'XL'],
        tags: ['Wool', 'Outerwear', 'Tailored', 'Winter Luxury'],
        specifications: {
          'Material': '100% Pure Merino Wool',
          'Lining': 'Cupro Satin Finish',
          'Closure': 'Natural Buffalo Horn Buttons',
          'Care': 'Specialist Dry Clean Only',
        },
        rating: 4.8,
        reviewsCount: 94,
        isFeatured: true,
        isBestseller: true,
        isNewArrival: true,
        isActive: true,
        createdAt: new Date('2024-02-01').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-3',
        name: 'AeroGlide Cloudform Performance Sneakers',
        slug: 'aeroglide-cloudform-performance-sneakers',
        description: 'Ultralight knit construction engineered for responsive energy return and maximum cushioning. Features nitrogen-infused foam midsole and reinforced heel stabilization.',
        shortDescription: 'Ultralight responsive athletic trainers with nitrogen foam cushioning.',
        price: 185.0,
        salePrice: 129.0,
        discount: 30,
        category: 'Shoes',
        subcategory: 'Sneakers',
        brand: 'AeroPulse',
        sku: 'SHO-AER-003',
        stock: 35,
        soldQuantity: 310,
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Crimson Red', 'Phantom Black', 'Glacier White'],
        sizes: ['US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
        tags: ['Sneakers', 'Running', 'Ultralight', 'Comfort'],
        specifications: {
          'Upper': 'Engineered Seamless Knit',
          'Midsole': 'Nitrogen-Infused Dual Foam',
          'Outsole': 'Carbon Rubber High-Traction',
          'Weight': '230g (per shoe)',
        },
        rating: 4.9,
        reviewsCount: 218,
        isFeatured: true,
        isBestseller: true,
        isNewArrival: false,
        isActive: true,
        createdAt: new Date('2024-01-05').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-4',
        name: 'Florentine Full-Grain Leather Weekender Bag',
        slug: 'florentine-full-grain-leather-weekender-bag',
        description: 'Vegetable-tanned full-grain cowhide handcrafted in Florence. Roomy interior with padded 16-inch laptop compartment, shoe pocket, and detachable brass-buckled shoulder strap.',
        shortDescription: 'Handmade Italian vegetable-tanned leather travel duffel bag.',
        price: 390.0,
        salePrice: 285.0,
        discount: 27,
        category: 'Bags & Luggage',
        subcategory: 'Duffels',
        brand: 'Milano Pelle',
        sku: 'BAG-FLR-004',
        stock: 8,
        soldQuantity: 64,
        images: [
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Cognac Brown', 'Dark Espresso', 'Matte Black'],
        sizes: ['45L Duffel'],
        tags: ['Leather', 'Travel', 'Handcrafted', 'Luggage'],
        specifications: {
          'Leather': 'Italian Vegetable-Tanned Cowhide',
          'Hardware': 'Antique Solid Brass',
          'Capacity': '45 Liters',
          'Laptop Sleeve': 'Fits up to 16" MacBook Pro',
        },
        rating: 4.9,
        reviewsCount: 76,
        isFeatured: false,
        isBestseller: true,
        isNewArrival: true,
        isActive: true,
        createdAt: new Date('2024-02-10').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-5',
        name: 'Vintage Biker Leather Jacket',
        slug: 'vintage-biker-leather-jacket',
        description: 'Heavyweight distressed lambskin with asymmetrical zip, reinforced shoulder quilting, and satin interior lining. Timeless rebellion meets luxury precision.',
        shortDescription: 'Full lambskin motorcycle jacket with gunmetal hardware.',
        price: 520.0,
        salePrice: 389.0,
        discount: 25,
        category: 'Jackets & Outerwear',
        subcategory: 'Leather',
        brand: 'Vanguard',
        sku: 'JCK-BKR-005',
        stock: 5,
        soldQuantity: 112,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Distressed Black', 'Dark Cognac'],
        sizes: ['S', 'M', 'L', 'XL'],
        tags: ['Leather', 'Biker', 'Jackets', 'Statement'],
        specifications: {
          'Material': '100% Top-Grain Lambskin',
          'Hardware': 'YKK Gunmetal Zippers',
          'Lining': '100% Breathable Viscose',
        },
        rating: 4.7,
        reviewsCount: 53,
        isFeatured: true,
        isBestseller: false,
        isNewArrival: true,
        isActive: true,
        createdAt: new Date('2024-02-15').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-6',
        name: 'Heavyweight Supima Heavy Organic T-Shirt',
        slug: 'heavyweight-supima-heavy-organic-t-shirt',
        description: '280 GSM long-staple organic Supima cotton. Pre-shrunk relaxed boxy cut that holds its drape through hundreds of washes with a reinforced ribbed collar.',
        shortDescription: '280 GSM heavyweight organic Supima cotton relaxed crewneck.',
        price: 65.0,
        salePrice: 45.0,
        discount: 31,
        category: 'T-Shirts & Polos',
        subcategory: 'Basic Crewneck',
        brand: 'Koto Minimal',
        sku: 'TSH-SUP-006',
        stock: 75,
        soldQuantity: 480,
        images: [
          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Off-White Sand', 'Washed Olive', 'Vintage Charcoal'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        tags: ['Organic', 'Cotton', 'Boxy Fit', 'Essentials'],
        specifications: {
          'Fabric': '100% Organic Supima Cotton',
          'Weight': '280 GSM Heavyweight',
          'Origin': 'Ethically Knit in Portugal',
        },
        rating: 4.9,
        reviewsCount: 340,
        isFeatured: true,
        isBestseller: true,
        isNewArrival: false,
        isActive: true,
        createdAt: new Date('2024-01-01').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-7',
        name: 'Pro-Elite Compression Training Set',
        slug: 'pro-elite-compression-training-set',
        description: 'Moisture-wicking, four-way stretch dynamic compression shirt and performance tights. Features anti-chafing flatlock seams and targeted muscle group support.',
        shortDescription: 'Thermal regulating 4-way stretch high-intensity workout set.',
        price: 120.0,
        salePrice: 85.0,
        discount: 29,
        category: 'Sports & Active',
        subcategory: 'Gym Apparel',
        brand: 'AeroPulse',
        sku: 'SPT-CMP-007',
        stock: 24,
        soldQuantity: 156,
        images: [
          'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Stealth Black', 'Navy Cobalt'],
        sizes: ['S', 'M', 'L', 'XL'],
        tags: ['Activewear', 'Gym', 'Compression', 'Training'],
        specifications: {
          'Material': '85% Recycled Polyamide, 15% Elastane',
          'Technology': 'DryFast Moisture Management',
        },
        rating: 4.8,
        reviewsCount: 88,
        isFeatured: false,
        isBestseller: false,
        isNewArrival: true,
        isActive: true,
        createdAt: new Date('2024-02-18').toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-8',
        name: 'Milanese Chelsea Suede Ankle Boots',
        slug: 'milanese-chelsea-suede-ankle-boots',
        description: 'Handcrafted Goodyear welted suede Chelsea boots with custom crepe rubber outsole for all-day comfort. Elasticated side gussets and woven pull tabs.',
        shortDescription: 'Goodyear-welted Italian suede Chelsea boots with crepe sole.',
        price: 260.0,
        salePrice: 185.0,
        discount: 29,
        category: 'Shoes',
        subcategory: 'Boots',
        brand: 'Milano Pelle',
        sku: 'SHO-CHL-008',
        stock: 14,
        soldQuantity: 92,
        images: [
          'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
        ],
        colors: ['Tobacco Brown Suede', 'Onyx Suede'],
        sizes: ['US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
        tags: ['Boots', 'Suede', 'Handmade', 'Footwear'],
        specifications: {
          'Upper': 'Waxed Italian Calf Suede',
          'Construction': 'Goodyear Welted',
          'Sole': 'Natural Plantation Crepe',
        },
        rating: 4.8,
        reviewsCount: 65,
        isFeatured: false,
        isBestseller: true,
        isNewArrival: false,
        isActive: true,
        createdAt: new Date('2024-01-20').toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    const initialCoupons: CouponDoc[] = [
      {
        id: 'cp-welcome',
        code: 'LUXE10',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 50,
        maxDiscount: 100,
        usageLimit: 500,
        usedCount: 42,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'cp-vip',
        code: 'VIP50',
        discountType: 'fixed',
        discountValue: 50,
        minOrderAmount: 200,
        usageLimit: 100,
        usedCount: 18,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'cp-flash',
        code: 'FLASH20',
        discountType: 'percentage',
        discountValue: 20,
        minOrderAmount: 100,
        maxDiscount: 80,
        usageLimit: 250,
        usedCount: 88,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];

    const initialBanners: BannerDoc[] = [
      {
        id: 'ban-1',
        title: 'Spring / Summer 2026 Architectural Luxury',
        subtitle: 'New Season Capsule Collection',
        description: 'Explore minimalist tailoring, Swiss chronographs, and handcrafted Italian footwear designed for timeless distinction.',
        desktopImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80',
        buttonText: 'Shop New Arrivals',
        targetUrl: '/products?sort=newest',
        badge: 'NEW SEASON 2026',
        priority: 1,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'ban-2',
        title: 'Flash Sale: Up to 50% Off Designer Outerwear',
        subtitle: 'Limited Time Exclusive',
        description: 'Premium wool trenches, lambskin biker jackets, and waterproof technical coats with express worldwide shipping.',
        desktopImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80',
        buttonText: 'Explore Flash Deals',
        targetUrl: '/products?category=Clothing',
        badge: 'FLASH SALE 50% OFF',
        priority: 2,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];

    const initialOrders: OrderDoc[] = [
      {
        id: 'ord-1001',
        orderNumber: 'LX-89214',
        userId: 'usr-customer-1',
        customerName: 'Sajidor Rahman',
        customerEmail: 'customer@luxemart.com',
        customerPhone: '+1 (555) 234-5678',
        items: [
          {
            productId: 'prod-1',
            name: 'Apex Precision Chronograph Watch',
            price: 199.0,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80',
            size: '42mm',
            color: 'Midnight Black',
          },
          {
            productId: 'prod-6',
            name: 'Heavyweight Supima Heavy Organic T-Shirt',
            price: 45.0,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=300&q=80',
            size: 'L',
            color: 'Off-White Sand',
          },
        ],
        shippingAddress: initialUsers[1].addresses[0],
        paymentMethod: 'card',
        paymentStatus: 'paid',
        orderStatus: 'Delivered',
        subtotal: 289.0,
        shippingFee: 0.0,
        discountAmount: 28.9,
        couponCode: 'LUXE10',
        total: 260.1,
        trackingNumber: 'TRK-US-9982410',
        timeline: [
          { status: 'Order Placed', date: '2026-08-20 10:30 AM', note: 'Paid with Card ending in 4242' },
          { status: 'Confirmed', date: '2026-08-20 11:15 AM', note: 'Order confirmed and sent to warehouse' },
          { status: 'Shipped', date: '2026-08-21 02:00 PM', note: 'Dispatched via FedEx Express' },
          { status: 'Delivered', date: '2026-08-23 04:45 PM', note: 'Package handed directly to resident' },
        ],
        createdAt: new Date('2026-08-20T10:30:00Z').toISOString(),
        updatedAt: new Date('2026-08-23T16:45:00Z').toISOString(),
      },
      {
        id: 'ord-1002',
        orderNumber: 'LX-89299',
        userId: 'usr-customer-1',
        customerName: 'Sajidor Rahman',
        customerEmail: 'customer@luxemart.com',
        customerPhone: '+1 (555) 234-5678',
        items: [
          {
            productId: 'prod-3',
            name: 'AeroGlide Cloudform Performance Sneakers',
            price: 129.0,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80',
            size: 'US 10',
            color: 'Crimson Red',
          },
        ],
        shippingAddress: initialUsers[1].addresses[0],
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        orderStatus: 'Shipped',
        subtotal: 129.0,
        shippingFee: 15.0,
        discountAmount: 0.0,
        total: 144.0,
        trackingNumber: 'TRK-US-1029482',
        timeline: [
          { status: 'Order Placed', date: '2026-08-27 09:10 AM', note: 'Cash on Delivery selected' },
          { status: 'Confirmed', date: '2026-08-27 10:00 AM', note: 'Verified by customer support' },
          { status: 'Shipped', date: '2026-08-27 05:30 PM', note: 'In transit to local facility' },
        ],
        createdAt: new Date('2026-08-27T09:10:00Z').toISOString(),
        updatedAt: new Date('2026-08-27T17:30:00Z').toISOString(),
      },
    ];

    const initialReviews: ReviewDoc[] = [
      {
        id: 'rev-1',
        productId: 'prod-1',
        userId: 'usr-customer-1',
        userName: 'Sajidor Rahman',
        userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        rating: 5,
        title: 'Exceptional craftsmanship and weight',
        comment: 'The sapphire crystal and mechanical movement are indistinguishable from watches five times the price. Remarkable accuracy and the leather strap smells authentic.',
        status: 'approved',
        createdAt: new Date('2026-08-24T12:00:00Z').toISOString(),
      },
      {
        id: 'rev-2',
        productId: 'prod-3',
        userId: 'usr-customer-2',
        userName: 'Elena Rostova',
        userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
        rating: 5,
        title: 'Like walking on responsive clouds',
        comment: 'Ran 15km right out of the box with zero blisters. Best running shoes I have owned this year.',
        status: 'approved',
        createdAt: new Date('2026-08-25T14:30:00Z').toISOString(),
      },
    ];

    this.data = {
      users: initialUsers,
      products: initialProducts,
      categories: initialCategories,
      brands: initialBrands,
      orders: initialOrders,
      reviews: initialReviews,
      coupons: initialCoupons,
      banners: initialBanners,
    };

    this.isLoaded = true;
    this.persist();
  }
}

export const db = new DatabaseStore();
