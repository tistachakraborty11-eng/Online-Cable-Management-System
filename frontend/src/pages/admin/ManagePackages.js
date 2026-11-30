import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { packageAPI } from '../../services/api';

const emptyForm = { name: '', price: '', validity_days: '30', channels: '', description: '', features: '' };

export default function ManagePackages() {
  const { token } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editPkg, setEditPkg] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [deleteId, setDeleteId] = useState(null);

  const load = () => {
    setLoading(true);
    packageAPI.getAllPackages(token)
      .then(res => { if (res.success) setPackages(res.packages); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 4000);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Package name is required.';
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) errs.price = 'Valid price is required.';
    if (!form.channels || isNaN(form.channels) || Number(form.channels) <= 0) errs.channels = 'Valid channel count is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const featuresArray = form.features
        ? form.features.split(',').map(f => f.trim()).filter(Boolean)
        : [];
      const payload = {
        name: form.name,
        price: Number(form.price),
        validity_days: Number(form.validity_days) || 30,
        channels: Number(form.channels),
        description: form.description,
        features: featuresArray
      };
      let res;
      if (editPkg) {
        res = await packageAPI.updatePackage(token, editPkg.id, payload);
      } else {
        res = await packageAPI.addPackage(token, payload);
      }
      if (res.success) {
        showMsg(res.message || 'Success!');
        setShowModal(false);
        setForm(emptyForm);
        setEditPkg(null);
        load();
      } else {
        showMsg(res.message || 'Failed.', 'danger');
      }
    } catch {
      showMsg('Server error.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (p) => {
    setEditPkg(p);
    const feats = Array.isArray(p.features) ? p.features.join(', ') : (typeof p.features === 'string' ? (p.features.startsWith('[') ? JSON.parse(p.features).join(', ') : p.features) : '');
    setForm({
      name: p.name, price: p.price, validity_days: p.validity_days || 30,
      channels: p.channels, description: p.description || '', features: feats
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleDelete = async () => {
    const res = await packageAPI.deletePackage(token, deleteId);
    if (res.success) { showMsg('Package deleted.'); load(); }
    else showMsg(res.message || 'Delete failed.', 'danger');
    setDeleteId(null);
  };

  const colorMap = ['blue', 'green', 'purple', 'orange', 'teal'];

  return (
    <AdminLayout title="Manage Packages">
      {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h3 style={{ color: '#1e293b' }}>📦 Cable Packages ({packages.length})</h3>
        <button className="btn btn-primary" onClick={() => { setEditPkg(null); setForm(emptyForm); setFormErrors({}); setShowModal(true); }}>
          ➕ Add New Package
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', paddingTop: 60 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
      ) : (
        <div className="packages-grid">
          {packages.map((p, i) => {
            let feats = [];
            try { feats = typeof p.features === 'string' ? JSON.parse(p.features) : (Array.isArray(p.features) ? p.features : []); } catch {}
            return (
              <div key={p.id} className={`package-card ${colorMap[i % colorMap.length]}`}>
                <div className="package-header">
                  <h3>{p.name}</h3>
                  <div className="package-price">Rs. {p.price}<span>/month</span></div>
                </div>
                <div className="package-channels">{p.channels}+ Channels</div>
                <div className="package-validity">⏱ {p.validity_days} Days Validity</div>
                <p style={{ color: '#64748b', fontSize: 13, margin: '10px 0' }}>{p.description}</p>
                {feats.length > 0 && (
                  <ul className="package-features">
                    {feats.map((f, fi) => <li key={fi}>✓ {f}</li>)}
                  </ul>
                )}
                <div className="package-status">
                  <span className={p.is_active ? 'badge badge-success' : 'badge badge-danger'}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <button className="btn btn-sm btn-outline btn-block" onClick={() => handleEdit(p)}>✏️ Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(p.id)}>🗑️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editPkg ? '✏️ Edit Package' : '➕ Add New Package'}</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowModal(false)}>✖</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Package Name <span>*</span></label>
                    <input className={`form-control ${formErrors.name ? 'error' : ''}`} value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Premium Plan" />
                    {formErrors.name && <div className="form-error">{formErrors.name}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (Rs.) <span>*</span></label>
                    <input className={`form-control ${formErrors.price ? 'error' : ''}`} value={form.price}
                      onChange={e => setForm({ ...form, price: e.target.value })} placeholder="e.g. 499" type="number" min="1" />
                    {formErrors.price && <div className="form-error">{formErrors.price}</div>}
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Number of Channels <span>*</span></label>
                    <input className={`form-control ${formErrors.channels ? 'error' : ''}`} value={form.channels}
                      onChange={e => setForm({ ...form, channels: e.target.value })} placeholder="e.g. 300" type="number" min="1" />
                    {formErrors.channels && <div className="form-error">{formErrors.channels}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Validity (Days)</label>
                    <input className="form-control" value={form.validity_days}
                      onChange={e => setForm({ ...form, validity_days: e.target.value })} type="number" min="1" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description <span>*</span></label>
                  <textarea className={`form-control ${formErrors.description ? 'error' : ''}`} value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Short description of the package" rows={2} />
                  {formErrors.description && <div className="form-error">{formErrors.description}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Features (comma-separated)</label>
                  <input className="form-control" value={form.features}
                    onChange={e => setForm({ ...form, features: e.target.value })}
                    placeholder="e.g. HD Quality, Sports Pack, Kids Pack" />
                  <div className="form-hint">Enter features separated by commas</div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
                  <button className="btn btn-primary" type="submit" disabled={submitting}>
                    {submitting ? '⏳ Saving...' : editPkg ? '✏️ Update' : '➕ Add Package'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>⚠️ Confirm Delete</h3></div>
            <div className="modal-body">
              <p>Delete this package? Existing subscriptions may be affected.</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
                <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={handleDelete}>🗑️ Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
