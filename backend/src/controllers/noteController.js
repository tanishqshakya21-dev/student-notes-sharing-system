const noteService = require('../services/noteService');
const searchService = require('../services/searchService');
const db = require('../config/db');
const { ok, asyncHandler } = require('../utils/response');

exports.create = asyncHandler(async (req, res) => {
  const id = await noteService.create(req.user, req.body, req.file);
  return ok(res, 201, 'Note uploaded', { note_id: id });
});
exports.list = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 10));
  const data = await searchService.searchNotes(req.query, page, size);
  return ok(res, 200, data.total ? 'Notes found' : 'No notes found', data);
});
exports.mine = asyncHandler(async (req, res) => ok(res, 200, 'Your notes', await noteService.mine(req.user.id)));
exports.getOne = asyncHandler(async (req, res) => ok(res, 200, 'Note details', await noteService.getOne(Number(req.params.id), req.user)));
exports.update = asyncHandler(async (req, res) => {
  await noteService.update(Number(req.params.id), req.user, req.body);
  return ok(res, 200, 'Note updated');
});
exports.remove = asyncHandler(async (req, res) => {
  await noteService.remove(Number(req.params.id), req.user);
  return ok(res, 200, 'Note deleted');
});
exports.download = asyncHandler(async (req, res) => {
  const { fullPath, title } = await noteService.getDownload(Number(req.params.id), req.user.id);
  const ext = require('path').extname(fullPath);
  return res.download(fullPath, title.replace(/[^\w\- ]+/g, '').trim() + ext);
});
exports.categories = asyncHandler(async (req, res) => {
  const [rows] = await db.execute('SELECT category_id, branch, semester, subject, unit FROM categories ORDER BY branch, semester, subject, unit');
  return ok(res, 200, 'Categories', rows);
});
