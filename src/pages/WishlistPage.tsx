import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { clearWishlist } from '../redux/slices/wishlistSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/uiSlice';
import { ProductCard } from '../components/products/ProductCard';
import { EmptyState } from '../components/common/EmptyState';

export const WishlistPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector((state) => state.wishlist.items);

  const handleAddAllToCart = () => {
    wishlistItems.forEach((item) => {
      dispatch(
        addToCart({
          product: item.product,
          selectedSize: item.product.sizes[0] || 'Standard',
          selectedColor: item.product.colors[0] || { name: 'Default', hex: '#000' },
          quantity: 1,
        })
      );
    });
    dispatch(showToast({ message: `Added ${wishlistItems.length} items to cart!`, type: 'success' }));
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="py-12">
        <EmptyState
          icon={Heart}
          title="Your Wishlist is Empty"
          description="Save your favorite pieces by clicking the heart icon on any product card."
          actionText="Discover Trending Items"
          actionLink="/shop"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-500 text-xs font-bold uppercase tracking-wider mb-1">
            <Heart size={14} className="fill-rose-500" /> Saved Items
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Wishlist ({wishlistItems.length})
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Keep track of items you love and move them to your bag anytime.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              dispatch(clearWishlist());
              dispatch(showToast({ message: 'Cleared wishlist', type: 'info' }));
            }}
            className="px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Clear All
          </button>

          <button
            onClick={handleAddAllToCart}
            className="px-5 py-2.5 rounded-full bg-[#272561] text-white text-xs font-bold hover:bg-[#3B388D] transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-950/20"
          >
            <ShoppingBag size={14} /> Add All To Cart
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
        {wishlistItems.map((item) => (
          <ProductCard key={item.product.id} product={item.product} />
        ))}
      </div>
    </div>
  );
};
