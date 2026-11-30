const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'ocms_secret_key_2024_secure';
const JWT_EXPIRES = '24h';

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { generateToken, verifyToken, JWT_SECRET };
