import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAppSelector } from '../../redux/hooks';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

interface Props {
  children?: React.ReactNode;
}

export const AdminProtectedRoute: React.FC<Props> = ({ children }) => {
  const { isAuthenticated, profile } = useAppSelector((state) => state.user);
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`/admin/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  // If logged in as customer, strictly forbid access to admin panel
  if (profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-neutral-900 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-neutral-800 border border-neutral-700 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 bg-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldAlert size={36} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Access Denied</h1>
          <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
            You do not have administrator permissions to access this area. Your current account (<span className="text-neutral-200 font-medium">{profile.email}</span>) has the <span className="text-amber-400 font-mono font-semibold">customer</span> role.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/admin/login"
              className="flex-1 py-3 px-4 rounded-xl bg-neutral-700 hover:bg-neutral-600 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              <ArrowLeft size={16} /> Admin Sign In
            </Link>
            <Link
              to="/"
              className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              <Home size={16} /> Customer Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children ? <>{children}</> : null;
};
