import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { packageAPI, subscriptionAPI } from '../../services/api';

export default function CablePackages() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    packageAPI.getPackages()
      .then(res => { if (res.success) setPackages(res.packages); })
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (pkg) => {
    setMsg({ type: '', text: '' });
    setSubscribing(pkg.id);
    try {
      const data = await subscriptionAPI.createSubscription(token, pkg.id);
      if (data.success) {
        navigate('/payment', { state: { subscription_id: data.subscription_id, package: data.package } });
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch { setMsg({ type: 'error', text: 'Server error.' }); }
    setSubscribing(null);
  };

  const getFeatures = (pkg) => {
    try {
      const f = JSON.parse(pkg.features || '[]');
      return f.length > 0 ? f : [`${pkg.channels}+ Channels`, `${pkg.validity_days} Days Validity`, 'HD Quality', 'Free Installation', '24/7 Support'];
    } catch {
      return [`${pkg.channels}+ Channels`, `${pkg.validity_days} Days Validity`, 'HD Quality', '24/7 Support'];
    }
  };

  if (loading) return <CustomerLayout title="Cable Packages"><div style={{ textAlign: 'center', paddingTop: 60 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div></CustomerLayout>;

  return (
    <CustomerLayout title="Cable Packages">
      <div className="page-header">
        <h1>Available Cable Plans</h1>
        <span style={{ color: '#64748b', fontSize: 14 }}>{packages.length} plans available</span>
      </div>

      {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}

      <div className="packages-grid">
        {packages.map(pkg => (
          <div key={pkg.id} className="package-card">
            <div className="package-card-header">
              <div className="package-card-name">{pkg.name}</div>
              <div className="package-card-price">₹{pkg.price}<small>/month</small></div>
              <div style={{ fontSize: 13, opacity: 0.85, marginTop: 6 }}>{pkg.channels}+ Channels • {pkg.validity_days} Days</div>
            </div>
            <div className="package-card-body">
              <p style={{ fontSize: 14, color: '#64748b', marginBottom: 16 }}>{pkg.description}</p>
              <ul className="package-card-features">
                {getFeatures(pkg).map((f, i) => <li key={i}>{f}</li>)}
              </ul>
              <button
                className="btn btn-primary btn-block"
                onClick={() => handleSubscribe(pkg)}
                disabled={subscribing === pkg.id}
              >
                {subscribing === pkg.id ? 'Processing...' : '📡 Select This Plan'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </CustomerLayout>
  );
}
