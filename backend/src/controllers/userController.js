const { run, get, all } = require('../database/db');
const bcrypt = require('bcryptjs');

function getProfile(req, res) {
  try {
    const user = get('SELECT id, full_name, email, mobile, address, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function updateProfile(req, res) {
  try {
    const { full_name, mobile, address } = req.body;
    if (!full_name || !mobile || !address)
      return res.status(400).json({ success: false, message: 'Name, mobile and address are required.' });

    run(`UPDATE users SET full_name=?, mobile=?, address=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [full_name.trim(), mobile.trim(), address.trim(), req.user.id]);

    const updated = get('SELECT id, full_name, email, mobile, address, role, created_at FROM users WHERE id = ?', [req.user.id]);
    return res.json({ success: true, message: 'Profile updated successfully.', user: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getAllCustomers(req, res) {
  try {
    const search = req.query.search || '';
    let customers;
    if (search) {
      customers = all(
        `SELECT id, full_name, email, mobile, address, created_at FROM users WHERE role='customer' AND (full_name LIKE ? OR email LIKE ? OR mobile LIKE ?) ORDER BY created_at DESC`,
        [`%${search}%`, `%${search}%`, `%${search}%`]
      );
    } else {
      customers = all(`SELECT id, full_name, email, mobile, address, created_at FROM users WHERE role='customer' ORDER BY created_at DESC`);
    }
    return res.json({ success: true, customers });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function addCustomer(req, res) {
  try {
    const { full_name, email, mobile, address, password } = req.body;
    if (!full_name || !email || !mobile || !address || !password)
      return res.status(400).json({ success: false, message: 'All fields are required.' });

    const existing = get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) return res.status(409).json({ success: false, message: 'Email already exists.' });

    const hashed = bcrypt.hashSync(password, 10);
    run(`INSERT INTO users (full_name, email, mobile, address, password, role) VALUES (?,?,?,?,?,'customer')`,
      [full_name.trim(), email.toLowerCase().trim(), mobile.trim(), address.trim(), hashed]);

    return res.status(201).json({ success: true, message: 'Customer added successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function updateCustomer(req, res) {
  try {
    const { id } = req.params;
    const { full_name, mobile, address } = req.body;
    if (!full_name || !mobile || !address)
      return res.status(400).json({ success: false, message: 'Name, mobile, and address are required.' });

    const user = get('SELECT id FROM users WHERE id = ? AND role = "customer"', [id]);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });

    run(`UPDATE users SET full_name=?, mobile=?, address=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [full_name.trim(), mobile.trim(), address.trim(), id]);

    return res.json({ success: true, message: 'Customer updated successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function deleteCustomer(req, res) {
  try {
    const { id } = req.params;
    const user = get('SELECT id FROM users WHERE id = ? AND role = "customer"', [id]);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });
    run('DELETE FROM users WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Customer deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getProfile, updateProfile, getAllCustomers, addCustomer, updateCustomer, deleteCustomer };
