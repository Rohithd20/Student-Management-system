const jwt = require('jsonwebtoken');

// Simple in-memory list of logged-out tokens (cleared on server restart).
// For multi-instance production use, replace with Redis or a DB table.
const revokedTokens = new Set();

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentication required.' });
  if (revokedTokens.has(token)) return res.status(401).json({ message: 'Session has ended. Please log in again.' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    req.token = token;
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token.';
    res.status(401).json({ message });
  }
}

module.exports = { authenticate, revokedTokens };
