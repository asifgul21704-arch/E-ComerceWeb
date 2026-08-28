import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm animate-pulse flex flex-col justify-between">
      <div className="w-full aspect-[4/5] bg-slate-200 rounded-xl mb-3" />
      <div className="space-y-2">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-100 rounded w-1/2" />
        <div className="flex justify-between items-center pt-2">
          <div className="h-5 bg-slate-200 rounded w-1/3" />
          <div className="w-8 h-8 bg-slate-200 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
};

export const DetailsSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 animate-pulse py-8">
      <div className="lg:col-span-6 space-y-4">
        <div className="w-full aspect-square bg-slate-200 rounded-3xl" />
        <div className="flex gap-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="w-20 h-20 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="lg:col-span-6 space-y-6">
        <div className="h-8 bg-slate-200 rounded w-3/4" />
        <div className="h-5 bg-slate-200 rounded w-1/3" />
        <div className="h-10 bg-slate-200 rounded w-1/2" />
        <div className="h-24 bg-slate-100 rounded-2xl" />
        <div className="space-y-3">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="w-12 h-10 bg-slate-200 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="h-14 bg-slate-200 rounded-2xl" />
      </div>
    </div>
  );
};
