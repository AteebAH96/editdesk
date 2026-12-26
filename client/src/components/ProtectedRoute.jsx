import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PageLoading } from './UI.jsx';

// Guards a route: requires a signed-in user, and optionally a specific role.
export default function ProtectedRoute({ children, role }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <PageLoading message="Opening your workspace" />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}
