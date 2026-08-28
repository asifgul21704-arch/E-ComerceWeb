import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, RotateCcw, Check, Star } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setFilterDrawerOpen } from '../../redux/slices/uiSlice';
import {
  setFilterCategory,
  setPriceRange,
  toggleBrandFilter,
  toggleSizeFilter,
  toggleColorFilter,
  setRatingFilter,
  toggleInStockOnly,
  resetFilters,
} from '../../redux/slices/productSlice';
import { CATEGORIES } from '../../data/mockData';

export const MobileFilterDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.isFilterDrawerOpen);
  const filters = useAppSelector((state) => state.products.filters);
  const filteredCount = useAppSelector((state) => state.products.filteredItems.length);
  const availableBrands = useAppSelector((state) => state.products.availableBrands);
  const availableSizes = useAppSelector((state) => state.products.availableSizes);
  const availableColors = useAppSelector((state) => state.products.availableColors);

  const closeDrawer = () => dispatch(setFilterDrawerOpen(false));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 transition-opacity"
          />

          {/* Slide-Up Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-white rounded-t-3xl z-50 flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-extrabold text-lg text-slate-900">
                Filters & Sorting
              </h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => dispatch(resetFilters())}
                  className="text-xs font-bold text-indigo-600 flex items-center gap-1"
                >
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  onClick={closeDrawer}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Category */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Category
                </h4>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const isSelected = filters.category === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => dispatch(setFilterCategory(cat.slug))}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-[#272561] text-white border-[#272561]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {cat.name} ({cat.productCount})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price */}
              <div>
                <div className="flex justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Max Price: ${filters.maxPrice}
                  </h4>
                </div>
                <input
                  type="range"
                  min="0"
                  max="600"
                  step="10"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    dispatch(setPriceRange([filters.minPrice, Number(e.target.value)]))
                  }
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none accent-[#272561]"
                />
              </div>

              {/* Sizes */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Size
                </h4>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const isSelected = filters.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => dispatch(toggleSizeFilter(size))}
                        className={`min-w-[38px] h-9 px-3 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-[#272561] text-white border-[#272561]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Color
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {availableColors.map((color) => {
                    const isSelected = filters.colors.includes(color.name);
                    return (
                      <button
                        key={color.name}
                        onClick={() => dispatch(toggleColorFilter(color.name))}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? 'border-[#272561] ring-2 ring-indigo-300' : 'border-slate-200'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {isSelected && (
                          <Check
                            size={14}
                            className={
                              ['#FFFFFF', '#F9FAFB', '#F3F4F6'].includes(color.hex)
                                ? 'text-slate-900'
                                : 'text-white'
                            }
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brands */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Brands
                </h4>
                <div className="flex flex-wrap gap-2">
                  {availableBrands.map((brand) => {
                    const isSelected = filters.brands.includes(brand);
                    return (
                      <button
                        key={brand}
                        onClick={() => dispatch(toggleBrandFilter(brand))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                          isSelected
                            ? 'bg-[#272561] text-white border-[#272561]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3">
              <button
                onClick={() => dispatch(resetFilters())}
                className="flex-1 py-3 rounded-full border border-slate-300 text-slate-700 font-bold text-sm bg-white"
              >
                Clear
              </button>
              <button
                onClick={closeDrawer}
                className="flex-2 py-3 rounded-full bg-[#272561] text-white font-bold text-sm shadow-md shadow-indigo-900/20"
              >
                Apply ({filteredCount} Items)
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
