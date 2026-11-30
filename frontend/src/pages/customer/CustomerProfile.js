import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { userAPI } from '../../services/api';

export default function CustomerProfile() {
  const { user, token, setUser } = useAuth();
  const [form, setForm] = useState({ full_name: '', mobile: '', address: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) setForm({ full_name: user.full_name, mobile: user.mobile, address: user.address });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (!form.full_name || !form.mobile || !form.address) {
      setMsg({ type: 'error', text: 'All fields are required.' }); return;
    }
    setLoading(true);
    try {
      const data = await userAPI.updateProfile(token, form);
      if (data.success) {
        setUser(data.user);
        setMsg({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch { setMsg({ type: 'error', text: 'Server error.' }); }
    setLoading(false);
  };

  return (
    <CustomerLayout title="My Profile">
      <div style={{ maxWidth: 640 }}>
        <div className="page-header">
          <h1>My Profile</h1>
        </div>

        {/* Profile Overview */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 72, height: 72, background: 'linear-gradient(135deg, #1a3c6b, #2563eb)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28, fontWeight: 700, flexShrink: 0 }}>
              {user?.full_name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b' }}>{user?.full_name}</div>
              <div style={{ color: '#64748b', fontSize: 14 }}>{user?.email}</div>
              <span className="badge badge-info" style={{ marginTop: 6 }}>Customer</span>
            </div>
          </div>
        </div>

        {/* Read-only Info */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><div className="card-title">Account Information</div></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: 'Email Address', value: user?.email, icon: '📧' },
              { label: 'Role', value: 'Customer', icon: '👤' },
              { label: 'Member Since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN') : 'N/A', icon: '📅' },
            ].map((item, i) => (
              <div key={i} style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px' }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{item.icon} {item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 500, color: '#1e293b' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Edit Form */}
        <div className="card">
          <div className="card-header"><div className="card-title">Edit Profile</div></div>
          {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.type === 'success' ? '✅' : '⚠️'} {msg.text}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name <span>*</span></label>
              <input className="form-control" type="text" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Your full name" />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number <span>*</span></label>
              <input className="form-control" type="tel" value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} placeholder="10-digit mobile" maxLength={10} />
            </div>
            <div className="form-group">
              <label className="form-label">Address <span>*</span></label>
              <textarea className="form-control" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Your address" rows={3} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </CustomerLayout>
  );
}
