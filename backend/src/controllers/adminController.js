const admin = require('../services/adminService');
const { ok, asyncHandler } = require('../utils/response');

exports.stats = asyncHandler(async (req, res) => ok(res, 200, 'Statistics', await admin.stats()));
exports.users = asyncHandler(async (req, res) => ok(res, 200, 'Users', await admin.listUsers()));
exports.setUserStatus = asyncHandler(async (req, res) => {
  await admin.setUserStatus(req.user, Number(req.params.id), req.body.is_active);
  return ok(res, 200, 'User status updated');
});
exports.notes = asyncHandler(async (req, res) => ok(res, 200, 'Notes', await admin.listNotes()));
exports.setNoteStatus = asyncHandler(async (req, res) => {
  await admin.setNoteStatus(req.user, Number(req.params.id), req.body.status);
  return ok(res, 200, 'Note status updated');
});
exports.removeNote = asyncHandler(async (req, res) => {
  await admin.removeNote(req.user, Number(req.params.id));
  return ok(res, 200, 'Note removed');
});
exports.categories = asyncHandler(async (req, res) => ok(res, 200, 'Categories', await admin.listCategories()));
exports.addCategory = asyncHandler(async (req, res) => ok(res, 201, 'Category added', { category_id: await admin.addCategory(req.user, req.body) }));
exports.updateCategory = asyncHandler(async (req, res) => { await admin.updateCategory(req.user, Number(req.params.id), req.body); return ok(res, 200, 'Category updated'); });
exports.deleteCategory = asyncHandler(async (req, res) => { await admin.deleteCategory(req.user, Number(req.params.id)); return ok(res, 200, 'Category deleted'); });
