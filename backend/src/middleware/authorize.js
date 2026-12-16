const { fail } = require('../utils/response');

module.exports = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return fail(res, 403, 'Access denied');
  next();
};
