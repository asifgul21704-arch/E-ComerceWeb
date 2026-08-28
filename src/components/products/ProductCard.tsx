import React from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Plus, Eye, Check, Star } from 'lucide-react';
import { Product } from '../../types';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { toggleWishlist } from '../../redux/slices/wishlistSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { openQuickView, showToast } from '../../redux/slices/uiSlice';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  className = '',
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const wishlist = useAppSelector((state) => state.wishlist.items);
  const isWishlisted = wishlist.some((item) => item.product.id === product.id);

  const effectivePrice = product.discountPrice ?? product.price;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
    dispatch(
      showToast({
        message: isWishlisted
          ? `Removed ${product.name} from wishlist`
          : `Saved ${product.name} to wishlist`,
        type: isWishlisted ? 'info' : 'success',
      })
    );
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes[0] || 'Standard';
    const defaultColor = product.colors[0] || { name: 'Default', hex: '#000000' };

    dispatch(
      addToCart({
        product,
        selectedSize: defaultSize,
        selectedColor: defaultColor,
        quantity: 1,
      })
    );
    dispatch(
      showToast({
        message: `Added ${product.name} to cart!`,
        type: 'success',
      })
    );
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(openQuickView(product));
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`group relative bg-white rounded-2xl md:rounded-3xl p-3 md:p-4 border border-slate-100/90 shadow-sm hover:shadow-xl hover:shadow-indigo-950/5 transition-all duration-300 flex flex-col justify-between ${className}`}
    >
      {/* Top Image Container */}
      <div className="relative w-full aspect-[4/4.5] md:aspect-[4/4.8] rounded-xl md:rounded-2xl overflow-hidden bg-slate-50 mb-3">
        {/* Discount Badge matching reference */}
        {product.discount && product.discount > 0 && (
          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-extrabold tracking-tight bg-white/90 backdrop-blur-sm text-[#272561] shadow-sm">
            {product.discount}% OFF
          </span>
        )}

        {/* Wishlist Heart Button */}
        <button
          onClick={handleWishlistClick}
          aria-label="Add to wishlist"
          className="absolute top-2.5 right-2.5 z-10 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-rose-500 shadow-sm transition-transform active:scale-90 hover:scale-110"
        >
          <Heart
            size={16}
            className={`transition-colors ${
              isWishlisted
                ? 'fill-rose-500 text-rose-500'
                : 'text-slate-600'
            }`}
          />
        </button>

        {/* Main Product Image */}
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Desktop Quick View Overlay Button */}
        <button
          onClick={handleQuickView}
          className="hidden md:flex absolute inset-x-4 bottom-3 z-10 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold items-center justify-center gap-1.5 shadow-md opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200"
        >
          <Eye size={14} /> Quick View
        </button>
      </div>

      {/* Product Information */}
      <div className="space-y-1.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-1">
            <span className="truncate max-w-[65%]">{product.category}</span>
            <div className="flex items-center gap-1 text-amber-500 font-semibold text-[11px]">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${product.id}`}
            className="block text-xs md:text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-[#272561] transition-colors"
          >
            {product.name}
          </Link>
        </div>

        {/* Bottom Price & Add to Cart button matching reference */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-50">
          <div className="flex flex-col">
            <span className="text-sm md:text-base font-extrabold text-slate-950 tracking-tight">
              ${effectivePrice.toFixed(2)}
            </span>
            {product.discountPrice && (
              <span className="text-[11px] text-slate-400 line-through -mt-0.5">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Plus / Add Button matching the reference mobile card */}
          <button
            onClick={handleQuickAdd}
            aria-label="Add to cart"
            className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-indigo-50/80 hover:bg-[#272561] text-[#272561] hover:text-white flex items-center justify-center transition-all duration-200 active:scale-95 shadow-sm"
          >
            <Plus size={16} className="stroke-[2.5]" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
