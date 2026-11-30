const { run, get, all } = require('../database/db');

function getPackages(req, res) {
  try {
    const packages = all('SELECT * FROM cable_packages WHERE is_active = 1 ORDER BY price ASC');
    return res.json({ success: true, packages });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function getAllPackages(req, res) {
  try {
    const packages = all('SELECT * FROM cable_packages ORDER BY price ASC');
    return res.json({ success: true, packages });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function addPackage(req, res) {
  try {
    const { name, price, validity_days, channels, description, features } = req.body;
    if (!name || !price || !validity_days || !channels)
      return res.status(400).json({ success: false, message: 'Name, price, validity, and channels are required.' });

    run(`INSERT INTO cable_packages (name, price, validity_days, channels, description, features) VALUES (?,?,?,?,?,?)`,
      [name.trim(), parseFloat(price), parseInt(validity_days), parseInt(channels), description || '', JSON.stringify(features || [])]);

    return res.status(201).json({ success: true, message: 'Package added successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function updatePackage(req, res) {
  try {
    const { id } = req.params;
    const { name, price, validity_days, channels, description, features, is_active } = req.body;

    const pkg = get('SELECT id FROM cable_packages WHERE id = ?', [id]);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found.' });

    run(`UPDATE cable_packages SET name=?, price=?, validity_days=?, channels=?, description=?, features=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [name.trim(), parseFloat(price), parseInt(validity_days), parseInt(channels), description || '', JSON.stringify(features || []), is_active !== undefined ? (is_active ? 1 : 0) : 1, id]);

    return res.json({ success: true, message: 'Package updated successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

function deletePackage(req, res) {
  try {
    const { id } = req.params;
    const pkg = get('SELECT id FROM cable_packages WHERE id = ?', [id]);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found.' });
    run('UPDATE cable_packages SET is_active=0, updated_at=CURRENT_TIMESTAMP WHERE id=?', [id]);
    return res.json({ success: true, message: 'Package deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getPackages, getAllPackages, addPackage, updatePackage, deletePackage };
