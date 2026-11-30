const initSqlJs = require('sql.js');
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const DB_PATH = path.join(dataDir, 'ocms.db');

let db = null;

// Save database to file
function saveDb() {
  if (db) {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

// Auto-save every 5 seconds if changed
let saveTimeout = null;
function scheduleSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveDb, 1000);
}

function run(sql, params = []) {
  db.run(sql, params);
  scheduleSave();
  // Get last inserted rowid
  const row = db.exec('SELECT last_insert_rowid() as id');
  const changes = db.exec('SELECT changes() as c');
  return {
    lastID: row.length > 0 ? row[0].values[0][0] : null,
    changes: changes.length > 0 ? changes[0].values[0][0] : 0
  };
}

function get(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const result = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return result;
}

function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

async function initializeDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      mobile TEXT NOT NULL,
      address TEXT NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cable_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      validity_days INTEGER NOT NULL DEFAULT 30,
      channels INTEGER NOT NULL,
      description TEXT,
      features TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      package_id INTEGER NOT NULL,
      start_date DATETIME NOT NULL,
      end_date DATETIME NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      subscription_id INTEGER,
      package_id INTEGER NOT NULL,
      transaction_id TEXT UNIQUE NOT NULL,
      amount REAL NOT NULL,
      payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'pending',
      payment_method TEXT DEFAULT 'online',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      complaint_id TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      admin_remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await seedDefaultData();
  saveDb();
  console.log('Database initialized successfully.');

  // Save every 30 seconds
  setInterval(saveDb, 30000);
}

async function seedDefaultData() {
  const adminExists = get('SELECT id FROM users WHERE email = ?', ['admin@ocms.com']);
  if (adminExists) return;

  const adminPwd = bcrypt.hashSync('Admin@123', 10);
  run(`INSERT INTO users (full_name, email, mobile, address, password, role) VALUES (?,?,?,?,?,?)`,
    ['System Administrator', 'admin@ocms.com', '9800000000', 'OCMS Head Office, New Delhi', adminPwd, 'admin']);

  const custPwd = bcrypt.hashSync('Customer@123', 10);
  run(`INSERT INTO users (full_name, email, mobile, address, password, role) VALUES (?,?,?,?,?,?)`,
    ['Demo Customer', 'customer@ocms.com', '9900000001', '123 Main Street, Mumbai, Maharashtra', custPwd, 'customer']);

  const custRow = get('SELECT id FROM users WHERE email = ?', ['customer@ocms.com']);
  const custId = custRow.id;

  const pkgsData = [
    { name: 'Basic Plan', price: 199, validity_days: 30, channels: 100, description: 'Perfect for small families with essential channels.', features: JSON.stringify(['100+ Channels', 'SD Quality', 'Free Installation', '24/7 Support']) },
    { name: 'Standard Plan', price: 349, validity_days: 30, channels: 200, description: 'Great for families who love entertainment and sports.', features: JSON.stringify(['200+ Channels', 'HD Quality', 'Free Installation', '24/7 Support', 'Sports Pack']) },
    { name: 'Premium Plan', price: 499, validity_days: 30, channels: 300, description: 'Premium entertainment with HD & international channels.', features: JSON.stringify(['300+ Channels', 'Full HD Quality', 'Free Installation', '24/7 Support', 'Sports Pack', 'International Channels']) },
    { name: 'Family Plan', price: 699, validity_days: 30, channels: 400, description: 'The ultimate entertainment package for the whole family.', features: JSON.stringify(['400+ Channels', '4K Ultra HD', 'Free Installation', '24/7 Priority Support', 'Sports Pack', 'International Channels', 'Kids Pack', 'Movies Pack']) }
  ];

  for (const pkg of pkgsData) {
    run(`INSERT INTO cable_packages (name, price, validity_days, channels, description, features) VALUES (?,?,?,?,?,?)`,
      [pkg.name, pkg.price, pkg.validity_days, pkg.channels, pkg.description, pkg.features]);
  }

  const stdPkg = get('SELECT id, price FROM cable_packages WHERE name = ?', ['Standard Plan']);
  const startDate = new Date().toISOString();
  const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const subResult = run(`INSERT INTO subscriptions (user_id, package_id, start_date, end_date, status) VALUES (?,?,?,?,?)`,
    [custId, stdPkg.id, startDate, endDate, 'active']);

  const txnId = 'TXN' + Date.now();
  run(`INSERT INTO payments (user_id, subscription_id, package_id, transaction_id, amount, status) VALUES (?,?,?,?,?,?)`,
    [custId, subResult.lastID, stdPkg.id, txnId, 349, 'success']);

  run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
    [custId, 'Welcome to OCMS!', 'Your account has been created. Enjoy your Standard Plan subscription!', 'info']);
  run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?,?,?,?)`,
    [custId, 'Payment Successful', `Payment of Rs. 349 for Standard Plan was successful. TXN ID: ${txnId}`, 'success']);

  console.log('Sample data seeded successfully.');
}

module.exports = { run, get, all, initializeDatabase };
