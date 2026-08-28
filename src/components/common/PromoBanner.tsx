import React from 'react';
import { motion } from 'motion/react';
import { Percent, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PromoBannerProps {
  title?: string;
  subtitle?: string;
  discountBadge?: string;
  linkTo?: string;
  className?: string;
}

export const PromoBanner: React.FC<PromoBannerProps> = ({
  title = '50% OFF',
  subtitle = 'on all autumn collection & selected footwear',
  discountBadge = 'Special Deal',
  linkTo = '/shop?deal=50off',
  className = '',
}) => {
  return (
    <Link to={linkTo} className="block group">
      <motion.div
        whileHover={{ scale: 1.01, y: -2 }}
        transition={{ duration: 0.2 }}
        className={`relative overflow-hidden rounded-2xl bg-white border border-indigo-100/80 p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between gap-4 ${className}`}
      >
        {/* Subtle background glow */}
        <div className="absolute -left-12 -top-12 w-32 h-32 bg-indigo-50/70 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-0 bottom-0 w-24 h-24 bg-pink-50/50 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3.5">
          {/* Circular badge with percent icon matching reference screen */}
          <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#272561] flex-shrink-0 group-hover:bg-[#272561] group-hover:text-white transition-colors duration-300">
            <Percent size={20} className="stroke-[2.5]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-base md:text-lg font-bold text-slate-900 tracking-tight">
                {title}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                <Sparkles size={10} /> {discountBadge}
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-500 font-medium">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right arrow matching mobile reference */}
        <div className="relative z-10 w-9 h-9 rounded-full bg-slate-50 border border-slate-200/60 flex items-center justify-center text-slate-400 group-hover:bg-[#272561] group-hover:text-white group-hover:border-[#272561] transition-all duration-200 flex-shrink-0">
          <ChevronRight size={18} className="transform group-hover:translate-x-0.5 transition-transform" />
        </div>
      </motion.div>
    </Link>
  );
};
