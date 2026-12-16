const { body, param } = require('express-validator');

const name = body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters');
const email = body('email').trim().isEmail().withMessage('Enter a valid email address').isLength({ max: 150 }).normalizeEmail({ gmail_remove_dots: false });
const password = (f = 'password') => body(f).isString().isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters');
const branch = body('branch').trim().isLength({ min: 2, max: 80 }).withMessage('Branch is required');
const semester = body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8').toInt();
const id = param('id').isInt({ min: 1 }).withMessage('Invalid id');

const category = [
  body('branch').trim().isLength({ min: 2, max: 80 }).withMessage('Branch is required'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8').toInt(),
  body('subject').trim().isLength({ min: 2, max: 120 }).withMessage('Subject is required'),
  body('unit').isInt({ min: 1, max: 10 }).withMessage('Unit must be between 1 and 10').toInt(),
];
const noteFields = [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('Description is too long'),
  ...category,
];

module.exports = {
  register: [name, email, password(), branch, semester],
  login: [email, body('password').notEmpty().withMessage('Password is required')],
  profile: [name, branch, semester],
  changePassword: [body('oldPassword').notEmpty().withMessage('Old password is required'), password('newPassword')],
  noteCreate: noteFields,
  noteUpdate: [id, ...noteFields],
  id: [id],
  category: category,
  categoryWithId: [id, ...category],
  userStatus: [id, body('is_active').isBoolean().withMessage('is_active must be true or false').toBoolean()],
  noteStatus: [id, body('status').isIn(['Published', 'Under Review', 'Removed']).withMessage('Invalid status')],
};
