import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid,
  Shirt,
  Sparkles,
  Footprints,
  Activity,
  ShoppingBag,
  Watch,
  Glasses,
  Layers,
  LucideIcon,
} from 'lucide-react';
import { Category } from '../../types';

const iconMap: Record<string, LucideIcon> = {
  LayoutGrid,
  Shirt,
  Sparkles,
  Footprints,
  Activity,
  ShoppingBag,
  Watch,
  Glasses,
  Layers,
};

interface CategoryCardProps {
  category: Category;
  isActive?: boolean;
  onClick?: () => void;
  variant?: 'circle' | 'card';
  className?: string;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  isActive = false,
  onClick,
  variant = 'circle',
  className = '',
}) => {
  const IconComponent = iconMap[category.iconName] || LayoutGrid;

  if (variant === 'circle') {
    return (
      <Link
        to={category.slug === 'all' ? '/shop' : `/category/${category.slug}`}
        onClick={onClick}
        className={`flex flex-col items-center gap-2 group flex-shrink-0 cursor-pointer ${className}`}
      >
        <motion.div
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl md:rounded-3xl flex items-center justify-center transition-all duration-300 shadow-sm ${
            isActive
              ? 'bg-[#272561] text-white shadow-md shadow-indigo-950/20'
              : `${category.colorBg} group-hover:shadow-md group-hover:scale-105 border border-slate-100`
          }`}
        >
          <IconComponent
            size={24}
            className={`transition-transform group-hover:scale-110 ${
              isActive ? 'text-white' : ''
            }`}
          />
        </motion.div>
        <span
          className={`text-xs md:text-sm font-semibold tracking-tight text-center truncate max-w-[72px] md:max-w-[84px] ${
            isActive ? 'text-[#272561] font-bold' : 'text-slate-700 group-hover:text-[#272561]'
          }`}
        >
          {category.name}
        </span>
      </Link>
    );
  }

  // Card Variant with background image
  return (
    <Link
      to={category.slug === 'all' ? '/shop' : `/category/${category.slug}`}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl md:rounded-3xl p-5 aspect-[4/3] flex flex-col justify-between bg-slate-900 text-white shadow-sm hover:shadow-xl transition-all duration-300 ${className}`}
    >
      {category.image && (
        <img
          src={category.image}
          alt={category.name}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-60 group-hover:opacity-75 group-hover:scale-105 transition-all duration-500"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

      <div className="relative z-10 self-start">
        <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
          <IconComponent size={20} />
        </span>
      </div>

      <div className="relative z-10">
        <h4 className="text-lg md:text-xl font-bold tracking-tight text-white group-hover:translate-x-1 transition-transform">
          {category.name}
        </h4>
        <p className="text-xs text-slate-300 font-medium mt-0.5">
          {category.productCount}+ Products
        </p>
      </div>
    </Link>
  );
};
