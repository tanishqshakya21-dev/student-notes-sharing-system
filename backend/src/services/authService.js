const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const { HttpError } = require('../utils/response');

exports.register = async ({ name, email, password, branch, semester }) => {
  const [rows] = await db.execute('SELECT user_id FROM users WHERE email = ?', [email]);
  if (rows.length) throw new HttpError(409, 'Email already registered');
  const hash = await bcrypt.hash(password, 10);
  await db.execute(
    'INSERT INTO users (name, email, password_hash, branch, semester, account_role) VALUES (?, ?, ?, ?, ?, ?)',
    [name, email, hash, branch, semester, 'student']); // role fixed here - never taken from the request
};

exports.login = async (email, password) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  const same = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!user || !user.is_active || !same) throw new HttpError(401, 'Invalid email or password'); // same message always
  const token = jwt.sign({ id: user.user_id, role: user.account_role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  return { token, role: user.account_role, name: user.name };
};

exports.getProfile = async (id) => {
  const [rows] = await db.execute(
    'SELECT user_id, name, email, branch, semester, account_role AS role, created_at FROM users WHERE user_id = ?', [id]);
  if (!rows.length) throw new HttpError(404, 'User not found');
  return rows[0];
};

// Only name, branch and semester may be changed - email and role are ignored.
exports.updateProfile = async (id, { name, branch, semester }) => {
  await db.execute('UPDATE users SET name = ?, branch = ?, semester = ? WHERE user_id = ?', [name, branch, semester, id]);
};

exports.changePassword = async (id, oldPassword, newPassword) => {
  const [rows] = await db.execute('SELECT password_hash FROM users WHERE user_id = ?', [id]);
  if (!rows.length || !(await bcrypt.compare(oldPassword, rows[0].password_hash))) throw new HttpError(400, 'Old password is incorrect');
  await db.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [await bcrypt.hash(newPassword, 10), id]);
};
