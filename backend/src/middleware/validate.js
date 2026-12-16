const { validationResult } = require('express-validator');
const { fail } = require('../utils/response');
const fileHelper = require('../utils/fileHelper');

// Returns 400 with the first message; removes an already-stored upload so no orphan file remains.
module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  if (req.file) fileHelper.remove(req.file.filename);
  return fail(res, 400, errors.array()[0].msg, errors.array().map((e) => ({ field: e.path, message: e.msg })));
};
