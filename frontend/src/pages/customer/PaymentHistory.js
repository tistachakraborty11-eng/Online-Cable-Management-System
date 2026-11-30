import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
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
  const s = map[status] || { label: status, cls: 'badge-info' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

export default function PaymentHistory() {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    paymentAPI.getHistory(token)
      .then(res => { if (res.success) setPayments(res.payments); })
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = payments.filter(p =>
    p.transaction_id?.toLowerCase().includes(search.toLowerCase()) ||
    p.package_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.status?.toLowerCase().includes(search.toLowerCase())
  );

  const totalSuccessful = payments.filter(p => p.status === 'success').reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <CustomerLayout title="Payment History">
      {/* Summary cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card blue">
          <div className="stat-icon blue">💳</div>
          <div className="stat-info"><h3>{payments.length}</h3><p>Total Transactions</p></div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green">✅</div>
          <div className="stat-info"><h3>{payments.filter(p => p.status === 'success').length}</h3><p>Successful</p></div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon red">❌</div>
          <div className="stat-info"><h3>{payments.filter(p => p.status === 'failed').length}</h3><p>Failed</p></div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple">💰</div>
          <div className="stat-info"><h3>Rs. {totalSuccessful.toFixed(0)}</h3><p>Total Paid</p></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📜 Transaction History</h3>
          <input
            className="form-control"
            placeholder="Search by TXN ID, package or status..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 280 }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💳</div>
            <p>{search ? 'No matching transactions found.' : 'No payment history yet. Subscribe to a plan to get started!'}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Transaction ID</th>
                  <th>Package</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p.id}>
                    <td>{i + 1}</td>
                    <td><code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.transaction_id}</code></td>
                    <td>{p.package_name}</td>
                    <td><strong>Rs. {p.amount}</strong></td>
                    <td>{formatDate(p.payment_date || p.created_at)}</td>
                    <td style={{ textTransform: 'capitalize' }}>{p.payment_method || 'Online'}</td>
                    <td><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
