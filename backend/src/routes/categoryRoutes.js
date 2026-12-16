const router = require('express').Router();
const c = require('../controllers/noteController');
const authenticate = require('../middleware/authenticate');
router.get('/', authenticate, c.categories);
module.exports = router;
