const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/config');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ errors: ['Authorization token is required.'] });
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    return next();
  } catch (error) {
    return res.status(401).json({ errors: ['Invalid or expired token.'] });
  }
}

module.exports = {
  requireAuth
};
