import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CustomerLayout } from '../../components/Layout';
import { paymentAPI, packageAPI } from '../../services/api';

export default function PaymentPage() {
  const { token, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [step, setStep] = useState('select'); // select | confirm | processing | result
  const [packages, setPackages] = useState([]);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [subId, setSubId] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If navigated from package selection with subscription data
    if (location.state?.package) {
      setSelectedPkg(location.state.package);
      setSubId(location.state.subscription_id);
      setStep('confirm');
    } else {
      packageAPI.getPackages().then(res => { if (res.success) setPackages(res.packages); });
    }
  }, [location.state]);

  const handlePackageSelect = (pkg) => {
    setSelectedPkg(pkg);
    setStep('confirm');
  };

  const handlePay = async (force_result) => {
    setStep('processing');
    setLoading(true);
    try {
      const data = await paymentAPI.simulatePayment(token, {
        subscription_id: subId,
        package_id: selectedPkg.id,
        amount: selectedPkg.price,
        force_result
      });
      if (data.success) {
        setPaymentResult(data.payment);
        setStep('result');
      }
    } catch { setStep('confirm'); }
    setLoading(false);
  };

  const reset = () => {
    setStep('select');
    setSelectedPkg(null);
    setSubId(null);
    setPaymentResult(null);
    navigate('/payment', { replace: true, state: null });
  };

  return (
    <CustomerLayout title="Make Payment">
      <div className="payment-container">
        <div className="page-header"><h1>💳 Make Payment</h1></div>

        {/* Step: Select Package */}
        {step === 'select' && (
          <div>
            <p style={{ color: '#64748b', marginBottom: 24 }}>Select a cable plan to proceed with payment.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {packages.map(pkg => (
                <div key={pkg.id} className="card" style={{ cursor: 'pointer', transition: 'all 0.2s', border: '2px solid transparent' }}
                  onClick={() => handlePackageSelect(pkg)}
                  onMouseOver={e => e.currentTarget.style.borderColor = '#2563eb'}
                  onMouseOut={e => e.currentTarget.style.borderColor = 'transparent'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{pkg.name}</div>
                      <div style={{ color: '#64748b', fontSize: 14 }}>{pkg.channels}+ Channels • {pkg.validity_days} Days</div>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#2563eb' }}>₹{pkg.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step: Confirm */}
        {step === 'confirm' && selectedPkg && (
          <div className="card">
            <div className="card-header"><div className="card-title">Payment Summary</div></div>
            <div className="payment-summary">
              <div className="payment-row"><span>Customer</span><span>{user?.full_name}</span></div>
              <div className="payment-row"><span>Email</span><span>{user?.email}</span></div>
              <div className="payment-row"><span>Package</span><span>{selectedPkg.name}</span></div>
              <div className="payment-row"><span>Validity</span><span>{selectedPkg.validity_days} Days</span></div>
              <div className="payment-row"><span>Channels</span><span>{selectedPkg.channels}+</span></div>
              <div className="payment-row"><span>Total Amount</span><span style={{ color: '#2563eb' }}>₹{selectedPkg.price}</span></div>
            </div>

            <div className="alert alert-info" style={{ marginBottom: 20 }}>
              ℹ️ This is a <strong>simulated payment</strong> for demonstration. No real money will be charged.
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-success btn-lg" style={{ flex: 1 }} onClick={() => handlePay('success')}>
                ✅ Pay Now (Success)
              </button>
              <button className="btn btn-danger" onClick={() => handlePay('fail')}>
                ❌ Simulate Failure
              </button>
            </div>
            <button className="btn btn-secondary btn-block" style={{ marginTop: 10 }} onClick={reset}>Cancel</button>
          </div>
        )}

        {/* Step: Processing */}
        {step === 'processing' && (
          <div className="card">
            <div className="payment-result">
              <div className="payment-result-icon">⏳</div>
              <h2>Processing Payment...</h2>
              <p>Please wait while we process your payment securely.</p>
              <div className="spinner" style={{ margin: '0 auto' }}></div>
            </div>
          </div>
        )}

        {/* Step: Result */}
        {step === 'result' && paymentResult && (
          <div className="card">
            <div className="payment-result">
              <div className="payment-result-icon">{paymentResult.status === 'success' ? '✅' : '❌'}</div>
              <h2 style={{ color: paymentResult.status === 'success' ? '#22c55e' : '#ef4444' }}>
                Payment {paymentResult.status === 'success' ? 'Successful!' : 'Failed!'}
              </h2>
              <p>{paymentResult.status === 'success' ? 'Your subscription is now active. Enjoy your cable services!' : 'Payment could not be processed. Please try again.'}</p>
            </div>

            <div className="payment-summary">
              <div className="payment-row"><span>Transaction ID</span><span style={{ fontSize: 13 }}>{paymentResult.transaction_id}</span></div>
              <div className="payment-row"><span>Package</span><span>{paymentResult.package_name}</span></div>
              <div className="payment-row"><span>Amount</span><span>₹{paymentResult.amount}</span></div>
              <div className="payment-row"><span>Status</span><span className={`badge badge-${paymentResult.status === 'success' ? 'success' : 'danger'}`}>{paymentResult.status}</span></div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              {paymentResult.status === 'success' ? (
                <>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate('/subscriptions')}>View Subscription</button>
                  <button className="btn btn-secondary" onClick={() => navigate('/payment-history')}>Payment History</button>
                </>
              ) : (
                <>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={reset}>Try Again</button>
                  <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
