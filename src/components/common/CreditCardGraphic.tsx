import React from 'react';
import { motion } from 'motion/react';
import { CreditCard as CardIcon, ShieldCheck } from 'lucide-react';

interface CreditCardGraphicProps {
  cardHolder?: string;
  cardNumber?: string;
  expiryDate?: string;
  cardType?: 'mastercard' | 'visa' | 'amex';
  className?: string;
}

export const CreditCardGraphic: React.FC<CreditCardGraphicProps> = ({
  cardHolder = 'SAJIDOR RAHMAN',
  cardNumber = '1234 5678 9012 3456',
  expiryDate = '12/28',
  cardType = 'mastercard',
  className = '',
}) => {
  // Format card number to groups of 4
  const formattedNumber = cardNumber
    ? cardNumber.replace(/\s+/g, '').replace(/(\d{4})/g, '$1 ').trim()
    : '•••• •••• •••• ••••';

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.3 }}
      className={`relative w-full max-w-sm aspect-[1.586] rounded-2xl md:rounded-3xl p-6 text-white overflow-hidden shadow-xl shadow-indigo-950/20 bg-gradient-to-tr from-[#1E1B4B] via-[#2A276B] to-[#3B388D] ${className}`}
    >
      {/* Decorative background shapes & gradients */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none transform translate-x-12 -translate-y-12" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-purple-500/20 rounded-full blur-xl pointer-events-none transform -translate-x-8 translate-y-8" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/30 pointer-events-none" />

      {/* Decorative intersecting wire loops similar to reference image */}
      <div className="absolute -bottom-10 right-4 w-28 h-28 border border-white/10 rounded-full pointer-events-none" />
      <div className="absolute -bottom-6 right-10 w-24 h-24 border border-white/10 rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Card Header: Holder Name & Brand Logo */}
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] tracking-widest uppercase text-indigo-200/80 font-medium">
              Cardholder
            </span>
            <p className="text-xs md:text-sm font-bold tracking-wider uppercase text-white drop-shadow-sm">
              {cardHolder || 'VALUED CUSTOMER'}
            </p>
          </div>

          {/* Card Brand Badge */}
          {cardType === 'mastercard' ? (
            <div className="flex items-center -space-x-2">
              <div className="w-6 h-6 rounded-full bg-red-500 opacity-90 shadow-sm" />
              <div className="w-6 h-6 rounded-full bg-amber-400 opacity-90 shadow-sm" />
            </div>
          ) : cardType === 'visa' ? (
            <span className="text-base font-black italic tracking-wider text-white">
              VISA
            </span>
          ) : (
            <CardIcon className="w-6 h-6 text-indigo-200" />
          )}
        </div>

        {/* EMV Chip & Contactless */}
        <div className="flex items-center gap-3 my-auto pt-2">
          {/* Chip Graphic */}
          <div className="w-10 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 p-1 border border-amber-600/30 flex items-center justify-center shadow-inner">
            <div className="w-full h-full border border-amber-800/20 rounded-[3px] flex items-center justify-around">
              <div className="w-px h-full bg-amber-700/30" />
              <div className="w-px h-full bg-amber-700/30" />
            </div>
          </div>
          {/* Contactless symbol */}
          <svg
            className="w-4 h-4 text-indigo-200/70 rotate-90"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 2a10 10 0 0 1 10 10" />
            <path d="M12 6a6 6 0 0 1 6 6" />
            <path d="M12 10a2 2 0 0 1 2 2" />
          </svg>
        </div>

        {/* Card Number & Expiry */}
        <div className="space-y-1">
          <div className="text-base md:text-lg font-mono tracking-widest font-semibold text-white drop-shadow">
            {formattedNumber}
          </div>
          <div className="flex items-center justify-between text-[11px] text-indigo-200/90 font-mono">
            <span>VALID THRU: {expiryDate}</span>
            <div className="flex items-center gap-1 text-[10px] text-emerald-300 font-sans font-medium">
              <ShieldCheck size={12} />
              <span>Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
