import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/redux';
import { isAdmin } from '../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAdmin = false 
}) => {
  const { currentUser, isLoggedIn } = useAppSelector((state) => state.user);

  // If not logged in, redirect to login
  if (!isLoggedIn || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  // If admin required but user is not admin, redirect to home
  if (requireAdmin && !isAdmin(currentUser)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
