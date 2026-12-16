const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/authController');
const rules = require('../middleware/rules');
const validate = require('../middleware/validate');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: Number(process.env.AUTH_RATE_LIMIT || 50),
  standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again later', data: null },
});
router.post('/register', authLimiter, rules.register, validate, c.register);
router.post('/login', authLimiter, rules.login, validate, c.login);
module.exports = router;
