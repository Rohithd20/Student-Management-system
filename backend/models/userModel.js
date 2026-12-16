const pool = require('../config/db');

async function findByIdentifier(identifier) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1', [identifier, identifier]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT id, username, email, created_at FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

module.exports = { findByIdentifier, findById };
