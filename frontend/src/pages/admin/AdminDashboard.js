import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { dashboardAPI } from '../../services/api';

function StatCard({ icon, title, value, color, path, navigate }) {
  return (
    <div
      className={`stat-card ${color}`}
      style={{ cursor: path ? 'pointer' : 'default' }}
      onClick={() => path && navigate(path)}
    >
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-info">
        <h3>{value ?? '—'}</h3>
        <p>{title}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getAdminStats(token)
      .then(res => { if (res.success) setStats(res.stats); })
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <AdminLayout title="Admin Dashboard">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>
          Welcome, {user?.full_name}! 👋
        </h2>
        <p style={{ color: '#64748b', marginTop: 4 }}>
          Here's the complete overview of OCMS operations.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', paddingTop: 60 }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        </div>
      ) : (
        <>
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <StatCard icon="👥" title="Total Customers" value={stats?.totalCustomers} color="blue" path="/admin/customers" navigate={navigate} />
            <StatCard icon="✅" title="Active Subscriptions" value={stats?.activeSubscriptions} color="green" path="/admin/subscriptions" navigate={navigate} />
            <StatCard icon="💳" title="Total Payments" value={stats?.totalPayments} color="purple" path="/admin/payments" navigate={navigate} />
            <StatCard icon="📢" title="Pending Complaints" value={stats?.pendingComplaints} color="orange" path="/admin/complaints" navigate={navigate} />
            <StatCard icon="💰" title="Total Revenue" value={`Rs. ${stats?.totalRevenue?.toFixed(0) || 0}`} color="teal" path="/admin/reports" navigate={navigate} />
            <StatCard icon="📋" title="Total Subscriptions" value={stats?.totalSubscriptions} color="indigo" path="/admin/subscriptions" navigate={navigate} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Quick Actions */}
            <div className="card">
              <div className="card-header"><h3 className="card-title">⚡ Quick Actions</h3></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: '➕ Add New Customer', path: '/admin/customers', color: 'btn-primary' },
                  { label: '📦 Add New Package', path: '/admin/packages', color: 'btn-success' },
                  { label: '📢 View Complaints', path: '/admin/complaints', color: 'btn-warning' },
                  { label: '📈 View Reports', path: '/admin/reports', color: 'btn-outline' },
                ].map(a => (
                  <button key={a.path} className={`btn ${a.color}`} onClick={() => navigate(a.path)}>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            {/* System Status */}
            <div className="card">
              <div className="card-header"><h3 className="card-title">📊 Subscription Overview</h3></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Active', value: stats?.activeSubscriptions || 0, color: '#22c55e', total: stats?.totalSubscriptions || 1 },
                  { label: 'Expired', value: stats?.expiredSubscriptions || 0, color: '#ef4444', total: stats?.totalSubscriptions || 1 },
                  { label: 'Pending', value: stats?.pendingSubscriptions || 0, color: '#f59e0b', total: stats?.totalSubscriptions || 1 },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
                      <span>{item.label}</span><span>{item.value}</span>
                    </div>
                    <div style={{ background: '#f1f5f9', borderRadius: 8, height: 8, overflow: 'hidden' }}>
                      <div style={{ background: item.color, width: `${Math.min(100, (item.value / item.total) * 100)}%`, height: '100%', borderRadius: 8, transition: 'width 0.5s' }}></div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 20 }}>
                <div className="card-header" style={{ paddingBottom: 12, marginBottom: 12, paddingTop: 0 }}>
                  <h4 className="card-title" style={{ fontSize: 15 }}>💬 Complaints Status</h4>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Pending', value: stats?.pendingComplaints || 0, cls: 'badge-warning' },
                    { label: 'In Progress', value: stats?.inProgressComplaints || 0, cls: 'badge-info' },
                    { label: 'Resolved', value: stats?.resolvedComplaints || 0, cls: 'badge-success' },
                  ].map(s => (
                    <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`badge ${s.cls}`}>{s.label}: {s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
