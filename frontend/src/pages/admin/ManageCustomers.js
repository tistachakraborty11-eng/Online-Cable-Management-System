import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { userAPI } from '../../services/api';

function formatDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const emptyForm = { full_name: '', email: '', mobile: '', address: '', password: '' };

export default function ManageCustomers() {
  const { token } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [deleteId, setDeleteId] = useState(null);

  const load = (s = search) => {
    setLoading(true);
    userAPI.getAllCustomers(token, s)
      .then(res => { if (res.success) setCustomers(res.customers); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 4000);
  };

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Name is required.';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email is required.';
    if (!form.mobile.trim()) errs.mobile = 'Mobile is required.';
    if (!form.address.trim()) errs.address = 'Address is required.';
    if (!editCustomer && !form.password) errs.password = 'Password is required.';
    if (!editCustomer && form.password && form.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      let res;
      if (editCustomer) {
        res = await userAPI.updateCustomer(token, editCustomer.id, {
          full_name: form.full_name, mobile: form.mobile, address: form.address
        });
      } else {
        res = await userAPI.addCustomer(token, form);
      }
      if (res.success) {
        showMsg(res.message || 'Operation successful.');
        setShowModal(false);
        setForm(emptyForm);
        setEditCustomer(null);
        load();
      } else {
        showMsg(res.message || 'Operation failed.', 'danger');
      }
    } catch {
      showMsg('Server error.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (c) => {
    setEditCustomer(c);
    setForm({ full_name: c.full_name, email: c.email, mobile: c.mobile, address: c.address, password: '' });
    setFormErrors({});
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await userAPI.deleteCustomer(token, deleteId);
    if (res.success) {
      showMsg('Customer deleted successfully.');
      load();
    } else {
      showMsg(res.message || 'Delete failed.', 'danger');
    }
    setDeleteId(null);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  return (
    <AdminLayout title="Manage Customers">
      {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">👥 All Customers ({customers.length})</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-control"
                placeholder="Search by name, email, mobile..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: 240 }}
              />
              <button className="btn btn-secondary btn-sm" type="submit">🔍</button>
              {search && <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setSearch(''); load(''); }}>✖</button>}
            </form>
            <button className="btn btn-primary btn-sm" onClick={() => { setEditCustomer(null); setForm(emptyForm); setFormErrors({}); setShowModal(true); }}>
              ➕ Add Customer
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
        ) : customers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
            <p>{search ? 'No customers found matching your search.' : 'No customers registered yet.'}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Address</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, i) => (
                  <tr key={c.id}>
                    <td>{i + 1}</td>
                    <td><strong>{c.full_name}</strong></td>
                    <td>{c.email}</td>
                    <td>{c.mobile}</td>
                    <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.address}</td>
                    <td>{formatDate(c.created_at)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-outline" onClick={() => handleEdit(c)}>✏️ Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(c.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editCustomer ? '✏️ Edit Customer' : '➕ Add New Customer'}</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowModal(false)}>✖</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name <span>*</span></label>
                  <input className={`form-control ${formErrors.full_name ? 'error' : ''}`} value={form.full_name}
                    onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Full name" />
                  {formErrors.full_name && <div className="form-error">{formErrors.full_name}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email <span>*</span></label>
                  <input className={`form-control ${formErrors.email ? 'error' : ''}`} value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com"
                    disabled={!!editCustomer} type="email" />
                  {formErrors.email && <div className="form-error">{formErrors.email}</div>}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Mobile <span>*</span></label>
                    <input className={`form-control ${formErrors.mobile ? 'error' : ''}`} value={form.mobile}
                      onChange={e => setForm({ ...form, mobile: e.target.value })} placeholder="Mobile number" />
                    {formErrors.mobile && <div className="form-error">{formErrors.mobile}</div>}
                  </div>
                  {!editCustomer && (
                    <div className="form-group">
                      <label className="form-label">Password <span>*</span></label>
                      <input className={`form-control ${formErrors.password ? 'error' : ''}`} value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 chars" type="password" />
                      {formErrors.password && <div className="form-error">{formErrors.password}</div>}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Address <span>*</span></label>
                  <textarea className={`form-control ${formErrors.address ? 'error' : ''}`} value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" rows={2} />
                  {formErrors.address && <div className="form-error">{formErrors.address}</div>}
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
                  <button className="btn btn-primary" type="submit" disabled={submitting}>
                    {submitting ? '⏳ Saving...' : editCustomer ? '✏️ Update' : '➕ Add Customer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>⚠️ Confirm Delete</h3>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this customer? This action cannot be undone.</p>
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
