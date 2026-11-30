import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { dashboardAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function CustomerDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getCustomerDashboard(token)
      .then(res => { if (res.success) setData(res.dashboard); })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <CustomerLayout title="Dashboard"><div style={{ textAlign: 'center', paddingTop: 60 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div></CustomerLayout>;

  const { activeSub, lastPayment, pendingComplaints, unreadNotifications, totalSubscriptions } = data || {};

  return (
    <CustomerLayout title="Customer Dashboard">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Welcome back, {user?.full_name}! 👋</h2>
        <p style={{ color: '#64748b', marginTop: 4 }}>Here's an overview of your cable services.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue">📋</div>
          <div className="stat-info"><h3>{totalSubscriptions || 0}</h3><p>Total Subscriptions</p></div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green">✅</div>
          <div className="stat-info"><h3>{activeSub ? '1' : '0'}</h3><p>Active Plans</p></div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon orange">📢</div>
          <div className="stat-info"><h3>{pendingComplaints || 0}</h3><p>Pending Complaints</p></div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple">🔔</div>
          <div className="stat-info"><h3>{unreadNotifications || 0}</h3><p>Unread Notifications</p></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Current Plan */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📡 Current Plan</div>
            <button className="btn btn-sm btn-primary" onClick={() => navigate('/subscriptions')}>View All</button>
          </div>
          {activeSub ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b' }}>{activeSub.package_name}</div>
                  <div style={{ color: '#64748b', fontSize: 14 }}>{activeSub.channels} Channels</div>
                </div>
                <span className="badge badge-success">Active</span>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
                  <span style={{ color: '#64748b' }}>Start Date</span>
                  <span style={{ fontWeight: 500 }}>{formatDate(activeSub.start_date)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
                  <span style={{ color: '#64748b' }}>Expiry Date</span>
                  <span style={{ fontWeight: 500, color: '#ef4444' }}>{formatDate(activeSub.end_date)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748b' }}>Monthly Price</span>
                  <span style={{ fontWeight: 700, color: '#2563eb' }}>₹{activeSub.price}</span>
                </div>
              </div>
              <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={() => navigate('/subscriptions')}>Renew Plan</button>
            </div>
          ) : (
            <div className="empty-state">
              <span>📡</span>
              <p>No active subscription</p>
              <button className="btn btn-primary" onClick={() => navigate('/packages')}>Browse Plans</button>
            </div>
          )}
        </div>

        {/* Last Payment */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">💳 Last Payment</div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/payment-history')}>History</button>
          </div>
          {lastPayment ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b' }}>₹{lastPayment.amount}</div>
                  <div style={{ color: '#64748b', fontSize: 14 }}>{lastPayment.package_name}</div>
                </div>
                <span className={`badge badge-${lastPayment.status === 'success' ? 'success' : lastPayment.status === 'failed' ? 'danger' : 'warning'}`}>
                  {lastPayment.status}
                </span>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
                  <span style={{ color: '#64748b' }}>Transaction ID</span>
                  <span style={{ fontWeight: 500, fontSize: 12 }}>{lastPayment.transaction_id}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748b' }}>Date</span>
                  <span style={{ fontWeight: 500 }}>{formatDate(lastPayment.payment_date || lastPayment.created_at)}</span>
                </div>
              </div>
              <button className="btn btn-secondary btn-block" style={{ marginTop: 16 }} onClick={() => navigate('/payment')}>Make Payment</button>
            </div>
          ) : (
            <div className="empty-state">
              <span>💳</span>
              <p>No payment records</p>
              <button className="btn btn-primary" onClick={() => navigate('/payment')}>Make Payment</button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header"><div className="card-title">⚡ Quick Actions</div></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { icon: '📡', label: 'Browse Plans', path: '/packages', color: '#2563eb' },
            { icon: '💳', label: 'Make Payment', path: '/payment', color: '#22c55e' },
            { icon: '📢', label: 'File Complaint', path: '/complaints', color: '#f59e0b' },
            { icon: '🔔', label: 'Notifications', path: '/notifications', color: '#8b5cf6' },
          ].map((action, i) => (
            <button key={i} onClick={() => navigate(action.path)}
              style={{ background: `${action.color}15`, border: `1px solid ${action.color}30`, borderRadius: 10, padding: '20px 16px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}
              onMouseOver={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{action.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: action.color }}>{action.label}</div>
            </button>
          ))}
        </div>
      </div>
    </CustomerLayout>
  );
}
