import React from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import ClientDashboard from './pages/ClientDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Landing from './pages/Landing.jsx';
import { PageLoading } from './components/UI.jsx';

function HomeRoute() {
  const { user, initializing } = useAuth();
  if (initializing) return <PageLoading message="Opening your workspace" />;
  if (!user) return <Landing />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
}

function NotFound() {
  return (
    <div className="page page-contained not-found-page">
      <div className="not-found-code">404</div>
      <div>
        <p className="eyebrow">Page not found</p>
        <h1>This cut ended up on the editing room floor.</h1>
        <p className="muted">The page may have moved, or the link may be incomplete.</p>
        <Link className="button button-primary" to="/">Back to EditDesk</Link>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const isLanding = location.pathname === '/' || location.pathname === '/welcome';
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/welcome" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<HomeRoute />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="client">
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/new"
            element={
              <ProtectedRoute role="client">
                <NewOrder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isLanding && (
        <footer className="footer"><span className="muted small">EditDesk — from brief to final cut.</span></footer>
      )}
    </div>
  );
}
