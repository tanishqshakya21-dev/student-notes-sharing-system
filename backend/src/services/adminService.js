const db = require('../config/db');
const fileService = require('./fileService');
const activity = require('./activityService');
const { HttpError } = require('../utils/response');

exports.stats = async () => {
  const [[u]] = await db.query('SELECT COUNT(*) AS users FROM users');
  const [[n]] = await db.query('SELECT COUNT(*) AS notes FROM notes');
  const [[d]] = await db.query('SELECT COUNT(*) AS downloads FROM downloads');
  const [[c]] = await db.query('SELECT COUNT(*) AS categories FROM categories');
  return { ...u, ...n, ...d, ...c };
};

exports.listUsers = async () => {
  const [rows] = await db.execute(
    'SELECT user_id, name, email, branch, semester, account_role AS role, is_active, created_at FROM users ORDER BY created_at DESC, user_id DESC');
  return rows;
};

exports.setUserStatus = async (admin, id, isActive) => {
  if (admin.id === id) throw new HttpError(400, 'You cannot change your own status');
  const [r] = await db.execute('UPDATE users SET is_active = ? WHERE user_id = ?', [isActive ? 1 : 0, id]);
  if (!r.affectedRows) throw new HttpError(404, 'User not found');
  await activity.log(admin.id, isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', 'user:' + id);
};

exports.listNotes = async () => {
  const [rows] = await db.execute(
    'SELECT n.note_id, n.title, n.status, n.file_type, n.upload_date, c.subject, c.semester, c.unit, u.name AS uploader ' +
    'FROM notes n JOIN categories c ON c.category_id = n.category_id JOIN users u ON u.user_id = n.uploaded_by ' +
    'ORDER BY n.upload_date DESC, n.note_id DESC');
  return rows;
};

exports.setNoteStatus = async (admin, id, status) => {
  const [r] = await db.execute('UPDATE notes SET status = ? WHERE note_id = ?', [status, id]);
  if (!r.affectedRows) throw new HttpError(404, 'Note not found');
  await activity.log(admin.id, 'SET_NOTE_' + status.toUpperCase().replace(' ', '_'), 'note:' + id);
};

exports.removeNote = async (admin, id) => {
  const [rows] = await db.execute('SELECT file_path FROM notes WHERE note_id = ?', [id]);
  if (!rows.length) throw new HttpError(404, 'Note not found');
  await db.execute('DELETE FROM notes WHERE note_id = ?', [id]);
  fileService.remove(rows[0].file_path);
  await activity.log(admin.id, 'REMOVE_NOTE', 'note:' + id);
};

exports.listCategories = async () => {
  const [rows] = await db.execute('SELECT category_id, branch, semester, subject, unit FROM categories ORDER BY branch, semester, subject, unit');
  return rows;
};
exports.addCategory = async (admin, c) => {
  const [r] = await db.execute('INSERT INTO categories (branch, semester, subject, unit) VALUES (?, ?, ?, ?)', [c.branch, c.semester, c.subject, c.unit]);
  await activity.log(admin.id, 'ADD_CATEGORY', 'category:' + r.insertId);
  return r.insertId;
};
exports.updateCategory = async (admin, id, c) => {
  const [r] = await db.execute('UPDATE categories SET branch = ?, semester = ?, subject = ?, unit = ? WHERE category_id = ?', [c.branch, c.semester, c.subject, c.unit, id]);
  if (!r.affectedRows) throw new HttpError(404, 'Category not found');
  await activity.log(admin.id, 'UPDATE_CATEGORY', 'category:' + id);
};
exports.deleteCategory = async (admin, id) => {
  const [r] = await db.execute('DELETE FROM categories WHERE category_id = ?', [id]); // FK error -> 409 'still in use'
  if (!r.affectedRows) throw new HttpError(404, 'Category not found');
  await activity.log(admin.id, 'DELETE_CATEGORY', 'category:' + id);
};
