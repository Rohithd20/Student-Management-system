// Creates the first administrator with a bcrypt-hashed password.
// Usage: set ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD in .env, then run `npm run create-admin`
require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../config/db');

(async () => {
  const { ADMIN_USERNAME: username, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!username || !email || !password) {
    console.error('Set ADMIN_USERNAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env first.');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
  }
  try {
    const hash = await bcrypt.hash(password, 12);
    await pool.execute('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email.toLowerCase(), hash]);
    console.log(`Admin "${username}" created. You can now log in.`);
  } catch (err) {
    console.error(err.code === 'ER_DUP_ENTRY' ? 'An admin with that username or email already exists.' : err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
