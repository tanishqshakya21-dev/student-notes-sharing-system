const multer = require('multer');
const { fail } = require('../utils/response');
const fileHelper = require('../utils/fileHelper');

// Central error handler: converts every error to the uniform format, never leaks internals.
module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (req.file) fileHelper.remove(req.file.filename);
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') return fail(res, 400, 'File too large (maximum 10 MB)');
    return fail(res, 400, 'Invalid file upload');
  }
  if (err && err.type === 'entity.parse.failed') return fail(res, 400, 'Invalid JSON body');
  if (err && err.status && err.status < 500) return fail(res, err.status, err.message);
  if (err && err.code === 'ER_ROW_IS_REFERENCED_2') return fail(res, 409, 'This item is still in use');
  if (err && err.code === 'ER_DUP_ENTRY') return fail(res, 409, 'Duplicate entry');
  console.error(err);
  return fail(res, 500, 'Something went wrong on the server');
};
