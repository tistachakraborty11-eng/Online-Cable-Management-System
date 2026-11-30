import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please fill all fields.'); return; }
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      if (data.success) {
        navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
      } else {
        setError(data.message || 'Login failed.');
      }
    } catch {
      setError('Server error. Please try again.');
    }
    setLoading(false);
  };

  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@ocms.com', password: 'Admin@123' });
    else setForm({ email: 'customer@ocms.com', password: 'Customer@123' });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-box">📡</div>
          <span>OCMS</span>
        </div>
        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Sign in to your OCMS account</p>

        <div className="demo-creds">
          <h4>🔑 Demo Credentials:</h4>
          <p>Admin: admin@ocms.com / Admin@123</p>
          <p>Customer: customer@ocms.com / Customer@123</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button className="btn btn-sm btn-secondary" onClick={() => fillDemo('admin')}>Fill Admin</button>
            <button className="btn btn-sm btn-secondary" onClick={() => fillDemo('customer')}>Fill Customer</button>
          </div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address <span>*</span></label>
            <input className="form-control" type="email" placeholder="Enter your email"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Password <span>*</span></label>
            <input className="form-control" type="password" placeholder="Enter your password"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">Don't have an account? <span className="auth-link" onClick={() => navigate('/register')}>Register here</span></div>
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <span className="auth-link" onClick={() => navigate('/')}>← Back to Home</span>
        </div>
      </div>
    </div>
  );
}
