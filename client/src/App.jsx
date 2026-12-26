import React from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ClientDashboard from './pages/ClientDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Landing from './pages/Landing.jsx';

function RoleHome() {
  const { user, initializing } = useAuth();
  if (initializing) return <div className="page page-contained"><div className="page-intro"><p className="eyebrow">EditDesk</p><h1>Opening your workspace</h1></div></div>;
  if (!user) return <Navigate to="/login" replace />;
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
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/welcome" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <RoleHome />
              </ProtectedRoute>
            }
          />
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
      {location.pathname !== '/welcome' && (
        <footer className="footer"><span className="muted small">EditDesk — from brief to final cut.</span></footer>
      )}
    </div>
  );
}
