const fs = require('fs');
const path = require('path');
const { UPLOAD_DIR } = require('../config/env');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only the base name stored in the DB is ever used -> prevents path traversal.
const fullPath = (stored) => path.join(UPLOAD_DIR, path.basename(String(stored)));
const exists = (stored) => fs.existsSync(fullPath(stored));
const remove = (stored) => { try { fs.unlinkSync(fullPath(stored)); } catch (e) { /* already gone */ } };

module.exports = { fullPath, exists, remove };
