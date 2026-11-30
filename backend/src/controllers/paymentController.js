const { run, get, all } = require('../database/db');

function simulatePayment(req, res) {
  try {
    const { subscription_id, package_id, amount, force_result = 'success', payment_method = 'online' } = req.body;
    if (!package_id || !amount)
      return res.status(400).json({ success: false, message: 'Package ID and amount are required.' });

    const pkg = get('SELECT * FROM cable_packages WHERE id=?', [package_id]);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found.' });

    const transactionId = 'TXN' + Date.now() + Math.floor(Math.random() * 10000);
    const status = force_result === 'fail' ? 'failed' : 'success';

    const result = run(
      `INSERT INTO payments (user_id, subscription_id, package_id, transaction_id, amount, status, payment_method) VALUES (?,?,?,?,?,?,?)`,
      [req.user.id, subscription_id || null, package_id, transactionId, parseFloat(amount), status, payment_method]
    );

    if (status === 'success' && subscription_id) {
      run(`UPDATE subscriptions SET status='active', updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?`,
        [subscription_id, req.user.id]);
      run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
        [req.user.id, 'Payment Successful!', `Payment of Rs. ${amount} for ${pkg.name} successful. TXN: ${transactionId}`, 'success']);
    } else if (status === 'failed') {
      run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
        [req.user.id, 'Payment Failed', `Payment of Rs. ${amount} for ${pkg.name} failed. TXN: ${transactionId}`, 'error']);
    }

    return res.json({
      success: true,
      payment: { id: result.lastID, transaction_id: transactionId, status, amount, package_name: pkg.name, payment_date: new Date().toISOString() }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getPaymentHistory(req, res) {
  try {
    const payments = all(`
      SELECT p.*, cp.name as package_name FROM payments p
      JOIN cable_packages cp ON p.package_id=cp.id
      WHERE p.user_id=? ORDER BY p.created_at DESC
    `, [req.user.id]);
    return res.json({ success: true, payments });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getAllPayments(req, res) {
  try {
    const search = req.query.search || '';
    const status = req.query.status || '';
    let payments;

    if (search && status) {
      payments = all(`SELECT p.*, u.full_name, u.email, cp.name as package_name FROM payments p JOIN users u ON p.user_id=u.id JOIN cable_packages cp ON p.package_id=cp.id WHERE p.status=? AND (u.full_name LIKE ? OR u.email LIKE ? OR p.transaction_id LIKE ?) ORDER BY p.created_at DESC`, [status, `%${search}%`, `%${search}%`, `%${search}%`]);
    } else if (search) {
      payments = all(`SELECT p.*, u.full_name, u.email, cp.name as package_name FROM payments p JOIN users u ON p.user_id=u.id JOIN cable_packages cp ON p.package_id=cp.id WHERE u.full_name LIKE ? OR u.email LIKE ? OR p.transaction_id LIKE ? ORDER BY p.created_at DESC`, [`%${search}%`, `%${search}%`, `%${search}%`]);
    } else if (status) {
      payments = all(`SELECT p.*, u.full_name, u.email, cp.name as package_name FROM payments p JOIN users u ON p.user_id=u.id JOIN cable_packages cp ON p.package_id=cp.id WHERE p.status=? ORDER BY p.created_at DESC`, [status]);
    } else {
      payments = all(`SELECT p.*, u.full_name, u.email, cp.name as package_name FROM payments p JOIN users u ON p.user_id=u.id JOIN cable_packages cp ON p.package_id=cp.id ORDER BY p.created_at DESC`);
    }

    const revRow = get(`SELECT COALESCE(SUM(amount),0) as total FROM payments WHERE status='success'`);
    return res.json({ success: true, payments, totalRevenue: revRow ? revRow.total : 0 });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { simulatePayment, getPaymentHistory, getAllPayments };
