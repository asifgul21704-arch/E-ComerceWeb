import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../redux/hooks';

interface Props {
  children?: React.ReactNode;
}

export const CustomerProtectedRoute: React.FC<Props> = ({ children }) => {
  const { isAuthenticated } = useAppSelector((state) => state.user);
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login with reason & return path
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}&msg=auth_required`}
        replace
      />
    );
  }

  return children ? <>{children}</> : null;
};
