import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  actionLink?: string;
  onActionClick?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = ShoppingBag,
  title,
  description,
  actionText = 'Start Shopping',
  actionLink = '/shop',
  onActionClick,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-3xl bg-white border border-slate-100 shadow-sm max-w-lg mx-auto ${className}`}
    >
      <div className="w-20 h-20 rounded-2xl bg-indigo-50/80 text-[#272561] flex items-center justify-center mb-5 shadow-inner">
        <Icon size={38} className="stroke-[1.75]" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && (
        actionLink ? (
          <Link
            to={actionLink}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#272561] text-white font-semibold text-sm hover:bg-[#3B388D] transition-colors shadow-md shadow-indigo-900/10"
          >
            {actionText}
          </Link>
        ) : (
          <button
            onClick={onActionClick}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#272561] text-white font-semibold text-sm hover:bg-[#3B388D] transition-colors shadow-md shadow-indigo-900/10"
          >
            {actionText}
          </button>
        )
      )}
    </motion.div>
  );
};
