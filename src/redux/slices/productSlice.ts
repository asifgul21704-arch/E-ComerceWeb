import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, Category, FilterState } from '../../types';
import { PRODUCTS, CATEGORIES } from '../../data/mockData';

const COLOR_HEX_MAP: Record<string, string> = {
  black: '#0f172a',
  white: '#ffffff',
  grey: '#64748b',
  gray: '#64748b',
  charcoal: '#334155',
  navy: '#1e293b',
  blue: '#2563eb',
  red: '#dc2626',
  burgundy: '#881337',
  green: '#16a34a',
  olive: '#556b2f',
  camel: '#c19a6b',
  tan: '#d2b48c',
  brown: '#78350f',
  beige: '#f5f5dc',
  cream: '#fffdd0',
  gold: '#eab308',
  silver: '#94a3b8',
  pink: '#ec4899',
  purple: '#9333ea',
  indigo: '#4f46e5',
  yellow: '#eab308',
  orange: '#f97316',
};

export const normalizeProduct = (p: any): Product => {
  const price = Number(p.price) || 0;
  const salePrice = p.salePrice !== undefined && p.salePrice !== null ? Number(p.salePrice) : undefined;
  const discountPrice = salePrice ?? price;
  const discount = p.discount || (salePrice && price > 0 ? Math.round(((price - salePrice) / price) * 100) : 0);

  // Normalize colors
  let colors: { name: string; hex: string }[] = [];
  if (Array.isArray(p.colors)) {
    colors = p.colors.map((c: any) => {
      if (typeof c === 'string') {
        const lower = c.trim().toLowerCase();
        return { name: c.trim(), hex: COLOR_HEX_MAP[lower] || '#1e293b' };
      }
      if (c && typeof c === 'object' && c.name) {
        return { name: c.name, hex: c.hex || COLOR_HEX_MAP[c.name.toLowerCase()] || '#1e293b' };
      }
      return { name: 'Standard', hex: '#1e293b' };
    });
  }
  if (colors.length === 0) {
    colors = [{ name: 'Classic', hex: '#1e293b' }];
  }

  // Normalize sizes
  let sizes: string[] = [];
  if (Array.isArray(p.sizes)) {
    sizes = p.sizes.map((s: any) => String(s).trim()).filter(Boolean);
  }
  if (sizes.length === 0) {
    sizes = ['One Size'];
  }

  // Normalize images
  let images: string[] = [];
  if (Array.isArray(p.images) && p.images.length > 0) {
    images = p.images.filter((img: any) => typeof img === 'string' && img.trim().length > 0);
  }
  if (images.length === 0) {
    images = ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];
  }

  const categoryName = p.category || 'General';
  const categorySlug =
    p.categorySlug ||
    categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

  return {
    id: String(p.id),
    name: p.name || 'Untitled Product',
    slug: p.slug || categorySlug,
    description: p.description || 'Premium crafted quality with timeless design and unmatched comfort.',
    shortDescription: p.shortDescription || '',
    category: categoryName,
    categorySlug,
    subcategory: p.subcategory,
    brand: p.brand || 'LuxeMart',
    price,
    salePrice,
    discountPrice,
    discount: discount > 0 ? discount : undefined,
    rating: typeof p.rating === 'number' ? Number(p.rating.toFixed(1)) : 5.0,
    reviewsCount: Number(p.reviewsCount) || 0,
    images,
    sizes,
    colors,
    sku: p.sku || `SKU-${p.id}`,
    stock: Number(p.stock) ?? 10,
    soldQuantity: Number(p.soldQuantity) || 0,
    featured: Boolean(p.isFeatured || p.featured),
    isFeatured: Boolean(p.isFeatured || p.featured),
    newArrival: Boolean(p.isNewArrival || p.newArrival),
    isNewArrival: Boolean(p.isNewArrival || p.newArrival),
    isBestseller: Boolean(p.isBestseller),
    isTrending: Boolean(p.isTrending || p.isBestseller || p.isFeatured),
    isActive: p.isActive !== false,
    tags: Array.isArray(p.tags) ? p.tags : [],
    specifications: typeof p.specifications === 'object' && p.specifications !== null ? p.specifications : {},
    shippingInfo: p.shippingInfo || 'Free express shipping on all orders over $75.',
    returnPolicy: p.returnPolicy || 'Hassle-free 30-day returns and exchanges.',
  };
};

export const fetchLiveProducts = createAsyncThunk('products/fetchLiveProducts', async () => {
  try {
    const res = await fetch('/api/products?limit=200');
    const data = await res.json();
    if (data.success && Array.isArray(data.data)) {
      return data.data.map(normalizeProduct);
    }
  } catch (err) {
    console.error('Failed to fetch live products:', err);
  }
  return PRODUCTS.map(normalizeProduct);
});

export const fetchLiveCategories = createAsyncThunk('products/fetchLiveCategories', async () => {
  try {
    const res = await fetch('/api/categories');
    const data = await res.json();
    if (data.success && Array.isArray(data.data)) {
      return data.data as Category[];
    }
  } catch (err) {
    console.error('Failed to fetch live categories:', err);
  }
  return CATEGORIES;
});

interface ProductState {
  items: Product[];
  categories: Category[];
  filteredItems: Product[];
  selectedProduct: Product | null;
  filters: FilterState;
  availableBrands: string[];
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  searchSuggestions: string[];
  recentSearches: string[];
  isLoading: boolean;
}

const initialFilters: FilterState = {
  category: 'all',
  minPrice: 0,
  maxPrice: 2000,
  brands: [],
  sizes: [],
  colors: [],
  minRating: 0,
  inStockOnly: false,
  sortBy: 'featured',
  searchQuery: '',
};

const extractMetadata = (products: Product[]) => {
  const brands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));
  const sizes = Array.from(new Set(products.flatMap((p) => p.sizes || []).filter(Boolean)));
  const colorsMap = new Map<string, string>();
  products.forEach((p) => {
    p.colors?.forEach((c) => colorsMap.set(c.name, c.hex));
  });
  const colors = Array.from(colorsMap.entries()).map(([name, hex]) => ({ name, hex }));
  return { brands, sizes, colors };
};

const filterAndSortProducts = (products: Product[], filters: FilterState): Product[] => {
  let result = products.filter((p) => p.isActive !== false);

  // Category filter
  if (filters.category && filters.category !== 'all' && filters.category !== 'All') {
    const catQuery = filters.category.toLowerCase().trim();
    result = result.filter(
      (p) =>
        (p.categorySlug && p.categorySlug.toLowerCase() === catQuery) ||
        p.category.toLowerCase() === catQuery ||
        p.category.toLowerCase().includes(catQuery)
    );
  }

  // Search query
  if (filters.searchQuery.trim()) {
    const q = filters.searchQuery.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }

  // Price range
  result = result.filter((p) => {
    const effectivePrice = p.salePrice ?? p.discountPrice ?? p.price;
    return effectivePrice >= filters.minPrice && effectivePrice <= filters.maxPrice;
  });

  // Brands filter
  if (filters.brands.length > 0) {
    result = result.filter((p) => filters.brands.includes(p.brand));
  }

  // Sizes filter
  if (filters.sizes.length > 0) {
    result = result.filter((p) => p.sizes?.some((s) => filters.sizes.includes(s)));
  }

  // Colors filter
  if (filters.colors.length > 0) {
    result = result.filter((p) => p.colors?.some((c) => filters.colors.includes(c.name)));
  }

  // Rating filter
  if (filters.minRating > 0) {
    result = result.filter((p) => p.rating >= filters.minRating);
  }

  // In stock
  if (filters.inStockOnly) {
    result = result.filter((p) => p.stock > 0);
  }

  // Sorting
  switch (filters.sortBy) {
    case 'price-low':
      result.sort((a, b) => (a.salePrice ?? a.discountPrice ?? a.price) - (b.salePrice ?? b.discountPrice ?? b.price));
      break;
    case 'price-high':
      result.sort((a, b) => (b.salePrice ?? b.discountPrice ?? b.price) - (a.salePrice ?? a.discountPrice ?? a.price));
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      result.sort((a, b) => (b.isNewArrival || b.newArrival ? 1 : 0) - (a.isNewArrival || a.newArrival ? 1 : 0));
      break;
    case 'discount':
      result.sort((a, b) => (b.discount || 0) - (a.discount || 0));
      break;
    case 'popular':
      result.sort((a, b) => (b.soldQuantity || b.reviewsCount || 0) - (a.soldQuantity || a.reviewsCount || 0));
      break;
    case 'featured':
    default:
      result.sort((a, b) => (b.isFeatured || b.featured ? 1 : 0) - (a.isFeatured || a.featured ? 1 : 0));
      break;
  }

  return result;
};

const initialNormalized = PRODUCTS.map(normalizeProduct);
const initialMeta = extractMetadata(initialNormalized);

const initialState: ProductState = {
  items: initialNormalized,
  categories: CATEGORIES,
  filteredItems: filterAndSortProducts(initialNormalized, initialFilters),
  selectedProduct: initialNormalized[0] || null,
  filters: initialFilters,
  availableBrands: initialMeta.brands,
  availableSizes: initialMeta.sizes,
  availableColors: initialMeta.colors,
  searchSuggestions: [
    'Chronograph watch',
    'Merino wool trench coat',
    'Performance sneakers',
    'Leather weekender bag',
    'Vintage biker jacket',
    'Supima organic t-shirt',
    'Chelsea suede boots',
    'Compression gym set',
  ],
  recentSearches: ['Watches', 'Leather Jacket', 'Sneakers', 'Coat'],
  isLoading: false,
};

export const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProductsList: (state, action: PayloadAction<any[]>) => {
      const normalized = action.payload.map(normalizeProduct);
      state.items = normalized;
      const meta = extractMetadata(normalized);
      state.availableBrands = meta.brands;
      state.availableSizes = meta.sizes;
      state.availableColors = meta.colors;
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
      state.isLoading = false;
    },
    setCategoriesList: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setFilterCategory: (state, action: PayloadAction<string>) => {
      state.filters.category = action.payload;
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.filters.searchQuery = action.payload;
      if (action.payload.trim() && !state.recentSearches.includes(action.payload.trim())) {
        state.recentSearches = [action.payload.trim(), ...state.recentSearches.slice(0, 4)];
      }
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    setPriceRange: (state, action: PayloadAction<[number, number]>) => {
      state.filters.minPrice = action.payload[0];
      state.filters.maxPrice = action.payload[1];
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    toggleBrandFilter: (state, action: PayloadAction<string>) => {
      const brand = action.payload;
      if (state.filters.brands.includes(brand)) {
        state.filters.brands = state.filters.brands.filter((b) => b !== brand);
      } else {
        state.filters.brands.push(brand);
      }
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    toggleSizeFilter: (state, action: PayloadAction<string>) => {
      const size = action.payload;
      if (state.filters.sizes.includes(size)) {
        state.filters.sizes = state.filters.sizes.filter((s) => s !== size);
      } else {
        state.filters.sizes.push(size);
      }
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    toggleColorFilter: (state, action: PayloadAction<string>) => {
      const color = action.payload;
      if (state.filters.colors.includes(color)) {
        state.filters.colors = state.filters.colors.filter((c) => c !== color);
      } else {
        state.filters.colors.push(color);
      }
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    setRatingFilter: (state, action: PayloadAction<number>) => {
      state.filters.minRating = action.payload;
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    toggleInStockOnly: (state) => {
      state.filters.inStockOnly = !state.filters.inStockOnly;
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    setSortBy: (state, action: PayloadAction<FilterState['sortBy']>) => {
      state.filters.sortBy = action.payload;
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    resetFilters: (state) => {
      state.filters = { ...initialFilters };
      state.filteredItems = filterAndSortProducts(state.items, state.filters);
    },
    setSelectedProduct: (state, action: PayloadAction<Product>) => {
      state.selectedProduct = action.payload;
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLiveProducts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchLiveProducts.fulfilled, (state, action) => {
        state.items = action.payload;
        const meta = extractMetadata(action.payload);
        state.availableBrands = meta.brands;
        state.availableSizes = meta.sizes;
        state.availableColors = meta.colors;
        state.filteredItems = filterAndSortProducts(action.payload, state.filters);
        state.isLoading = false;
      })
      .addCase(fetchLiveProducts.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(fetchLiveCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const {
  setProductsList,
  setCategoriesList,
  setLoading,
  setFilterCategory,
  setSearchQuery,
  setPriceRange,
  toggleBrandFilter,
  toggleSizeFilter,
  toggleColorFilter,
  setRatingFilter,
  toggleInStockOnly,
  setSortBy,
  resetFilters,
  setSelectedProduct,
  clearRecentSearches,
} = productSlice.actions;

export default productSlice.reducer;

