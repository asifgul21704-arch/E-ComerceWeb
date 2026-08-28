import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Truck,
  ShieldCheck,
  TrendingUp,
  Percent,
  CheckCircle,
  Star,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { setFilterCategory, fetchLiveProducts, fetchLiveCategories } from '../redux/slices/productSlice';
import { ProductCard } from '../components/products/ProductCard';
import { CategoryCard } from '../components/products/CategoryCard';
import { CategoryPills } from '../components/products/CategoryPills';
import { PromoBanner } from '../components/common/PromoBanner';
import { api } from '../services/api';

export const HomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [selectedHomeCat, setSelectedHomeCat] = useState('all');
  const [activeBanners, setActiveBanners] = useState<any[]>([]);

  const products = useAppSelector((state) => state.products.items);
  const categories = useAppSelector((state) => state.products.categories);

  useEffect(() => {
    dispatch(fetchLiveProducts());
    dispatch(fetchLiveCategories());

    // Fetch dynamic promotional banners
    api.getBanners().then((res) => {
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setActiveBanners(res.data);
      }
    }).catch((err) => console.error(err));
  }, [dispatch]);

  const activeProducts = products.filter((p) => p.isActive !== false);

  const popularProducts = activeProducts.filter((p) => {
    if (selectedHomeCat === 'all') return p.isFeatured || p.featured || p.isTrending || p.isBestseller;
    const catQuery = selectedHomeCat.toLowerCase().trim();
    return (
      (p.categorySlug && p.categorySlug.toLowerCase() === catQuery) ||
      p.category.toLowerCase() === catQuery ||
      p.category.toLowerCase().includes(catQuery)
    );
  });

  // Fallback to top products if category empty
  const displayPopular = popularProducts.length > 0
    ? popularProducts.slice(0, 8)
    : activeProducts.slice(0, 8);

  const newArrivals = activeProducts
    .filter((p) => p.isNewArrival || p.newArrival)
    .slice(0, 8);

  const displayNewArrivals = newArrivals.length > 0 ? newArrivals : activeProducts.slice(0, 8);

  const topBanner = activeBanners.length > 0 ? activeBanners[0] : null;

  return (
    <div className="space-y-12 md:space-y-16 pb-12">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E1B4B] via-[#272561] to-[#3B388D] text-white shadow-2xl shadow-indigo-950/20">
        {/* Background Decorative Blur Bubbles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-indigo-200 text-xs font-bold uppercase tracking-wider shadow-sm">
                <Sparkles size={14} className="text-amber-300" />
                <span>{topBanner?.badge || 'Autumn Collection 2026'}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span className="text-amber-300 font-extrabold">50% OFF</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
                {topBanner?.title || (
                  <>
                    Discover Your <br className="hidden sm:inline" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-indigo-200 to-white">
                      Signature Style
                    </span>
                  </>
                )}
              </h1>

              {/* Subheading */}
              <p className="text-sm sm:text-base md:text-lg text-indigo-100/90 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                {topBanner?.subtitle ||
                  'Premium fashion and everyday essentials delivered straight to your door. Handcrafted materials, timeless aesthetics, and effortless comfort.'}
              </p>

              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to={topBanner?.link || '/shop'}
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-[#272561] font-bold text-sm md:text-base shadow-xl hover:bg-indigo-50 hover:shadow-2xl transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  <ShoppingBag size={18} />
                  <span>{topBanner?.buttonText || 'Shop Now'}</span>
                  <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/shop?filter=deals"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm md:text-base border border-white/20 backdrop-blur-md transition-all flex items-center justify-center gap-2"
                >
                  <Percent size={18} className="text-amber-300" />
                  <span>Explore 50% Deals</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-indigo-200">
                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-amber-300" />
                  <span>Free Express Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400" />
                  <span>Verified 100% Authentic</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star size={16} className="fill-amber-400 text-amber-400" />
                  <span>4.9/5 Rating (12k+ Reviews)</span>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Image Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-sm sm:max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 bg-slate-800">
                <img
                  src={
                    topBanner?.image ||
                    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
                  }
                  alt="Autumn fashion model"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/80 via-transparent to-transparent pointer-events-none" />

                {/* Floating Discount Tag */}
                <div className="absolute top-4 left-4 p-3 rounded-2xl bg-white/90 backdrop-blur-md text-[#272561] shadow-lg flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#272561] text-white flex items-center justify-center font-black text-xs">
                    %
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Limited Time
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      50% OFF
                    </span>
                  </div>
                </div>

                {/* Floating Product Badge at Bottom */}
                {activeProducts.length > 0 && (
                  <div className="absolute bottom-4 inset-x-4 p-3.5 rounded-2xl bg-[#1E1B4B]/90 backdrop-blur-md text-white border border-white/20 shadow-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={activeProducts[0].images[0]}
                        alt={activeProducts[0].name}
                        className="w-11 h-11 rounded-xl object-cover"
                      />
                      <div>
                        <span className="text-xs font-bold text-white block line-clamp-1">
                          {activeProducts[0].name}
                        </span>
                        <span className="text-[11px] text-amber-300 font-semibold">
                          ${activeProducts[0].price.toFixed(2)}{' '}
                          {activeProducts[0].salePrice && (
                            <span className="line-through text-indigo-300">
                              ${(activeProducts[0].price * 1.5).toFixed(2)}
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                    <Link
                      to={`/product/${activeProducts[0].id}`}
                      className="w-8 h-8 rounded-full bg-white text-[#272561] flex items-center justify-center font-bold text-xs hover:scale-105 transition-transform shrink-0"
                    >
                      →
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-xs md:text-sm text-slate-500">
              Browse top trending collections & styles
            </p>
          </div>
          <Link
            to="/shop"
            className="text-xs md:text-sm font-bold text-[#272561] hover:text-indigo-600 flex items-center gap-1 transition-colors"
          >
            <span>See All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Mobile Horizontal Carousel & Desktop Grid */}
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-2 sm:grid sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {categories.filter(c => c.slug !== 'all').map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              isActive={selectedHomeCat === cat.slug}
              onClick={() => {
                setSelectedHomeCat(cat.slug);
                dispatch(setFilterCategory(cat.slug));
              }}
            />
          ))}
        </div>
      </section>

      {/* 3. PROMOTIONAL 50% BANNER */}
      <section>
        <PromoBanner
          title="50% OFF Flash Deals & Autumn Specials"
          subtitle="Apply code DISCOUNT50 on all premium jackets, coats, shoes & accessories."
          discountBadge="Limited Stock"
          linkTo="/shop?deal=50off"
        />
      </section>

      {/* 4. POPULAR COLLECTION (with Category Pills Filter) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Popular Collection
            </h2>
            <p className="text-xs md:text-sm text-slate-500">
              Hand-picked essentials loved by modern trendsetters ({displayPopular.length} items)
            </p>
          </div>

          {/* Category Filter Pills */}
          <CategoryPills
            activeCategory={selectedHomeCat}
            onSelectCategory={(slug) => setSelectedHomeCat(slug)}
          />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
          {displayPopular.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. NEW ARRIVALS & TRENDING SPLIT PROMO */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Banner 1 */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-10 flex flex-col justify-between aspect-[16/9] md:aspect-auto md:min-h-[280px]">
          <img
            src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80"
            alt="Handcrafted Leather Bags"
            className="absolute inset-0 w-full h-full object-cover opacity-45 hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent pointer-events-none" />

          <div className="relative z-10 space-y-2 max-w-xs">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              Luxury Handbags
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-white">
              Italian Leather Crossbody
            </h3>
            <p className="text-xs text-slate-300">
              Full-grain artisanal craftsmanship made for daily elegance.
            </p>
          </div>

          <div className="relative z-10 pt-4">
            <Link
              to="/category/bags"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 transition-colors shadow-md"
            >
              <span>Explore Bags</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Banner 2 */}
        <div className="relative overflow-hidden rounded-3xl bg-[#272561] text-white p-8 md:p-10 flex flex-col justify-between aspect-[16/9] md:aspect-auto md:min-h-[280px]">
          <img
            src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
            alt="Performance Footwear"
            className="absolute inset-0 w-full h-full object-cover opacity-45 hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1E1B4B]/90 via-[#272561]/40 to-transparent pointer-events-none" />

          <div className="relative z-10 space-y-2 max-w-xs">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-200">
              Footwear Pro
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-white">
              Athletic & Lifestyle Shoes
            </h3>
            <p className="text-xs text-indigo-100">
              Shock absorption cushioning for city miles and workouts.
            </p>
          </div>

          <div className="relative z-10 pt-4">
            <Link
              to="/category/shoes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#272561] text-xs font-bold hover:bg-indigo-50 transition-colors shadow-md"
            >
              <span>Shop Footwear</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. NEW ARRIVALS GRID */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              New Arrivals
            </h2>
            <p className="text-xs md:text-sm text-slate-500">
              Fresh additions updated weekly ({displayNewArrivals.length} items)
            </p>
          </div>
          <Link
            to="/shop?filter=new"
            className="text-xs md:text-sm font-bold text-[#272561] hover:text-indigo-600 flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
          {displayNewArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

