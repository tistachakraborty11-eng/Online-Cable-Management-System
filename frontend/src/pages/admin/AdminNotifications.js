import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { notificationAPI, userAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function NotifIcon({ type }) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  return <span style={{ fontSize: 20 }}>{icons[type] || 'ℹ️'}</span>;
}

export default function AdminNotifications() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ user_id: '', title: '', message: '', type: 'info' });
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => {
    setLoading(true);
    notificationAPI.getAll(token)
      .then(res => { if (res.success) setNotifications(res.notifications); })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    userAPI.getAllCustomers(token).then(res => { if (res.success) setCustomers(res.customers); });
  }, [token]);

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 4000); };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      showMsg('Title and message are required.', 'danger');
      return;
    }
    setSending(true);
    const payload = form.user_id ? form : { ...form, broadcast: true };
    const res = await notificationAPI.send(token, payload);
    if (res.success) {
      showMsg('Notification sent successfully!');
      setForm({ user_id: '', title: '', message: '', type: 'info' });
      setShowForm(false);
    } else {
      showMsg(res.message || 'Failed to send.', 'danger');
    }
    setSending(false);
  };

  return (
    <AdminLayout title="Notifications">
      {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

      <div style={{ marginBottom: 20 }}>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✖ Cancel' : '📤 Send Notification'}
        </button>
      </div>

      {/* Send Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><h3 className="card-title">📤 Send Notification</h3></div>
          <form onSubmit={handleSend}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Send To</label>
                <select className="form-control" value={form.user_id}
                  onChange={e => setForm({ ...form, user_id: e.target.value })}>
                  <option value="">All Customers (Broadcast)</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notification Type</label>
                <select className="form-control" value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Title <span>*</span></label>
              <input className="form-control" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Notification title" />
            </div>
            <div className="form-group">
              <label className="form-label">Message <span>*</span></label>
              <textarea className="form-control" rows={3} value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                placeholder="Notification message..." />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" type="submit" disabled={sending}>
                {sending ? '⏳ Sending...' : '📤 Send Notification'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* All Notifications */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">🔔 Recent System Notifications</h3>
          <span style={{ fontSize: 13, color: '#64748b' }}>{notifications.length} total</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🔔</div>
            <p>No notifications in the system.</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map(n => (
              <div key={n.id} className={`notification-item ${!n.is_read ? 'unread' : ''}`}>
                <div className="notif-icon-wrap"><NotifIcon type={n.type} /></div>
                <div className="notif-content">
                  <div className="notif-title">{n.title}</div>
                  <div className="notif-message">{n.message}</div>
                  <div className="notif-time">{formatDate(n.created_at)}</div>
                </div>
                {!n.is_read && <div className="notif-dot"></div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
