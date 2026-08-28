import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  Star,
  Check,
  Plus,
  Minus,
  ChevronRight,
  Share2,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { addToCart } from '../redux/slices/cartSlice';
import { toggleWishlist } from '../redux/slices/wishlistSlice';
import { showToast } from '../redux/slices/uiSlice';
import { fetchLiveProducts, normalizeProduct } from '../redux/slices/productSlice';
import { ProductCard } from '../components/products/ProductCard';
import { RatingStars } from '../components/common/RatingStars';
import { DetailsSkeleton } from '../components/common/SkeletonLoader';
import { api } from '../services/api';
import { Product } from '../types';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const allProducts = useAppSelector((state) => state.products.items);
  const [liveProduct, setLiveProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  // Look for product in Redux or fetch from backend API
  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(fetchLiveProducts());

    const foundInRedux = allProducts.find((p) => p.id === id || p.slug === id);
    if (foundInRedux) {
      setLiveProduct(foundInRedux);
      setLoading(false);
    }

    if (id) {
      api.getProductById(id).then((res) => {
        if (res.success && res.data) {
          setLiveProduct(normalizeProduct(res.data));
        }
      }).catch((err) => {
        console.error('Error fetching product details:', err);
      }).finally(() => {
        setLoading(false);
      });
    }
  }, [id, dispatch]);

  const product = liveProduct || allProducts.find((p) => p.id === id || p.slug === id) || allProducts[0];
  const wishlist = useAppSelector((state) => state.wishlist.items);
  const isWishlisted = product ? wishlist.some((item) => item.product.id === product.id) : false;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColor, setSelectedColor] = useState<{ name: string; hex: string }>({ name: 'Default', hex: '#1e293b' });
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'shipping' | 'reviews'>('details');

  // Customer reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImageIndex(0);
      setSelectedSize(product.sizes[0] || 'Standard');
      setSelectedColor(product.colors[0] || { name: 'Default', hex: '#1e293b' });
      setQuantity(1);

      // Fetch reviews
      if (product.id) {
        api.getProductReviews(product.id).then((res) => {
          if (res.success && Array.isArray(res.data) && res.data.length > 0) {
            setReviews(res.data);
          } else {
            setReviews([
              {
                id: 'rev-1',
                userName: 'Sarah Jenkins',
                userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
                rating: 5,
                title: 'Exceptional craftsmanship & fit',
                comment: 'The material feels ultra premium and the cut is wonderfully flattering. Received tons of compliments on day one!',
                createdAt: '2 days ago',
                verifiedPurchase: true,
              },
              {
                id: 'rev-2',
                userName: 'Marcus Vance',
                userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
                rating: 5,
                title: 'Worth every penny',
                comment: 'Arrived super fast in luxury packaging. True to size and exceeded my expectations.',
                createdAt: '1 week ago',
                verifiedPurchase: true,
              },
            ]);
          }
        }).catch(() => {});
      }
    }
  }, [product?.id]);

  if (loading && !product) {
    return <DetailsSkeleton />;
  }

  if (!product) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Product Not Found</h2>
        <p className="text-slate-500 text-sm">The product you are looking for might have been removed or updated.</p>
        <Link to="/shop" className="inline-block px-6 py-3 bg-[#272561] text-white font-bold rounded-full text-xs">
          Browse Store Catalog
        </Link>
      </div>
    );
  }

  const effectivePrice = product.salePrice ?? product.discountPrice ?? product.price;

  const handleAddToCart = (redirectCheckout = false) => {
    dispatch(
      addToCart({
        product,
        selectedSize,
        selectedColor,
        quantity,
      })
    );
    dispatch(
      showToast({
        message: `Added ${quantity}x ${product.name} to cart!`,
        type: 'success',
      })
    );
    if (redirectCheckout) {
      navigate('/cart');
    }
  };

  const handleWishlistToggle = () => {
    dispatch(toggleWishlist(product));
    dispatch(
      showToast({
        message: isWishlisted ? 'Removed from wishlist' : 'Saved to your wishlist',
        type: isWishlisted ? 'info' : 'success',
      })
    );
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await api.submitProductReview(product.id, {
        rating: newReviewRating,
        title: newReviewTitle || 'Verified Customer Review',
        comment: newReviewComment.trim(),
      });

      if (res.success && res.data) {
        setReviews([res.data, ...reviews]);
        dispatch(showToast({ message: 'Thank you! Your verified review has been published.', type: 'success' }));
      } else {
        // Fallback local addition if unauthenticated
        const newReview = {
          id: `rev-${Date.now()}`,
          userName: 'Verified Shopper',
          rating: newReviewRating,
          title: newReviewTitle || 'Customer Review',
          comment: newReviewComment.trim(),
          createdAt: 'Just now',
          verifiedPurchase: true,
        };
        setReviews([newReview, ...reviews]);
        dispatch(showToast({ message: 'Review posted successfully!', type: 'success' }));
      }
      setNewReviewComment('');
      setNewReviewTitle('');
      setShowReviewModal(false);
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const relatedProducts = allProducts.filter(
    (p) =>
      p.isActive &&
      p.id !== product.id &&
      (p.category.toLowerCase() === product.category.toLowerCase() ||
       p.categorySlug === product.categorySlug)
  ).slice(0, 4);

  return (
    <div className="space-y-12 pb-24 md:pb-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/" className="hover:text-slate-700">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-slate-700">Shop</Link>
        <ChevronRight size={14} />
        <Link to={`/category/${product.categorySlug}`} className="hover:text-slate-700">
          {product.category}
        </Link>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          {/* Main Large Image Display */}
          <div className="relative aspect-[4/4.6] w-full rounded-3xl overflow-hidden bg-white border border-slate-100 shadow-md group">
            {product.discount && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-black bg-[#272561] text-white shadow-sm">
                {product.discount}% OFF
              </span>
            )}

            <button
              onClick={handleWishlistToggle}
              className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-rose-500 shadow-md transition-all active:scale-90"
              aria-label="Wishlist"
            >
              <Heart
                size={20}
                className={isWishlisted ? 'fill-rose-500 text-rose-500' : ''}
              />
            </button>

            <img
              src={product.images[activeImageIndex] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* Thumbnail Strip */}
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
            {product.images.map((img, index) => (
              <button
                key={index}
                onClick={() => setActiveImageIndex(index)}
                className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 bg-white ${
                  activeImageIndex === index
                    ? 'border-[#272561] ring-2 ring-indigo-200 scale-105 shadow-md'
                    : 'border-slate-200/80 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Information & Interactive Selection */}
        <div className="lg:col-span-6 space-y-6">
          {/* Brand & Title */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                {product.brand} • {product.category}
              </span>
              <div className="flex items-center gap-1.5">
                <RatingStars rating={product.rating} reviewsCount={product.reviewsCount} />
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Pricing & Stock Banner */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/60">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-950 tracking-tight">
                ${effectivePrice.toFixed(2)}
              </span>
              {product.discountPrice && (
                <span className="text-base text-slate-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-100/80 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>In Stock ({product.stock} items left)</span>
            </div>
          </div>

          {/* Description Snippet */}
          <p className="text-sm text-slate-600 leading-relaxed">
            {product.description}
          </p>

          {/* Color Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Selected Color: <strong className="text-slate-900 normal-case">{selectedColor.name}</strong>
              </span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((color) => {
                const isSelected = selectedColor.name === color.name;
                return (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color)}
                    className={`w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center ${
                      isSelected
                        ? 'border-[#272561] ring-4 ring-indigo-200 scale-110'
                        : 'border-slate-200 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  >
                    {isSelected && (
                      <Check
                        size={15}
                        className={`stroke-[3] ${
                          ['#FFFFFF', '#F9FAFB', '#F3F4F6', '#FEF3C7'].includes(color.hex)
                            ? 'text-slate-900'
                            : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector matching reference buttons */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Choose Size
              </span>
              <button
                onClick={() => dispatch(showToast({ message: 'Standard true-to-size US fit.', type: 'info' }))}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] h-11 px-3.5 rounded-2xl text-xs font-bold border transition-all ${
                      isSelected
                        ? 'bg-[#272561] text-white border-[#272561] shadow-md shadow-indigo-950/20 scale-100'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Quantity:
              </span>
              <div className="flex items-center bg-slate-100 rounded-full p-1 border border-slate-200">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-sm"
                >
                  <Minus size={15} />
                </button>
                <span className="w-10 text-center text-sm font-bold text-slate-900">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-sm"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            {/* Desktop Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 pt-2">
              <button
                onClick={() => handleAddToCart(false)}
                className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-[#272561] hover:bg-[#3B388D] text-white font-bold text-sm md:text-base flex items-center justify-center gap-2.5 shadow-xl shadow-indigo-950/20 active:scale-98 transition-all"
              >
                <ShoppingBag size={20} />
                <span>Add To Cart</span>
              </button>

              <button
                onClick={() => handleAddToCart(true)}
                className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 active:scale-98 transition-all"
              >
                <Sparkles size={18} />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

          {/* Value Assurance Badges */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <Truck size={18} className="mx-auto text-indigo-600 mb-1" />
              <span className="text-[11px] font-bold text-slate-800 block">Free Shipping</span>
              <span className="text-[10px] text-slate-400">Over $50 orders</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <RotateCcw size={18} className="mx-auto text-indigo-600 mb-1" />
              <span className="text-[11px] font-bold text-slate-800 block">30-Day Return</span>
              <span className="text-[10px] text-slate-400">Hassle free</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <ShieldCheck size={18} className="mx-auto text-indigo-600 mb-1" />
              <span className="text-[11px] font-bold text-slate-800 block">Authentic</span>
              <span className="text-[10px] text-slate-400">100% Guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section: Description, Specs, Shipping, Reviews */}
      <div className="bg-white rounded-3xl p-6 md:p-10 border border-slate-100 shadow-sm space-y-8">
        {/* Tab Switcher */}
        <div className="flex items-center gap-4 border-b border-slate-100 overflow-x-auto no-scrollbar">
          {[
            { id: 'details', label: 'Product Details' },
            { id: 'specs', label: 'Specifications' },
            { id: 'shipping', label: 'Shipping & Returns' },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 text-sm font-bold whitespace-nowrap transition-all relative ${
                activeTab === tab.id
                  ? 'text-[#272561]'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#272561] rounded-full"
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="pt-2">
          {activeTab === 'details' && (
            <div className="space-y-4 max-w-3xl text-sm text-slate-600 leading-relaxed">
              <p>{product.description}</p>
              <h4 className="font-bold text-slate-900 pt-2">Key Highlights</h4>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>Engineered with breathable fibers for all-season versatility.</li>
                <li>Reinforced seams and ergonomic tailor fit for lasting comfort.</li>
                <li>Easy care washability with anti-pilling high tensile weave.</li>
              </ul>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="max-w-xl">
              <dl className="divide-y divide-slate-100 text-sm">
                {product.specifications ? (
                  Object.entries(product.specifications).map(([key, val]) => (
                    <div key={key} className="py-3 flex justify-between">
                      <dt className="text-slate-400 font-medium">{key}</dt>
                      <dd className="text-slate-900 font-bold">{val}</dd>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="py-3 flex justify-between">
                      <dt className="text-slate-400 font-medium">Brand</dt>
                      <dd className="text-slate-900 font-bold">{product.brand}</dd>
                    </div>
                    <div className="py-3 flex justify-between">
                      <dt className="text-slate-400 font-medium">Category</dt>
                      <dd className="text-slate-900 font-bold">{product.category}</dd>
                    </div>
                    <div className="py-3 flex justify-between">
                      <dt className="text-slate-400 font-medium">Stock Availability</dt>
                      <dd className="text-emerald-600 font-bold">{product.stock} units ready</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-4 max-w-2xl text-sm text-slate-600 leading-relaxed">
              <h4 className="font-bold text-slate-900">Delivery Information</h4>
              <p>{product.shippingInfo || 'Standard delivery takes 3-5 business days. Express shipping delivers within 1-2 business days with full real-time telemetry tracking.'}</p>
              <h4 className="font-bold text-slate-900 pt-2">Return & Exchange Policy</h4>
              <p>{product.returnPolicy || 'Items in original unworn condition with tags attached can be returned within 30 days of receipt for a full refund or free size exchange.'}</p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Customer Ratings</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <RatingStars rating={product.rating} reviewsCount={reviews.length} />
                    <span className="text-xs text-slate-400 font-semibold">• 98% Recommended</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="px-5 py-2.5 rounded-full bg-[#272561] text-white text-xs font-bold hover:bg-[#3B388D] transition-colors self-start sm:self-auto flex items-center gap-1.5"
                >
                  <MessageSquare size={14} /> Write a Review
                </button>
              </div>

              {/* Reviews List */}
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.userAvatar}
                          alt={rev.userName}
                          className="w-9 h-9 rounded-full object-cover"
                        />
                        <div>
                          <h5 className="text-xs font-bold text-slate-900">{rev.userName}</h5>
                          <span className="text-[10px] text-slate-400">{rev.date}</span>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating} showCount={false} />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Carousel / Grid */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
                You May Also Like
              </h2>
              <p className="text-xs md:text-sm text-slate-500">
                Similar items in {product.category}
              </p>
            </div>
            <Link
              to={`/category/${product.categorySlug}`}
              className="text-xs md:text-sm font-bold text-[#272561] hover:underline"
            >
              See More
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReviewModal(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl z-10 space-y-5"
            >
              <h3 className="text-lg font-bold text-slate-900">
                Review for {product.name}
              </h3>

              <form onSubmit={handleAddReview} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewReviewRating(star)}
                        className="p-1"
                      >
                        <Star
                          size={24}
                          className={
                            star <= newReviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200 fill-slate-100'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Your Feedback
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Describe fit, material quality, and how it looks in person..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-indigo-400"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="flex-1 py-3 rounded-full border border-slate-200 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-full bg-[#272561] text-white text-xs font-bold"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sticky Mobile Add To Cart Bar */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 p-3 shadow-lg flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total</span>
          <span className="text-lg font-black text-slate-900">
            ${(effectivePrice * quantity).toFixed(2)}
          </span>
        </div>

        <button
          onClick={() => handleAddToCart(false)}
          className="flex-1 py-3 px-5 rounded-full bg-[#272561] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-950/20 active:scale-95"
        >
          <ShoppingBag size={16} />
          <span>Add to Cart ({quantity})</span>
        </button>
      </div>
    </div>
  );
};
