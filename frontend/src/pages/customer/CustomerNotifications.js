import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { notificationAPI } from '../../services/api';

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

export default function CustomerNotifications() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  const load = () => {
    notificationAPI.getAll(token)
      .then(res => { if (res.success) setNotifications(res.notifications); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const markAllRead = async () => {
    setMarking(true);
    await notificationAPI.markAllRead(token);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    setMarking(false);
  };

  const markRead = async (id) => {
    await notificationAPI.markRead(token, id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <CustomerLayout title="Notifications">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🔔 Notifications</h3>
            {unreadCount > 0 && (
              <span style={{ fontSize: 13, color: '#64748b', marginTop: 4, display: 'block' }}>
                {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-sm btn-outline" onClick={markAllRead} disabled={marking}>
              {marking ? 'Marking...' : '✔ Mark All Read'}
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🔔</div>
            <h3 style={{ marginBottom: 8 }}>No notifications yet</h3>
            <p>You'll be notified about payments, subscriptions, and complaint updates here.</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map(n => (
              <div
                key={n.id}
                className={`notification-item ${!n.is_read ? 'unread' : ''}`}
                onClick={() => !n.is_read && markRead(n.id)}
              >
                <div className="notif-icon-wrap">
                  <NotifIcon type={n.type} />
                </div>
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
    </CustomerLayout>
  );
}
