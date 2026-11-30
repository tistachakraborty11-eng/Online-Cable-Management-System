import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { complaintAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function StatusBadge({ status }) {
  const map = {
    pending: { label: 'Pending', cls: 'badge-warning' },
    in_progress: { label: 'In Progress', cls: 'badge-info' },
    resolved: { label: 'Resolved', cls: 'badge-success' },
  };
  const s = map[status] || { label: status, cls: 'badge-secondary' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

export default function ManageComplaints() {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', admin_remarks: '' });
  const [updating, setUpdating] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = (s = search, st = statusFilter) => {
    setLoading(true);
    let params = '';
    if (s && st) params = `?search=${s}&status=${st}`;
    else if (s) params = `?search=${s}`;
    else if (st) params = `?status=${st}`;
    complaintAPI.getAllComplaints(token, params)
      .then(res => { if (res.success) setComplaints(res.complaints); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 4000); };

  const openUpdate = (c) => {
    setSelected(c);
    setUpdateForm({ status: c.status, admin_remarks: c.admin_remarks || '' });
  };

  const handleUpdate = async () => {
    if (!updateForm.status) return;
    setUpdating(true);
    const res = await complaintAPI.updateStatus(token, selected.id, updateForm);
    if (res.success) {
      showMsg('Complaint status updated successfully.');
      setSelected(null);
      load();
    } else {
      showMsg(res.message || 'Update failed.', 'danger');
    }
    setUpdating(false);
  };

  const counts = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
  };

  return (
    <AdminLayout title="Manage Complaints">
      {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card blue"><div className="stat-icon blue">📋</div><div className="stat-info"><h3>{counts.total}</h3><p>Total</p></div></div>
        <div className="stat-card orange"><div className="stat-icon orange">⏳</div><div className="stat-info"><h3>{counts.pending}</h3><p>Pending</p></div></div>
        <div className="stat-card blue"><div className="stat-icon blue">🔍</div><div className="stat-info"><h3>{counts.inProgress}</h3><p>In Progress</p></div></div>
        <div className="stat-card green"><div className="stat-icon green">✅</div><div className="stat-info"><h3>{counts.resolved}</h3><p>Resolved</p></div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📢 Customer Complaints</h3>
          <form onSubmit={e => { e.preventDefault(); load(search, statusFilter); }} style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-control"
              placeholder="Search by ID, customer, subject..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
            <select className="form-control" value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); load(search, e.target.value); }}
              style={{ width: 140 }}>
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
            <button className="btn btn-secondary btn-sm" type="submit">🔍</button>
            {(search || statusFilter) && (
              <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setSearch(''); setStatusFilter(''); load('', ''); }}>✖</button>
            )}
          </form>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : complaints.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📢</div>
            <p>No complaints found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Customer</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c.id}>
                    <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 5px', borderRadius: 4 }}>{c.complaint_id}</code></td>
                    <td>
                      <div><strong>{c.full_name}</strong></div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{c.email}</div>
                    </td>
                    <td>{c.category}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.subject}</td>
                    <td>{formatDate(c.created_at)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => openUpdate(c)}>✏️ Update</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Update Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📢 Update Complaint - {selected.complaint_id}</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setSelected(null)}>✖</button>
            </div>
            <div className="modal-body">
              <div className="detail-row"><span>Customer:</span><strong>{selected.full_name}</strong></div>
              <div className="detail-row"><span>Category:</span><strong>{selected.category}</strong></div>
              <div className="detail-row"><span>Subject:</span><strong>{selected.subject}</strong></div>
              <div style={{ margin: '12px 0' }}>
                <strong>Description:</strong>
                <p style={{ marginTop: 8, padding: '12px', background: '#f8fafc', borderRadius: 8, color: '#475569' }}>
                  {selected.description}
                </p>
              </div>
              <div className="form-group">
                <label className="form-label">Update Status <span>*</span></label>
                <select className="form-control" value={updateForm.status}
                  onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Remarks</label>
                <textarea className="form-control" rows={3} value={updateForm.admin_remarks}
                  onChange={e => setUpdateForm({ ...updateForm, admin_remarks: e.target.value })}
                  placeholder="Add remarks for the customer..." />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleUpdate} disabled={updating}>
                  {updating ? '⏳ Updating...' : '✔ Update Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
