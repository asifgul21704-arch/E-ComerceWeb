import React from 'react';
import { useAppSelector } from '../../redux/hooks';
import { Category } from '../../types';

interface CategoryPillsProps {
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
  categories?: Category[];
  className?: string;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  activeCategory,
  onSelectCategory,
  categories: customCategories,
  className = '',
}) => {
  const storeCategories = useAppSelector((state) => state.products.categories);
  const categories = customCategories || storeCategories;

  return (
    <div className={`flex items-center gap-2 overflow-x-auto no-scrollbar py-1 ${className}`}>
      {categories.map((cat) => {
        const isSelected =
          activeCategory.toLowerCase() === cat.slug.toLowerCase() ||
          (activeCategory === 'all' && cat.slug === 'all') ||
          activeCategory.toLowerCase() === cat.name.toLowerCase();

        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.slug)}
            className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition-all duration-200 shadow-sm ${
              isSelected
                ? 'bg-[#272561] text-white shadow-md shadow-indigo-950/20 ring-2 ring-[#272561]/20 scale-100'
                : 'bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200/80'
            }`}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
};

