import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  LayoutGrid,
  List,
  ChevronDown,
  X,
  ArrowUpDown,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  setSortBy,
  setFilterCategory,
  toggleBrandFilter,
  toggleSizeFilter,
  toggleColorFilter,
  resetFilters,
  setPriceRange,
  fetchLiveProducts,
  fetchLiveCategories,
} from '../redux/slices/productSlice';
import { toggleFilterDrawer } from '../redux/slices/uiSlice';
import { FilterSidebar } from '../components/products/FilterSidebar';
import { ProductGrid } from '../components/products/ProductGrid';
import { MobileFilterDrawer } from '../components/products/MobileFilterDrawer';

export const ShopPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const filteredProducts = useAppSelector((state) => state.products.filteredItems);
  const filters = useAppSelector((state) => state.products.filters);

  // Sync URL query params and load live products
  useEffect(() => {
    dispatch(fetchLiveProducts());
    dispatch(fetchLiveCategories());

    const categoryParam = searchParams.get('category');
    const filterParam = searchParams.get('filter');
    const dealParam = searchParams.get('deal');

    if (categoryParam) {
      dispatch(setFilterCategory(categoryParam));
    }
    if (filterParam === 'new') {
      dispatch(setSortBy('newest'));
    }
    if (dealParam === '50off' || filterParam === 'deals') {
      dispatch(setSortBy('price-low'));
    }
  }, [searchParams, dispatch]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.brands.length > 0 ||
    filters.sizes.length > 0 ||
    filters.colors.length > 0 ||
    filters.minRating > 0 ||
    filters.inStockOnly ||
    filters.maxPrice < 600;

  return (
    <div className="space-y-6 pb-16">
      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer />

      {/* Page Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Explore All Products
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Showing <strong className="text-slate-800">{filteredProducts.length}</strong> items curated for modern lifestyle
          </p>
        </div>

        {/* Action Controls on Mobile & Tablet */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => dispatch(toggleFilterDrawer())}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#272561] text-white text-xs font-bold shadow-md shadow-indigo-950/20"
          >
            <SlidersHorizontal size={15} />
            <span>Filters ({hasActiveFilters ? 'Active' : 'All'})</span>
          </button>
        </div>
      </div>

      {/* Main Shop Layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Filter Sidebar (Desktop Only) */}
        <div className="hidden lg:block lg:col-span-3 sticky top-24">
          <FilterSidebar />
        </div>

        {/* Right Products Container */}
        <div className="lg:col-span-9 space-y-5">
          {/* Toolbar: Active Filters, Sort By, View Mode */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Active filter chips */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
                Active:
              </span>
              {filters.category !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#272561]">
                  Cat: {filters.category}
                  <button
                    onClick={() => dispatch(setFilterCategory('all'))}
                    className="hover:text-indigo-900"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}

              {filters.brands.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#272561]"
                >
                  {b}
                  <button
                    onClick={() => dispatch(toggleBrandFilter(b))}
                    className="hover:text-indigo-900"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}

              {filters.sizes.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#272561]"
                >
                  Size: {s}
                  <button
                    onClick={() => dispatch(toggleSizeFilter(s))}
                    className="hover:text-indigo-900"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}

              {hasActiveFilters && (
                <button
                  onClick={() => dispatch(resetFilters())}
                  className="text-xs text-rose-500 font-bold hover:underline ml-1"
                >
                  Clear All
                </button>
              )}

              {!hasActiveFilters && (
                <span className="text-xs text-slate-500">All Collections Active</span>
              )}
            </div>

            {/* Sort & View Mode */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <div className="flex items-center gap-2">
                <ArrowUpDown size={15} className="text-slate-400" />
                <select
                  value={filters.sortBy}
                  onChange={(e) => dispatch(setSortBy(e.target.value as any))}
                  className="text-xs font-bold text-slate-700 bg-slate-100 rounded-xl px-3 py-2 border-0 outline-none cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              {/* View Mode Toggle (Grid vs List) */}
              <div className="hidden sm:flex items-center bg-slate-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#272561] shadow-sm'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                  aria-label="Grid View"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-[#272561] shadow-sm'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                  aria-label="List View"
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <ProductGrid products={paginatedProducts} viewMode={viewMode} />

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-8">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                    currentPage === i + 1
                      ? 'bg-[#272561] text-white shadow-md shadow-indigo-950/20'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
