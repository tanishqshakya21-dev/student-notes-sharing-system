const router = require('express').Router();
const c = require('../controllers/noteController');
const authenticate = require('../middleware/authenticate');
const upload = require('../middleware/upload');
const rules = require('../middleware/rules');
const validate = require('../middleware/validate');
const { fail } = require('../utils/response');

router.use(authenticate);
const needFile = (req, res, next) => (req.file ? next() : fail(res, 400, 'Please select a file to upload'));

router.post('/', upload, rules.noteCreate, validate, needFile, c.create);
router.get('/', c.list);
router.get('/mine', c.mine);                       // before '/:id'
router.get('/:id', rules.id, validate, c.getOne);
router.get('/:id/download', rules.id, validate, c.download);
router.put('/:id', rules.noteUpdate, validate, c.update);
router.delete('/:id', rules.id, validate, c.remove);
module.exports = router;
