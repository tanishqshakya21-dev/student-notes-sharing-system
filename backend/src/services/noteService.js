const path = require('path');
const db = require('../config/db');
const fileService = require('./fileService');
const { HttpError } = require('../utils/response');

const findCategory = async ({ branch, semester, subject, unit }) => {
  const [rows] = await db.execute(
    'SELECT category_id FROM categories WHERE branch = ? AND semester = ? AND subject = ? AND unit = ?',
    [branch, semester, subject, unit]);
  if (!rows.length) throw new HttpError(400, 'Selected branch / semester / subject / unit does not exist');
  return rows[0].category_id;
};

exports.create = async (user, body, file) => {
  const categoryId = await findCategory(body);
  try {
    const [r] = await db.execute(
      'INSERT INTO notes (title, description, category_id, file_path, file_type, file_size, uploaded_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [body.title, body.description || '', categoryId, file.filename, path.extname(file.filename).slice(1).toUpperCase(), file.size, user.id, 'Published']);
    return r.insertId;
  } catch (e) {
    fileService.remove(file.filename); // no orphan file if the insert fails
    throw e;
  }
};

const detailSql =
  'SELECT n.note_id, n.title, n.description, n.status, n.file_type, n.file_size, n.upload_date, n.uploaded_by, ' +
  'c.branch, c.semester, c.subject, c.unit, u.name AS uploader FROM notes n ' +
  'JOIN categories c ON c.category_id = n.category_id JOIN users u ON u.user_id = n.uploaded_by ';

exports.getOne = async (id, user) => {
  const [rows] = await db.execute(detailSql + 'WHERE n.note_id = ?', [id]);
  const n = rows[0];
  // Students can only see Published notes (or their own); admins see everything.
  if (!n || (n.status !== 'Published' && user.role !== 'admin' && n.uploaded_by !== user.id)) throw new HttpError(404, 'Note not found');
  return n;
};

exports.mine = async (userId) => {
  const [rows] = await db.execute(detailSql + 'WHERE n.uploaded_by = ? ORDER BY n.upload_date DESC, n.note_id DESC', [userId]);
  return rows;
};

const loadOwned = async (id, user) => {
  const [rows] = await db.execute('SELECT note_id, uploaded_by, file_path FROM notes WHERE note_id = ?', [id]);
  if (!rows.length) throw new HttpError(404, 'Note not found');
  if (rows[0].uploaded_by !== user.id && user.role !== 'admin') throw new HttpError(403, 'Access denied'); // ownership check
  return rows[0];
};

exports.update = async (id, user, body) => {
  await loadOwned(id, user);
  const categoryId = await findCategory(body);
  await db.execute('UPDATE notes SET title = ?, description = ?, category_id = ? WHERE note_id = ?',
    [body.title, body.description || '', categoryId, id]);
};

exports.remove = async (id, user) => {
  const note = await loadOwned(id, user);
  await db.execute('DELETE FROM notes WHERE note_id = ?', [id]);
  fileService.remove(note.file_path); // record and file removed together
};

exports.getDownload = async (id, userId) => {
  const [rows] = await db.execute("SELECT title, file_path FROM notes WHERE note_id = ? AND status = 'Published'", [id]);
  if (!rows.length) throw new HttpError(404, 'Note not found');
  if (!fileService.exists(rows[0].file_path)) throw new HttpError(404, 'File unavailable');
  await db.execute('INSERT INTO downloads (note_id, user_id) VALUES (?, ?)', [id, userId]);
  return { fullPath: fileService.pathOf(rows[0].file_path), title: rows[0].title };
};
