import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/Layout';
import { dashboardAPI } from '../../services/api';

function ReportCard({ title, value, icon, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-info"><h3>{value}</h3><p>{title}</p></div>
    </div>
  );
}

export default function Reports() {
  const { token } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    dashboardAPI.getReports(token)
      .then(res => { if (res.success) setReport(res.report); })
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const downloadCSV = () => {
    if (!report) return;
    const rows = [
      ['Report', 'Value'],
      ['Total Customers', report.totalCustomers],
      ['Active Subscriptions', report.activeSubscriptions],
      ['Expired Subscriptions', report.expiredSubscriptions],
      ['Pending Subscriptions', report.pendingSubscriptions],
      ['Successful Payments', report.successPayments],
      ['Failed Payments', report.failedPayments],
      ['Pending Payments', report.pendingPayments],
      ['Total Revenue (Rs.)', report.totalRevenue],
      ['Pending Complaints', report.pendingComplaints],
      ['In Progress Complaints', report.inProgressComplaints],
      ['Resolved Complaints', report.resolvedComplaints],
    ];
    if (report.packageWiseRevenue && Array.isArray(report.packageWiseRevenue)) {
      rows.push([]);
      rows.push(['Package', 'Subscriptions', 'Revenue (Rs.)']);
      report.packageWiseRevenue.forEach(p => rows.push([p.name, p.subscription_count, p.revenue || 0]));
    }
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OCMS_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout title="Reports">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>📈 System Reports</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={load}>🔄 Refresh</button>
          <button className="btn btn-success btn-sm" onClick={downloadCSV} disabled={!report}>📥 Download CSV</button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', paddingTop: 60 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
      ) : !report ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>Failed to load reports.</div>
      ) : (
        <>
          {/* Customer Stats */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header"><h3 className="card-title">👥 Customer Statistics</h3></div>
            <div className="stats-grid">
              <ReportCard icon="👥" title="Total Customers" value={report.totalCustomers} color="blue" />
            </div>
          </div>

          {/* Subscription Stats */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header"><h3 className="card-title">📋 Subscription Statistics</h3></div>
            <div className="stats-grid">
              <ReportCard icon="✅" title="Active Subscriptions" value={report.activeSubscriptions} color="green" />
              <ReportCard icon="❌" title="Expired Subscriptions" value={report.expiredSubscriptions} color="red" />
              <ReportCard icon="⏳" title="Pending Subscriptions" value={report.pendingSubscriptions} color="orange" />
            </div>
          </div>

          {/* Payment Stats */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header"><h3 className="card-title">💳 Payment Statistics</h3></div>
            <div className="stats-grid">
              <ReportCard icon="✅" title="Successful Payments" value={report.successPayments} color="green" />
              <ReportCard icon="❌" title="Failed Payments" value={report.failedPayments} color="red" />
              <ReportCard icon="⏳" title="Pending Payments" value={report.pendingPayments} color="orange" />
              <ReportCard icon="💰" title={`Total Revenue`} value={`Rs. ${Number(report.totalRevenue || 0).toFixed(0)}`} color="purple" />
            </div>
          </div>

          {/* Complaint Stats */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header"><h3 className="card-title">📢 Complaint Statistics</h3></div>
            <div className="stats-grid">
              <ReportCard icon="⏳" title="Pending Complaints" value={report.pendingComplaints} color="orange" />
              <ReportCard icon="🔍" title="In Progress" value={report.inProgressComplaints} color="blue" />
              <ReportCard icon="✅" title="Resolved Complaints" value={report.resolvedComplaints} color="green" />
            </div>
          </div>

          {/* Package-wise Revenue */}
          {report.packageWiseRevenue && report.packageWiseRevenue.length > 0 && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">📦 Package-wise Performance</h3></div>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Package Name</th>
                      <th>Total Subscriptions</th>
                      <th>Revenue Generated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.packageWiseRevenue.map((p, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.subscription_count}</td>
                        <td><strong>Rs. {Number(p.revenue || 0).toFixed(0)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
