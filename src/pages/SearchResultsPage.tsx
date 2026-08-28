import React, { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ChevronRight, Sparkles, SlidersHorizontal } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { setSearchQuery, fetchLiveProducts } from '../redux/slices/productSlice';
import { ProductGrid } from '../components/products/ProductGrid';
import { EmptyState } from '../components/common/EmptyState';

export const SearchResultsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const filteredProducts = useAppSelector((state) => state.products.filteredItems);
  const recentSearches = useAppSelector((state) => state.products.recentSearches);

  useEffect(() => {
    dispatch(fetchLiveProducts());
    if (query) {
      dispatch(setSearchQuery(query));
    }
  }, [query, dispatch]);

  return (
    <div className="space-y-8 pb-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/" className="hover:text-slate-700">Home</Link>
        <ChevronRight size={14} />
        <span className="text-slate-500">Search</span>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold">"{query}"</span>
      </nav>

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Search size={14} /> Search Results
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Results for <span className="text-[#272561]">"{query}"</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Found <strong className="text-slate-800">{filteredProducts.length}</strong> matching products
          </p>
        </div>

        <Link
          to="/shop"
          className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors self-start sm:self-auto"
        >
          View Full Catalog
        </Link>
      </div>

      {/* Suggested Tags */}
      {recentSearches.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Popular Searches:
          </span>
          {recentSearches.map((term, i) => (
            <Link
              key={i}
              to={`/search?q=${encodeURIComponent(term)}`}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-indigo-50 hover:text-[#272561] border border-slate-200/80 text-xs font-semibold text-slate-600 transition-colors"
            >
              {term}
            </Link>
          ))}
        </div>
      )}

      {/* Results Grid */}
      {filteredProducts.length > 0 ? (
        <ProductGrid products={filteredProducts} />
      ) : (
        <EmptyState
          icon={Search}
          title="No Results Found"
          description={`We couldn't find any products matching "${query}". Try searching for categories like "Coat", "Shoes", "Bags", or "Lacoste".`}
          actionText="Browse Top Products"
          actionLink="/shop"
        />
      )}
    </div>
  );
};
