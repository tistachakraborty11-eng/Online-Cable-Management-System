import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function CustomerSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { icon: '🏠', label: 'Dashboard', path: '/dashboard' },
    { icon: '👤', label: 'My Profile', path: '/profile' },
    { icon: '📡', label: 'Cable Packages', path: '/packages' },
    { icon: '📋', label: 'My Subscriptions', path: '/subscriptions' },
    { icon: '💳', label: 'Make Payment', path: '/payment' },
    { icon: '📜', label: 'Payment History', path: '/payment-history' },
    { icon: '📢', label: 'Complaints', path: '/complaints' },
    { icon: '🔔', label: 'Notifications', path: '/notifications' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span style={{ fontSize: 22 }}>📡</span>
        <span>OC<span>MS</span></span>
      </div>
      <div className="sidebar-user">
        <div className="sidebar-user-name">{user?.full_name}</div>
        <div className="sidebar-user-role">{user?.role}</div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.path}
            className={`sidebar-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="sidebar-nav-item" onClick={handleLogout} style={{ color: '#fca5a5' }}>
          <span className="nav-icon">🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
}

function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { icon: '📊', label: 'Dashboard', path: '/admin/dashboard' },
    { icon: '👥', label: 'Manage Customers', path: '/admin/customers' },
    { icon: '📡', label: 'Manage Packages', path: '/admin/packages' },
    { icon: '📋', label: 'Subscriptions', path: '/admin/subscriptions' },
    { icon: '💳', label: 'Payments', path: '/admin/payments' },
    { icon: '📢', label: 'Complaints', path: '/admin/complaints' },
    { icon: '📈', label: 'Reports', path: '/admin/reports' },
    { icon: '🔔', label: 'Notifications', path: '/admin/notifications' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span style={{ fontSize: 22 }}>📡</span>
        <span>OC<span>MS</span></span>
      </div>
      <div className="sidebar-user">
        <div className="sidebar-user-name">{user?.full_name}</div>
        <div className="sidebar-user-role">Administrator</div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.path}
            className={`sidebar-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="sidebar-nav-item" onClick={handleLogout} style={{ color: '#fca5a5' }}>
          <span className="nav-icon">🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
}

export function CustomerLayout({ children, title }) {
  return (
    <div className="dashboard-layout">
      <CustomerSidebar />
      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-actions">
            <span style={{ fontSize: 13, color: '#64748b' }}>Online Cable Management System</span>
          </div>
        </div>
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}

export function AdminLayout({ children, title }) {
  return (
    <div className="dashboard-layout">
      <AdminSidebar />
      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-actions">
            <span style={{ fontSize: 13, color: '#64748b' }}>Admin Panel</span>
          </div>
        </div>
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}
