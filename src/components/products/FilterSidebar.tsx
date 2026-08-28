import React from 'react';
import { Star, Check, RotateCcw, Filter } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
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

export const FilterSidebar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.products.filters);
  const availableBrands = useAppSelector((state) => state.products.availableBrands);
  const availableSizes = useAppSelector((state) => state.products.availableSizes);
  const availableColors = useAppSelector((state) => state.products.availableColors);

  return (
    <aside className={`bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-[#272561]">
          <Filter size={18} className="stroke-[2.5]" />
          <h3 className="font-bold text-base text-slate-900">Filters</h3>
        </div>
        <button
          onClick={() => dispatch(resetFilters())}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {/* Categories */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Category
        </h4>
        <div className="space-y-1.5">
          {CATEGORIES.map((cat) => {
            const isSelected = filters.category === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => dispatch(setFilterCategory(cat.slug))}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isSelected
                    ? 'bg-[#272561] text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {cat.productCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Price Range
          </h4>
          <span className="text-xs font-bold text-[#272561] bg-indigo-50 px-2 py-0.5 rounded-lg">
            ${filters.minPrice} - ${filters.maxPrice}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="600"
          step="10"
          value={filters.maxPrice}
          onChange={(e) => dispatch(setPriceRange([filters.minPrice, Number(e.target.value)]))}
          className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#272561]"
        />
        <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
          <span>$0</span>
          <span>$300</span>
          <span>$600+</span>
        </div>
      </div>

      {/* Sizes */}
      <div className="pt-2 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Sizes
        </h4>
        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => {
            const isSelected = filters.sizes.includes(size);
            return (
              <button
                key={size}
                onClick={() => dispatch(toggleSizeFilter(size))}
                className={`min-w-[38px] h-9 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                  isSelected
                    ? 'bg-[#272561] text-white border-[#272561] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colors Swatches */}
      <div className="pt-2 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Colors
        </h4>
        <div className="flex flex-wrap gap-2.5">
          {availableColors.map((color) => {
            const isSelected = filters.colors.includes(color.name);
            return (
              <button
                key={color.name}
                onClick={() => dispatch(toggleColorFilter(color.name))}
                title={color.name}
                className={`w-7 h-7 rounded-full border-2 transition-transform relative flex items-center justify-center ${
                  isSelected
                    ? 'scale-110 border-[#272561] ring-2 ring-indigo-300'
                    : 'border-slate-200 hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
              >
                {isSelected && (
                  <Check
                    size={13}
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

      {/* Brands */}
      <div className="pt-2 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Brands
        </h4>
        <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
          {availableBrands.map((brand) => {
            const isChecked = filters.brands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-slate-900 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => dispatch(toggleBrandFilter(brand))}
                  className="w-4 h-4 rounded border-slate-300 text-[#272561] focus:ring-indigo-500 rounded-md"
                />
                <span className={isChecked ? 'font-bold text-slate-900' : ''}>
                  {brand}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div className="pt-2 border-t border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Customer Rating
        </h4>
        <div className="space-y-1.5">
          {[4, 3, 2].map((stars) => {
            const isSelected = filters.minRating === stars;
            return (
              <button
                key={stars}
                onClick={() => dispatch(setRatingFilter(isSelected ? 0 : stars))}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  isSelected ? 'bg-indigo-50 text-[#272561] font-bold' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400" />
                  ))}
                  <span className="text-slate-600 ml-1 font-semibold">{stars}.0 & Up</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* In Stock Only Switch */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">In Stock Only</span>
        <button
          onClick={() => dispatch(toggleInStockOnly())}
          className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
            filters.inStockOnly ? 'bg-[#272561]' : 'bg-slate-200'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white transition-transform ${
              filters.inStockOnly ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </aside>
  );
};
