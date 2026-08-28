import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchLiveProducts, fetchLiveCategories } from '../redux/slices/productSlice';
import { ProductCard } from '../components/products/ProductCard';
import { EmptyState } from '../components/common/EmptyState';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();

  const allProducts = useAppSelector((state) => state.products.items);
  const categories = useAppSelector((state) => state.products.categories);

  useEffect(() => {
    dispatch(fetchLiveProducts());
    dispatch(fetchLiveCategories());
  }, [dispatch, slug]);

  const currentCategory = categories.find(
    (c) =>
      c.slug.toLowerCase() === slug?.toLowerCase() ||
      c.name.toLowerCase() === slug?.toLowerCase()
  ) || {
    id: slug || 'cat-custom',
    name: (slug || 'Category').charAt(0).toUpperCase() + (slug || 'Category').slice(1),
    slug: slug || 'custom',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
    description: `Discover our premium selection of ${slug} designed for modern performance and timeless style.`,
  };

  const categoryProducts = allProducts.filter((p) => {
    if (!p.isActive) return false;
    const catQuery = (slug || '').toLowerCase().trim();
    return (
      (p.categorySlug && p.categorySlug.toLowerCase() === catQuery) ||
      p.category.toLowerCase() === catQuery ||
      p.category.toLowerCase().includes(catQuery) ||
      (currentCategory.name && p.category.toLowerCase() === currentCategory.name.toLowerCase())
    );
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/" className="hover:text-slate-700">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-slate-700">Shop</Link>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold">{currentCategory.name}</span>
      </nav>

      {/* Category Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1E1B4B] to-[#272561] text-white p-8 md:p-12 shadow-xl">
        <div className="relative z-10 max-w-xl space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-bold uppercase tracking-wider">
            Curated Department
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            {currentCategory.name}
          </h1>
          <p className="text-sm md:text-base text-indigo-100/90 leading-relaxed">
            {currentCategory.description ||
              `Discover our premium selection of ${currentCategory.name.toLowerCase()} designed for modern performance, all-day comfort, and effortless elegance.`}
          </p>
        </div>

        {currentCategory.image && (
          <img
            src={currentCategory.image}
            alt={currentCategory.name}
            className="absolute right-0 top-0 bottom-0 w-1/3 object-cover opacity-30 mix-blend-overlay hidden md:block"
          />
        )}
      </div>

      {/* Other Category Quick Chips */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
        {categories.filter(c => c.slug !== 'all').map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.slug}`}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              cat.slug === slug || cat.name.toLowerCase() === slug?.toLowerCase()
                ? 'bg-[#272561] text-white shadow-md'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Product List */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            {categoryProducts.length} Items in {currentCategory.name}
          </h2>
          <Link
            to="/shop"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Back to All Shop
          </Link>
        </div>

        {categoryProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
            {categoryProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Items Yet"
            description={`We are currently restocking our ${currentCategory.name} department. Check back soon or browse our other top collections.`}
            actionText="Browse All Products"
            actionLink="/shop"
          />
        )}
      </div>
    </div>
  );
};

