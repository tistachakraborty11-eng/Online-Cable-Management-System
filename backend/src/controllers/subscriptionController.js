const { run, get, all } = require('../database/db');

function getMySubscriptions(req, res) {
  try {
    // Auto-expire
    const now = new Date().toISOString();
    all(`SELECT id FROM subscriptions WHERE user_id=? AND status='active' AND end_date<?`, [req.user.id, now])
      .forEach(s => run(`UPDATE subscriptions SET status='expired', updated_at=CURRENT_TIMESTAMP WHERE id=?`, [s.id]));

    const subs = all(`
      SELECT s.*, cp.name as package_name, cp.price, cp.channels, cp.validity_days
      FROM subscriptions s JOIN cable_packages cp ON s.package_id=cp.id
      WHERE s.user_id=? ORDER BY s.created_at DESC
    `, [req.user.id]);
    return res.json({ success: true, subscriptions: subs });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function createSubscription(req, res) {
  try {
    const { package_id } = req.body;
    if (!package_id) return res.status(400).json({ success: false, message: 'Package ID is required.' });

    const pkg = get('SELECT * FROM cable_packages WHERE id=? AND is_active=1', [package_id]);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found.' });

    const activeSub = get(`SELECT id FROM subscriptions WHERE user_id=? AND package_id=? AND status='active'`, [req.user.id, package_id]);
    if (activeSub) return res.status(409).json({ success: false, message: 'You already have an active subscription for this package.' });

    const startDate = new Date().toISOString();
    const endDate = new Date(Date.now() + pkg.validity_days * 24 * 60 * 60 * 1000).toISOString();

    const result = run(
      `INSERT INTO subscriptions (user_id, package_id, start_date, end_date, status) VALUES (?,?,?,?,'pending')`,
      [req.user.id, package_id, startDate, endDate]
    );

    return res.status(201).json({ success: true, message: 'Subscription created. Please complete payment.', subscription_id: result.lastID, package: pkg });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function renewSubscription(req, res) {
  try {
    const { id } = req.params;
    const sub = get('SELECT * FROM subscriptions WHERE id=? AND user_id=?', [id, req.user.id]);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found.' });

    const pkg = get('SELECT * FROM cable_packages WHERE id=?', [sub.package_id]);
    const now = new Date();
    const currentEnd = new Date(sub.end_date);
    const startDate = currentEnd > now ? currentEnd.toISOString() : now.toISOString();
    const endDate = new Date(new Date(startDate).getTime() + pkg.validity_days * 24 * 60 * 60 * 1000).toISOString();

    const result = run(
      `INSERT INTO subscriptions (user_id, package_id, start_date, end_date, status) VALUES (?,?,?,?,'pending')`,
      [req.user.id, sub.package_id, startDate, endDate]
    );

    return res.status(201).json({ success: true, message: 'Renewal initiated. Please complete payment.', subscription_id: result.lastID, package: pkg });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getAllSubscriptions(req, res) {
  try {
    const search = req.query.search || '';
    const status = req.query.status || '';
    let subs;

    if (search && status) {
      subs = all(`SELECT s.*, u.full_name, u.email, cp.name as package_name, cp.price FROM subscriptions s JOIN users u ON s.user_id=u.id JOIN cable_packages cp ON s.package_id=cp.id WHERE s.status=? AND (u.full_name LIKE ? OR u.email LIKE ? OR cp.name LIKE ?) ORDER BY s.created_at DESC`, [status, `%${search}%`, `%${search}%`, `%${search}%`]);
    } else if (search) {
      subs = all(`SELECT s.*, u.full_name, u.email, cp.name as package_name, cp.price FROM subscriptions s JOIN users u ON s.user_id=u.id JOIN cable_packages cp ON s.package_id=cp.id WHERE u.full_name LIKE ? OR u.email LIKE ? OR cp.name LIKE ? ORDER BY s.created_at DESC`, [`%${search}%`, `%${search}%`, `%${search}%`]);
    } else if (status) {
      subs = all(`SELECT s.*, u.full_name, u.email, cp.name as package_name, cp.price FROM subscriptions s JOIN users u ON s.user_id=u.id JOIN cable_packages cp ON s.package_id=cp.id WHERE s.status=? ORDER BY s.created_at DESC`, [status]);
    } else {
      subs = all(`SELECT s.*, u.full_name, u.email, cp.name as package_name, cp.price FROM subscriptions s JOIN users u ON s.user_id=u.id JOIN cable_packages cp ON s.package_id=cp.id ORDER BY s.created_at DESC`);
    }
    return res.json({ success: true, subscriptions: subs });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getMySubscriptions, createSubscription, renewSubscription, getAllSubscriptions };
