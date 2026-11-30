const { run, get, all } = require('../database/db');

function generateComplaintId() {
  return `COMP-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

function registerComplaint(req, res) {
  try {
    const { category, subject, description } = req.body;
    if (!category || !subject || !description)
      return res.status(400).json({ success: false, message: 'Category, subject and description are required.' });

    const complaintId = generateComplaintId();
    run(`INSERT INTO complaints (user_id, complaint_id, category, subject, description, status) VALUES (?,?,?,?,?,'pending')`,
      [req.user.id, complaintId, category.trim(), subject.trim(), description.trim()]);

    run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
      [req.user.id, 'Complaint Registered', `Your complaint (${complaintId}) has been registered. We will get back to you shortly.`, 'info']);

    return res.status(201).json({ success: true, message: 'Complaint registered successfully.', complaint_id: complaintId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getMyComplaints(req, res) {
  try {
    const complaints = all('SELECT * FROM complaints WHERE user_id=? ORDER BY created_at DESC', [req.user.id]);
    return res.json({ success: true, complaints });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getAllComplaints(req, res) {
  try {
    const search = req.query.search || '';
    const status = req.query.status || '';
    let complaints;

    if (search && status) {
      complaints = all(`SELECT c.*, u.full_name, u.email FROM complaints c JOIN users u ON c.user_id=u.id WHERE c.status=? AND (u.full_name LIKE ? OR u.email LIKE ? OR c.complaint_id LIKE ? OR c.subject LIKE ?) ORDER BY c.created_at DESC`, [status, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`]);
    } else if (search) {
      complaints = all(`SELECT c.*, u.full_name, u.email FROM complaints c JOIN users u ON c.user_id=u.id WHERE u.full_name LIKE ? OR u.email LIKE ? OR c.complaint_id LIKE ? OR c.subject LIKE ? ORDER BY c.created_at DESC`, [`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`]);
    } else if (status) {
      complaints = all(`SELECT c.*, u.full_name, u.email FROM complaints c JOIN users u ON c.user_id=u.id WHERE c.status=? ORDER BY c.created_at DESC`, [status]);
    } else {
      complaints = all(`SELECT c.*, u.full_name, u.email FROM complaints c JOIN users u ON c.user_id=u.id ORDER BY c.created_at DESC`);
    }
    return res.json({ success: true, complaints });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function updateComplaintStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, admin_remarks } = req.body;
    const validStatuses = ['pending', 'in_progress', 'resolved'];
    if (!status || !validStatuses.includes(status))
      return res.status(400).json({ success: false, message: 'Valid status required (pending, in_progress, resolved).' });

    const complaint = get('SELECT * FROM complaints WHERE id=?', [id]);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found.' });

    run(`UPDATE complaints SET status=?, admin_remarks=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [status, admin_remarks || complaint.admin_remarks, id]);

    const msgs = {
      in_progress: 'Your complaint is now being investigated by our team.',
      resolved: 'Your complaint has been resolved. Thank you for your patience.'
    };
    if (msgs[status]) {
      run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
        [complaint.user_id, `Complaint Update: ${complaint.complaint_id}`, msgs[status], status === 'resolved' ? 'success' : 'info']);
    }

    return res.json({ success: true, message: 'Complaint status updated successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { registerComplaint, getMyComplaints, getAllComplaints, updateComplaintStatus };
