import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { subscriptionAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusBadge(status) {
  const map = { active: 'badge-success', expired: 'badge-danger', pending: 'badge-warning' };
  return <span className={`badge ${map[status] || 'badge-secondary'}`}>{status}</span>;
}

export default function MySubscriptions() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renewing, setRenewing] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchSubs = () => {
    setLoading(true);
    subscriptionAPI.getMySubscriptions(token)
      .then(res => { if (res.success) setSubs(res.subscriptions); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSubs(); }, [token]);

  const handleRenew = async (sub) => {
    setRenewing(sub.id);
    setMsg({ type: '', text: '' });
    try {
      const data = await subscriptionAPI.renewSubscription(token, sub.id);
      if (data.success) {
        navigate('/payment', { state: { subscription_id: data.subscription_id, package: data.package } });
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch { setMsg({ type: 'error', text: 'Server error.' }); }
    setRenewing(null);
  };

  const isExpiringSoon = (endDate) => {
    const diff = new Date(endDate) - new Date();
    return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
  };

  if (loading) return <CustomerLayout title="My Subscriptions"><div style={{ textAlign: 'center', paddingTop: 60 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div></CustomerLayout>;

  return (
    <CustomerLayout title="My Subscriptions">
      <div className="page-header">
        <h1>My Subscriptions</h1>
        <button className="btn btn-primary" onClick={() => navigate('/packages')}>+ Subscribe to New Plan</button>
      </div>

      {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}

      {subs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <span>📋</span>
            <p>No subscriptions found</p>
            <small>Subscribe to a cable plan to get started</small>
            <button className="btn btn-primary" onClick={() => navigate('/packages')}>Browse Plans</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {subs.map(sub => (
            <div key={sub.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontSize: 24 }}>📡</span>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>{sub.package_name}</div>
                      <div style={{ color: '#64748b', fontSize: 14 }}>{sub.channels}+ Channels</div>
                    </div>
                    {statusBadge(sub.status)}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    {[
                      { label: 'Monthly Price', value: `₹${sub.price}` },
                      { label: 'Start Date', value: formatDate(sub.start_date) },
                      { label: 'Expiry Date', value: formatDate(sub.end_date) },
                    ].map((item, i) => (
                      <div key={i} style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 14px' }}>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{item.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b', marginTop: 2 }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                  {isExpiringSoon(sub.end_date) && sub.status === 'active' && (
                    <div className="alert alert-warning" style={{ marginTop: 12 }}>⚠️ This subscription expires soon! Consider renewing it.</div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(sub.status === 'active' || sub.status === 'expired') && (
                    <button className="btn btn-primary" onClick={() => handleRenew(sub)} disabled={renewing === sub.id}>
                      {renewing === sub.id ? 'Processing...' : '🔄 Renew Plan'}
                    </button>
                  )}
                  {sub.status === 'pending' && (
                    <button className="btn btn-success" onClick={() => navigate('/payment', { state: { subscription_id: sub.id, package: { id: sub.package_id, name: sub.package_name, price: sub.price } } })}>
                      💳 Complete Payment
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </CustomerLayout>
  );
}
