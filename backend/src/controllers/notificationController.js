const { run, get, all } = require('../database/db');

function getNotifications(req, res) {
  try {
    const notifications = all('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50', [req.user.id]);
    const unreadRow = get('SELECT COUNT(*) as count FROM notifications WHERE user_id=? AND is_read=0', [req.user.id]);
    return res.json({ success: true, notifications, unreadCount: unreadRow ? unreadRow.count : 0 });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function markAllRead(req, res) {
  try {
    run('UPDATE notifications SET is_read=1 WHERE user_id=?', [req.user.id]);
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function markRead(req, res) {
  try {
    const { id } = req.params;
    run('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?', [id, req.user.id]);
    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function sendNotification(req, res) {
  try {
    const { user_id, title, message, type } = req.body;
    if (!title || !message)
      return res.status(400).json({ success: false, message: 'Title and message are required.' });

    if (user_id) {
      run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`, [user_id, title, message, type || 'info']);
    } else {
      const customers = all(`SELECT id FROM users WHERE role='customer'`);
      customers.forEach(c => run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`, [c.id, title, message, type || 'info']));
    }

    return res.json({ success: true, message: 'Notification sent successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getNotifications, markAllRead, markRead, sendNotification };
