const { run, get, all } = require('../database/db');

function getDashboardStats(req, res) {
  try {
    const totalCustomers = get(`SELECT COUNT(*) as count FROM users WHERE role='customer'`);
    const totalActiveSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE status='active'`);
    const expiredSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE status='expired'`);
    const pendingSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE status='pending'`);
    const totalSubs = get(`SELECT COUNT(*) as count FROM subscriptions`);
    const totalPayments = get(`SELECT COUNT(*) as count FROM payments WHERE status='success'`);
    const pendingComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE status='pending'`);
    const inProgressComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE status='in_progress'`);
    const resolvedComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE status='resolved'`);
    const totalRevenue = get(`SELECT COALESCE(SUM(amount),0) as total FROM payments WHERE status='success'`);

    const recentPayments = all(`
      SELECT p.*, u.full_name, cp.name as package_name
      FROM payments p JOIN users u ON p.user_id=u.id JOIN cable_packages cp ON p.package_id=cp.id
      ORDER BY p.created_at DESC LIMIT 5
    `);
    const recentComplaints = all(`
      SELECT c.*, u.full_name FROM complaints c JOIN users u ON c.user_id=u.id
      ORDER BY c.created_at DESC LIMIT 5
    `);

    return res.json({
      success: true,
      stats: {
        totalCustomers: totalCustomers.count,
        totalActiveSubscriptions: totalActiveSubs.count,
        activeSubscriptions: totalActiveSubs.count,
        expiredSubscriptions: expiredSubs.count,
        pendingSubscriptions: pendingSubs.count,
        totalSubscriptions: totalSubs.count,
        totalPayments: totalPayments.count,
        pendingComplaints: pendingComplaints.count,
        inProgressComplaints: inProgressComplaints.count,
        resolvedComplaints: resolvedComplaints.count,
        totalRevenue: totalRevenue.total
      },
      recentPayments,
      recentComplaints
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getCustomerDashboard(req, res) {
  try {
    const now = new Date().toISOString();
    all(`SELECT id FROM subscriptions WHERE user_id=? AND status='active' AND end_date<?`, [req.user.id, now])
      .forEach(s => run(`UPDATE subscriptions SET status='expired', updated_at=CURRENT_TIMESTAMP WHERE id=?`, [s.id]));

    const activeSub = get(`
      SELECT s.*, cp.name as package_name, cp.channels, cp.price
      FROM subscriptions s JOIN cable_packages cp ON s.package_id=cp.id
      WHERE s.user_id=? AND s.status='active' ORDER BY s.end_date DESC LIMIT 1
    `, [req.user.id]);

    const lastPayment = get(`
      SELECT p.*, cp.name as package_name FROM payments p
      JOIN cable_packages cp ON p.package_id=cp.id
      WHERE p.user_id=? ORDER BY p.created_at DESC LIMIT 1
    `, [req.user.id]);

    const pendingComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE user_id=? AND status!='resolved'`, [req.user.id]);
    const unreadNotifications = get(`SELECT COUNT(*) as count FROM notifications WHERE user_id=? AND is_read=0`, [req.user.id]);
    const totalSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE user_id=?`, [req.user.id]);

    return res.json({
      success: true,
      dashboard: {
        activeSub,
        lastPayment,
        pendingComplaints: pendingComplaints ? pendingComplaints.count : 0,
        unreadNotifications: unreadNotifications ? unreadNotifications.count : 0,
        totalSubscriptions: totalSubs ? totalSubs.count : 0
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getReports(req, res) {
  try {
    const customerCount = get(`SELECT COUNT(*) as count FROM users WHERE role='customer'`);
    const activeSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE status='active'`);
    const expiredSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE status='expired'`);
    const pendingSubs = get(`SELECT COUNT(*) as count FROM subscriptions WHERE status='pending'`);
    const successPayments = get(`SELECT COUNT(*) as count, COALESCE(SUM(amount),0) as total FROM payments WHERE status='success'`);
    const failedPayments = get(`SELECT COUNT(*) as count FROM payments WHERE status='failed'`);
    const pendingPayments = get(`SELECT COUNT(*) as count FROM payments WHERE status='pending'`);
    const pendingComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE status='pending'`);
    const inProgressComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE status='in_progress'`);
    const resolvedComplaints = get(`SELECT COUNT(*) as count FROM complaints WHERE status='resolved'`);

    const packageWiseRevenue = all(`
      SELECT cp.name, COUNT(p.id) as subscription_count, COALESCE(SUM(p.amount),0) as revenue
      FROM payments p JOIN cable_packages cp ON p.package_id=cp.id
      WHERE p.status='success' GROUP BY cp.id, cp.name ORDER BY revenue DESC
    `);

    const reportData = {
      totalCustomers: customerCount.count,
      customers: customerCount.count,
      activeSubscriptions: activeSubs.count,
      expiredSubscriptions: expiredSubs.count,
      pendingSubscriptions: pendingSubs.count,
      successPayments: successPayments.count,
      successfulPayments: successPayments.count,
      totalRevenue: successPayments.total,
      failedPayments: failedPayments.count,
      pendingPayments: pendingPayments.count,
      pendingComplaints: pendingComplaints.count,
      inProgressComplaints: inProgressComplaints.count,
      resolvedComplaints: resolvedComplaints.count,
      packageWiseRevenue
    };

    return res.json({
      success: true,
      report: reportData,
      reports: reportData
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getDashboardStats, getCustomerDashboard, getReports };
