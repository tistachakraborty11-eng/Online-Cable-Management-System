import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', mobile: '', address: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!form.full_name.trim()) return 'Full name is required.';
    if (!form.email.trim()) return 'Email is required.';
    if (!/\S+@\S+\.\S+/.test(form.email)) return 'Enter a valid email address.';
    if (!form.mobile.trim()) return 'Mobile number is required.';
    if (!/^\d{10}$/.test(form.mobile)) return 'Enter a valid 10-digit mobile number.';
    if (!form.address.trim()) return 'Address is required.';
    if (!form.password) return 'Password is required.';
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirm_password) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const data = await authAPI.register({ full_name: form.full_name, email: form.email, mobile: form.mobile, address: form.address, password: form.password });
      if (data.success) {
        setSuccess('Registration successful! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch {
      setError('Server error. Please try again.');
    }
    setLoading(false);
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">
          <div className="logo-box">📡</div>
          <span>OCMS</span>
        </div>
        <h2 className="auth-title">Create Account</h2>
        <p className="auth-subtitle">Register for Online Cable Management System</p>

        {error && <div className="alert alert-error">⚠️ {error}</div>}
        {success && <div className="alert alert-success">✅ {success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name <span>*</span></label>
              <input className="form-control" type="text" placeholder="Your full name" value={form.full_name} onChange={set('full_name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address <span>*</span></label>
              <input className="form-control" type="email" placeholder="your@email.com" value={form.email} onChange={set('email')} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Mobile Number <span>*</span></label>
              <input className="form-control" type="tel" placeholder="10-digit mobile" value={form.mobile} onChange={set('mobile')} maxLength={10} />
            </div>
            <div className="form-group">
              <label className="form-label">Address <span>*</span></label>
              <input className="form-control" type="text" placeholder="Your address" value={form.address} onChange={set('address')} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password <span>*</span></label>
              <input className="form-control" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password <span>*</span></label>
              <input className="form-control" type="password" placeholder="Repeat password" value={form.confirm_password} onChange={set('confirm_password')} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-divider">Already have an account? <span className="auth-link" onClick={() => navigate('/login')}>Login here</span></div>
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <span className="auth-link" onClick={() => navigate('/')}>← Back to Home</span>
        </div>
      </div>
    </div>
  );
}
