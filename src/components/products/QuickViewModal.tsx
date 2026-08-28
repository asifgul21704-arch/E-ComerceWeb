import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, Star, ShoppingBag, Check, ShieldCheck, Truck, Plus, Minus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { closeQuickView, showToast } from '../../redux/slices/uiSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlist } from '../../redux/slices/wishlistSlice';
import { Link } from 'react-router-dom';

export const QuickViewModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.isQuickViewOpen);
  const product = useAppSelector((state) => state.ui.quickViewProduct);
  const wishlist = useAppSelector((state) => state.wishlist.items);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<{ name: string; hex: string } | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedImage(0);
      setSelectedSize(product.sizes[0] || 'Standard');
      setSelectedColor(product.colors[0] || { name: 'Default', hex: '#000000' });
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const isWishlisted = wishlist.some((item) => item.product.id === product.id);
  const effectivePrice = product.discountPrice ?? product.price;

  const handleAddToCart = () => {
    if (!selectedColor) return;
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
    dispatch(closeQuickView());
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product));
    dispatch(
      showToast({
        message: isWishlisted ? `Removed from wishlist` : `Added to wishlist`,
        type: isWishlisted ? 'info' : 'success',
      })
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(closeQuickView())}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 my-8"
          >
            {/* Close Button */}
            <button
              onClick={() => dispatch(closeQuickView())}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-100/80 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Left Gallery */}
              <div className="p-6 bg-slate-50 flex flex-col justify-between">
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-white mb-4 border border-slate-100 shadow-inner">
                  {product.discount && (
                    <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#272561] text-white">
                      {product.discount}% OFF
                    </span>
                  )}
                  <img
                    src={product.images[selectedImage] || product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                {/* Thumbnails */}
                {product.images.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
                    {product.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                          selectedImage === idx
                            ? 'border-[#272561] scale-105 shadow-sm'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Product Details & Actions */}
              <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      {product.brand} • {product.category}
                    </span>
                    <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                      <Star size={14} className="fill-amber-400 text-amber-400" />
                      <span>{product.rating.toFixed(1)}</span>
                      <span className="text-slate-400 font-normal">({product.reviewsCount})</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-extrabold text-slate-900 mb-2">
                    {product.name}
                  </h3>

                  {/* Price */}
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="text-2xl font-black text-slate-950">
                      ${effectivePrice.toFixed(2)}
                    </span>
                    {product.discountPrice && (
                      <span className="text-sm text-slate-400 line-through">
                        ${product.price.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                    {product.description}
                  </p>

                  {/* Color Selector */}
                  <div className="mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Color: <strong className="text-slate-800 normal-case">{selectedColor?.name}</strong>
                    </span>
                    <div className="flex gap-2.5">
                      {product.colors.map((c) => {
                        const isSelected = selectedColor?.name === c.name;
                        return (
                          <button
                            key={c.name}
                            onClick={() => setSelectedColor(c)}
                            className={`w-8 h-8 rounded-full border-2 transition-transform flex items-center justify-center ${
                              isSelected ? 'border-[#272561] ring-2 ring-indigo-200 scale-105' : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          >
                            {isSelected && (
                              <Check
                                size={14}
                                className={['#FFFFFF', '#F9FAFB', '#F3F4F6'].includes(c.hex) ? 'text-slate-900' : 'text-white'}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size Selector matching reference buttons */}
                  <div className="mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Choose Size
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((sz) => {
                        const isSelected = selectedSize === sz;
                        return (
                          <button
                            key={sz}
                            onClick={() => setSelectedSize(sz)}
                            className={`min-w-[42px] h-10 px-3 rounded-xl text-xs font-bold border transition-all ${
                              isSelected
                                ? 'bg-[#272561] text-white border-[#272561] shadow-md shadow-indigo-950/20'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-4 pt-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Quantity:
                    </span>
                    <div className="flex items-center bg-slate-100 rounded-full p-1 border border-slate-200">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-sm"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-sm"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button
                    onClick={handleToggleWishlist}
                    className={`p-3 rounded-2xl border flex items-center justify-center transition-colors ${
                      isWishlisted
                        ? 'border-rose-200 bg-rose-50 text-rose-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Heart size={20} className={isWishlisted ? 'fill-rose-500' : ''} />
                  </button>

                  <button
                    onClick={handleAddToCart}
                    className="flex-1 py-3.5 px-6 rounded-2xl bg-[#272561] hover:bg-[#3B388D] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/20 transition-all active:scale-98"
                  >
                    <ShoppingBag size={18} />
                    <span>Add To Cart</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
