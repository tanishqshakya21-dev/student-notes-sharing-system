const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { UPLOAD_DIR, MAX_FILE_BYTES, ALLOWED_EXT } = require('../config/env');
const { HttpError } = require('../utils/response');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + '-' + crypto.randomBytes(8).toString('hex') + ext); // safe generated name
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) return cb(new HttpError(400, 'Unsupported file type. Allowed: PDF, DOC, DOCX, PPT, PPTX'));
    cb(null, true);
  },
});

module.exports = upload.single('file');
