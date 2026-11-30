const bcrypt = require('bcryptjs');
const { run, get, all } = require('../database/db');
const { generateToken } = require('../utils/jwt');

function register(req, res) {
  try {
    const { full_name, email, mobile, address, password } = req.body;
    if (!full_name || !email || !mobile || !address || !password)
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    const existing = get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered.' });

    const hashed = bcrypt.hashSync(password, 10);
    const result = run(
      `INSERT INTO users (full_name, email, mobile, address, password, role) VALUES (?,?,?,?,?,'customer')`,
      [full_name.trim(), email.toLowerCase().trim(), mobile.trim(), address.trim(), hashed]
    );

    run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
      [result.lastID, 'Welcome to OCMS!', `Hello ${full_name}, welcome to Online Cable Management System!`, 'info']);

    return res.status(201).json({ success: true, message: 'Registration successful. Please login.' });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
}

function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required.' });

    const user = get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    const match = bcrypt.compareSync(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.full_name });
    return res.json({
      success: true, message: 'Login successful.', token,
      user: { id: user.id, full_name: user.full_name, email: user.email, mobile: user.mobile, address: user.address, role: user.role, created_at: user.created_at }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
}

function getMe(req, res) {
  try {
    const user = get('SELECT id, full_name, email, mobile, address, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { register, login, getMe };
