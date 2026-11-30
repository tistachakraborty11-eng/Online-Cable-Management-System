import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { subscriptionAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function StatusBadge({ status }) {
  const map = {
    active: { label: 'Active', cls: 'badge-success' },
    expired: { label: 'Expired', cls: 'badge-danger' },
    pending: { label: 'Pending', cls: 'badge-warning' },
  };
  const s = map[status] || { label: status, cls: 'badge-secondary' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

export default function ManageSubscriptions() {
  const { token } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = (s = search, st = statusFilter) => {
    setLoading(true);
    let params = '';
    if (s && st) params = `?search=${s}&status=${st}`;
    else if (s) params = `?search=${s}`;
    else if (st) params = `?status=${st}`;
    subscriptionAPI.getAllSubscriptions(token, params)
      .then(res => { if (res.success) setSubscriptions(res.subscriptions); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const handleSearch = (e) => { e.preventDefault(); load(search, statusFilter); };

  const counts = {
    total: subscriptions.length,
    active: subscriptions.filter(s => s.status === 'active').length,
    expired: subscriptions.filter(s => s.status === 'expired').length,
    pending: subscriptions.filter(s => s.status === 'pending').length,
  };

  return (
    <AdminLayout title="Manage Subscriptions">
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card blue"><div className="stat-icon blue">📋</div><div className="stat-info"><h3>{counts.total}</h3><p>Total</p></div></div>
        <div className="stat-card green"><div className="stat-icon green">✅</div><div className="stat-info"><h3>{counts.active}</h3><p>Active</p></div></div>
        <div className="stat-card red"><div className="stat-icon red">❌</div><div className="stat-info"><h3>{counts.expired}</h3><p>Expired</p></div></div>
        <div className="stat-card orange"><div className="stat-icon orange">⏳</div><div className="stat-info"><h3>{counts.pending}</h3><p>Pending</p></div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📋 All Subscriptions</h3>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-control"
              placeholder="Search customer or package..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
            <select className="form-control" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); load(search, e.target.value); }} style={{ width: 130 }}>
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="pending">Pending</option>
            </select>
            <button className="btn btn-secondary btn-sm" type="submit">🔍</button>
            {(search || statusFilter) && (
              <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setSearch(''); setStatusFilter(''); load('', ''); }}>✖</button>
            )}
          </form>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : subscriptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <p>No subscriptions found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Package</th>
                  <th>Price</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((s, i) => (
                  <tr key={s.id}>
                    <td>{i + 1}</td>
                    <td><strong>{s.full_name}</strong></td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>{s.email}</td>
                    <td>{s.package_name}</td>
                    <td>Rs. {s.price}</td>
                    <td>{formatDate(s.start_date)}</td>
                    <td>{formatDate(s.end_date)}</td>
                    <td><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
