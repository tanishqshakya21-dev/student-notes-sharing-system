const db = require('../config/db');
// Important administrative actions are written to activity_log (never blocks the request).
exports.log = async (userId, action, entity) => {
  try { await db.execute('INSERT INTO activity_log (user_id, action, entity) VALUES (?, ?, ?)', [userId, action, entity]); }
  catch (e) { console.error('activity log failed:', e.message); }
};
