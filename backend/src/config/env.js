const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const root = path.join(__dirname, '../..');
module.exports = {
  PORT: process.env.PORT || 3000,
  DB: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'notes_sharing',
  },
  JWT_SECRET: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '2h',
  UPLOAD_DIR: path.resolve(root, process.env.UPLOAD_DIR || '../uploads'),
  MAX_FILE_BYTES: Number(process.env.MAX_FILE_MB || 10) * 1024 * 1024,
  FRONTEND_DIR: path.resolve(root, '../frontend'),
  ALLOWED_EXT: ['.pdf', '.doc', '.docx', '.ppt', '.pptx'],
};
