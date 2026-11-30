import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { complaintAPI } from '../../services/api';

const CATEGORIES = ['No Signal', 'Channel Not Working', 'Billing Problem', 'Subscription Problem', 'Other'];

function StatusBadge({ status }) {
  const map = {
    pending: { label: 'Pending', cls: 'badge-warning' },
    in_progress: { label: 'In Progress', cls: 'badge-info' },
    resolved: { label: 'Resolved', cls: 'badge-success' },
  };
  const s = map[status] || { label: status, cls: 'badge-secondary' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function Complaints() {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({ category: '', subject: '', description: '' });
  const [formErrors, setFormErrors] = useState({});
  const [viewComplaint, setViewComplaint] = useState(null);

  const loadComplaints = () => {
    setLoading(true);
    complaintAPI.getMyComplaints(token)
      .then(res => { if (res.success) setComplaints(res.complaints); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadComplaints(); }, [token]);

  const validate = () => {
    const errs = {};
    if (!form.category) errs.category = 'Please select a category.';
    if (!form.subject.trim()) errs.subject = 'Subject is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    if (form.description.trim().length < 20) errs.description = 'Description must be at least 20 characters.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await complaintAPI.register(token, form);
      if (res.success) {
        setSuccessMsg(`Complaint registered successfully! ID: ${res.complaint_id}`);
        setForm({ category: '', subject: '', description: '' });
        setShowForm(false);
        loadComplaints();
        setTimeout(() => setSuccessMsg(''), 5000);
      } else {
        setErrorMsg(res.message || 'Failed to register complaint.');
      }
    } catch {
      setErrorMsg('Server error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerLayout title="Complaints">
      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          ✅ {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="alert alert-danger" style={{ marginBottom: 16 }}>
          ❌ {errorMsg}
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card orange">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info"><h3>{complaints.length}</h3><p>Total Complaints</p></div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon yellow">⏳</div>
          <div className="stat-info"><h3>{complaints.filter(c => c.status === 'pending').length}</h3><p>Pending</p></div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon blue">🔍</div>
          <div className="stat-info"><h3>{complaints.filter(c => c.status === 'in_progress').length}</h3><p>In Progress</p></div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green">✅</div>
          <div className="stat-info"><h3>{complaints.filter(c => c.status === 'resolved').length}</h3><p>Resolved</p></div>
        </div>
      </div>

      {/* Register Button */}
      <div style={{ marginBottom: 20 }}>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✖ Cancel' : '➕ Register New Complaint'}
        </button>
      </div>

      {/* Complaint Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <h3 className="card-title">📝 Register Complaint</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Complaint Category <span>*</span></label>
              <select
                className={`form-control ${formErrors.category ? 'error' : ''}`}
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                <option value="">-- Select Category --</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {formErrors.category && <div className="form-error">{formErrors.category}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Subject <span>*</span></label>
              <input
                className={`form-control ${formErrors.subject ? 'error' : ''}`}
                placeholder="Brief subject of your complaint"
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
              />
              {formErrors.subject && <div className="form-error">{formErrors.subject}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Description <span>*</span></label>
              <textarea
                className={`form-control ${formErrors.description ? 'error' : ''}`}
                placeholder="Describe your problem in detail (minimum 20 characters)"
                rows={4}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
              {formErrors.description && <div className="form-error">{formErrors.description}</div>}
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? '⏳ Submitting...' : '📤 Submit Complaint'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Complaints List */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📋 My Complaints</h3>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : complaints.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <p>No complaints registered yet.</p>
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowForm(true)}>Register First Complaint</button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c.id}>
                    <td><code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{c.complaint_id}</code></td>
                    <td>{c.category}</td>
                    <td>{c.subject}</td>
                    <td>{formatDate(c.created_at)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => setViewComplaint(c)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Detail Modal */}
      {viewComplaint && (
        <div className="modal-overlay" onClick={() => setViewComplaint(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Complaint Details</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setViewComplaint(null)}>✖</button>
            </div>
            <div className="modal-body">
              <div className="detail-row"><span>Complaint ID:</span><code>{viewComplaint.complaint_id}</code></div>
              <div className="detail-row"><span>Category:</span><strong>{viewComplaint.category}</strong></div>
              <div className="detail-row"><span>Subject:</span><strong>{viewComplaint.subject}</strong></div>
              <div className="detail-row"><span>Status:</span><StatusBadge status={viewComplaint.status} /></div>
              <div className="detail-row"><span>Registered:</span>{formatDate(viewComplaint.created_at)}</div>
              <div className="detail-row"><span>Last Updated:</span>{formatDate(viewComplaint.updated_at)}</div>
              <div style={{ marginTop: 16 }}>
                <strong>Description:</strong>
                <p style={{ marginTop: 8, padding: '12px', background: '#f8fafc', borderRadius: 8, color: '#475569' }}>
                  {viewComplaint.description}
                </p>
              </div>
              {viewComplaint.admin_remarks && (
                <div style={{ marginTop: 16 }}>
                  <strong>Admin Remarks:</strong>
                  <p style={{ marginTop: 8, padding: '12px', background: '#eff6ff', borderRadius: 8, color: '#1e40af', borderLeft: '4px solid #3b82f6' }}>
                    {viewComplaint.admin_remarks}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}
