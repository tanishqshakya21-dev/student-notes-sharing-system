const authService = require('../services/authService');
const { ok, asyncHandler } = require('../utils/response');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, branch, semester } = req.body; // account_role in the body is ignored
  await authService.register({ name, email, password, branch, semester });
  return ok(res, 201, 'Registration successful');
});
exports.login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body.email, req.body.password);
  return ok(res, 200, 'Login successful', data);
});
exports.me = asyncHandler(async (req, res) => ok(res, 200, 'Profile loaded', await authService.getProfile(req.user.id)));
exports.updateMe = asyncHandler(async (req, res) => {
  const { name, branch, semester } = req.body;
  await authService.updateProfile(req.user.id, { name, branch, semester });
  return ok(res, 200, 'Profile updated');
});
exports.changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body.oldPassword, req.body.newPassword);
  return ok(res, 200, 'Password changed');
});
