const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const { fail } = require('../utils/response');

module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return fail(res, 401, 'Login required');
  try {
    req.user = jwt.verify(token, JWT_SECRET); // { id, role }
    next();
  } catch (err) {
    return fail(res, 401, 'Invalid or expired token');
  }
};
