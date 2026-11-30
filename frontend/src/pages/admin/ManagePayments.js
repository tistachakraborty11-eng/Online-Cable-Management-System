import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { paymentAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function StatusBadge({ status }) {
  const map = {
    success: { label: 'Success', cls: 'badge-success' },
    failed: { label: 'Failed', cls: 'badge-danger' },
    pending: { label: 'Pending', cls: 'badge-warning' },
  };
  const s = map[status] || { label: status, cls: 'badge-secondary' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

export default function ManagePayments() {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [totalRevenue, setTotalRevenue] = useState(0);

  const load = (s = search, st = statusFilter) => {
    setLoading(true);
    let params = '';
    if (s && st) params = `?search=${s}&status=${st}`;
    else if (s) params = `?search=${s}`;
    else if (st) params = `?status=${st}`;
    paymentAPI.getAllPayments(token, params)
      .then(res => {
        if (res.success) { setPayments(res.payments); setTotalRevenue(res.totalRevenue || 0); }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const counts = {
    total: payments.length,
    success: payments.filter(p => p.status === 'success').length,
    failed: payments.filter(p => p.status === 'failed').length,
  };

  return (
    <AdminLayout title="Manage Payments">
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card blue"><div className="stat-icon blue">💳</div><div className="stat-info"><h3>{counts.total}</h3><p>Total Transactions</p></div></div>
        <div className="stat-card green"><div className="stat-icon green">✅</div><div className="stat-info"><h3>{counts.success}</h3><p>Successful</p></div></div>
        <div className="stat-card red"><div className="stat-icon red">❌</div><div className="stat-info"><h3>{counts.failed}</h3><p>Failed</p></div></div>
        <div className="stat-card purple"><div className="stat-icon purple">💰</div><div className="stat-info"><h3>Rs. {totalRevenue?.toFixed(0) || 0}</h3><p>Total Revenue</p></div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">💳 All Payments</h3>
          <form onSubmit={e => { e.preventDefault(); load(search, statusFilter); }} style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-control"
              placeholder="Search customer, TXN ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
            <select className="form-control" value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); load(search, e.target.value); }}
              style={{ width: 130 }}>
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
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
        ) : payments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💳</div>
            <p>No payment records found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Transaction ID</th>
                  <th>Customer</th>
                  <th>Package</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={p.id}>
                    <td>{i + 1}</td>
                    <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 5px', borderRadius: 4 }}>{p.transaction_id}</code></td>
                    <td>
                      <div><strong>{p.full_name}</strong></div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{p.email}</div>
                    </td>
                    <td>{p.package_name}</td>
                    <td><strong>Rs. {p.amount}</strong></td>
                    <td style={{ fontSize: 12 }}>{formatDate(p.payment_date || p.created_at)}</td>
                    <td style={{ textTransform: 'capitalize' }}>{p.payment_method || 'Online'}</td>
                    <td><StatusBadge status={p.status} /></td>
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
