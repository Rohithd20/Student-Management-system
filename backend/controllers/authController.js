const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { revokedTokens } = require('../middleware/auth');

// Compared against when the user doesn't exist, so response time doesn't reveal valid accounts
const DUMMY_HASH = '$2b$10$2x8njTC7RXKg7OCWGO5q3OOHhp2socYrlv8A1474fYCEqvwuviY8m';

exports.login = async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || '').trim();
    const password = String(req.body.password || '');
    const remember = Boolean(req.body.remember);

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Enter your username or email and password.' });
    }

    const user = await User.findByIdentifier(identifier);
    const valid = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
    if (!user || !valid) return res.status(401).json({ message: 'Invalid username/email or password.' });

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: remember ? '30d' : '1d' }
    );
    res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res) => {
  revokedTokens.add(req.token);
  res.json({ message: 'Logged out successfully.' });
};

exports.profile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
