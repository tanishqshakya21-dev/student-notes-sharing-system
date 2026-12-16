const router = require('express').Router();
const c = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const rules = require('../middleware/rules');
const validate = require('../middleware/validate');

router.use(authenticate, authorize('admin')); // every admin route is protected here
router.get('/stats', c.stats);
router.get('/users', c.users);
router.patch('/users/:id/status', rules.userStatus, validate, c.setUserStatus);
router.get('/notes', c.notes);
router.patch('/notes/:id/status', rules.noteStatus, validate, c.setNoteStatus);
router.delete('/notes/:id', rules.id, validate, c.removeNote);
router.get('/categories', c.categories);
router.post('/categories', rules.category, validate, c.addCategory);
router.put('/categories/:id', rules.categoryWithId, validate, c.updateCategory);
router.delete('/categories/:id', rules.id, validate, c.deleteCategory);
module.exports = router;
