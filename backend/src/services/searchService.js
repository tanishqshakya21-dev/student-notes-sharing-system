const db = require('../config/db');

const FILTERS = ['branch', 'semester', 'subject', 'unit']; // fixed list - never taken from user input

// Builds a parameterised query: user input only ever travels in the params array.
exports.searchNotes = async (q, page = 1, size = 10) => {
  const where = ["n.status = 'Published'"];
  const params = [];
  if (q.keyword) {
    const like = '%' + q.keyword + '%';
    where.push('(n.title LIKE ? OR n.description LIKE ? OR c.subject LIKE ?)');
    params.push(like, like, like);
  }
  for (const f of FILTERS) {
    if (q[f] !== undefined && q[f] !== '') { where.push('c.' + f + ' = ?'); params.push(q[f]); }
  }
  const from = 'FROM notes n JOIN categories c ON c.category_id = n.category_id JOIN users u ON u.user_id = n.uploaded_by WHERE ' + where.join(' AND ');
  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total ' + from, params);
  const [rows] = await db.query(
    'SELECT n.note_id, n.title, n.description, c.branch, c.subject, c.semester, c.unit, n.file_type, u.name AS uploader, n.upload_date ' +
    from + ' ORDER BY n.upload_date DESC, n.note_id DESC LIMIT ? OFFSET ?',
    [...params, size, (page - 1) * size]);
  return { notes: rows, page, size, total, pages: Math.max(1, Math.ceil(total / size)) };
};
