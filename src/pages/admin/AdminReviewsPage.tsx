import React, { useState } from 'react';
import { MessageSquare, Star, CheckCircle2, Trash2, ShieldCheck, User } from 'lucide-react';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState([
    {
      id: 'rev-1',
      userName: 'Marcus Vance',
      productName: 'Apex Precision Chronograph Watch',
      rating: 5,
      date: '2026-08-15',
      comment: 'Incredible craftsmanship and weight. Looks much more expensive than it is. The sapphire glass is flawless.',
      status: 'approved',
    },
    {
      id: 'rev-2',
      userName: 'Elena Rostova',
      productName: 'Merino Wool Double-Breasted Coat',
      rating: 5,
      date: '2026-08-12',
      comment: 'The tailoring is impeccable. Fits true to size with room for layering. Warm and very comfortable.',
      status: 'approved',
    },
    {
      id: 'rev-3',
      userName: 'David K.',
      productName: 'Atelier Weekender Duffel Bag',
      rating: 4,
      date: '2026-08-08',
      comment: 'Great genuine leather feel and sturdy brass zippers. Ideal size for weekend trips.',
      status: 'approved',
    },
    {
      id: 'rev-4',
      userName: 'Sarah Jenkins',
      productName: 'Supima Cotton Crewneck Tee',
      rating: 5,
      date: '2026-08-01',
      comment: 'Softest t-shirt I own. Keeps its shape after multiple washes. Ordering more colors.',
      status: 'approved',
    },
  ]);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = (id: string) => {
    setReviews(
      reviews.map((r) =>
        r.id === id ? { ...r, status: r.status === 'approved' ? 'hidden' : 'approved' } : r
      )
    );
    showToast('Review visibility updated');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete review permanently?')) {
      setReviews(reviews.filter((r) => r.id !== id));
      showToast('Review deleted');
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-emerald-500 text-neutral-950 font-bold rounded-2xl shadow-xl flex items-center gap-2 text-xs">
          <CheckCircle2 size={16} /> {toastMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Customer Review Moderation</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Audit customer product feedback, verify authentic purchases, and moderate public visibility
          </p>
        </div>
      </div>

      <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-950/60">
              <tr>
                <th className="py-3.5 px-4">Reviewer</th>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Rating</th>
                <th className="py-3.5 px-4">Comment</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {reviews.map((r) => (
                <tr key={r.id} className="hover:bg-neutral-800/40 transition">
                  <td className="py-3.5 px-4 font-semibold text-white">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-neutral-800 flex items-center justify-center text-amber-400">
                        <User size={14} />
                      </div>
                      <div>
                        <div>{r.userName}</div>
                        <div className="text-[10px] text-neutral-500 font-mono">{r.date}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-neutral-200">{r.productName}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < r.rating ? 'currentColor' : 'none'}
                          className={i < r.rating ? 'text-amber-400' : 'text-neutral-700'}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-300 max-w-sm">"{r.comment}"</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        r.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleStatus(r.id)}
                        className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-200 rounded-lg transition"
                      >
                        {r.status === 'approved' ? 'Hide' : 'Approve'}
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 text-neutral-500 hover:text-rose-400 rounded-lg hover:bg-neutral-800 transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
