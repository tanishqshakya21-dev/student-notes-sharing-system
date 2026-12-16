const router = require('express').Router();
const c = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const rules = require('../middleware/rules');
const validate = require('../middleware/validate');

router.use(authenticate);
router.get('/me', c.me);
router.put('/me', rules.profile, validate, c.updateMe);
router.put('/me/password', rules.changePassword, validate, c.changePassword);
module.exports = router;
