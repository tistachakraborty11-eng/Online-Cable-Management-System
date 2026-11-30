import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';
import './styles/landing.css';
import './styles/additional.css';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerProfile from './pages/customer/CustomerProfile';
import CablePackages from './pages/customer/CablePackages';
import MySubscriptions from './pages/customer/MySubscriptions';
import PaymentPage from './pages/customer/PaymentPage';
import PaymentHistory from './pages/customer/PaymentHistory';
import Complaints from './pages/customer/Complaints';
import CustomerNotifications from './pages/customer/CustomerNotifications';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCustomers from './pages/admin/ManageCustomers';
import ManagePackages from './pages/admin/ManagePackages';
import ManageSubscriptions from './pages/admin/ManageSubscriptions';
import ManagePayments from './pages/admin/ManagePayments';
import ManageComplaints from './pages/admin/ManageComplaints';
import Reports from './pages/admin/Reports';
import AdminNotifications from './pages/admin/AdminNotifications';

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Loading OCMS...</p>
    </div>
  );
}

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
  }
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute role="customer"><CustomerProfile /></ProtectedRoute>} />
      <Route path="/packages" element={<ProtectedRoute role="customer"><CablePackages /></ProtectedRoute>} />
      <Route path="/subscriptions" element={<ProtectedRoute role="customer"><MySubscriptions /></ProtectedRoute>} />
      <Route path="/payment" element={<ProtectedRoute role="customer"><PaymentPage /></ProtectedRoute>} />
      <Route path="/payment-history" element={<ProtectedRoute role="customer"><PaymentHistory /></ProtectedRoute>} />
      <Route path="/complaints" element={<ProtectedRoute role="customer"><Complaints /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute role="customer"><CustomerNotifications /></ProtectedRoute>} />
      <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/customers" element={<ProtectedRoute role="admin"><ManageCustomers /></ProtectedRoute>} />
      <Route path="/admin/packages" element={<ProtectedRoute role="admin"><ManagePackages /></ProtectedRoute>} />
      <Route path="/admin/subscriptions" element={<ProtectedRoute role="admin"><ManageSubscriptions /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute role="admin"><ManagePayments /></ProtectedRoute>} />
      <Route path="/admin/complaints" element={<ProtectedRoute role="admin"><ManageComplaints /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute role="admin"><Reports /></ProtectedRoute>} />
      <Route path="/admin/notifications" element={<ProtectedRoute role="admin"><AdminNotifications /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
