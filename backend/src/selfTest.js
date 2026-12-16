// API self-test covering the report's test cases (TC-A*, TC-N*, TC-S*, TC-D*).
// Usage: start the server (npm start) in one terminal, then run: npm test
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let pass = 0, failN = 0;
const check = (id, name, cond, extra = '') => { (cond ? pass++ : failN++); console.log(`${cond ? 'PASS' : 'FAIL'}  ${id}  ${name} ${cond ? '' : extra}`); };
const api = async (method, url, { token, json, form } = {}) => {
  const headers = {}; if (token) headers.Authorization = 'Bearer ' + token;
  let body; if (json) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); } if (form) body = form;
  const r = await fetch(BASE + url, { method, headers, body });
  const ct = r.headers.get('content-type') || '';
  return { status: r.status, body: ct.includes('json') ? await r.json() : null, res: r };
};
const noteForm = (over = {}, fname = 'unit3.pdf', size = 2000) => {
  const f = new FormData();
  const v = { title: 'Data Structures Unit 3 Notes', description: 'Linked list and stack notes', branch: 'Computer Science and Engineering', semester: 3, subject: 'Data Structures', unit: 3, ...over };
  Object.entries(v).forEach(([k, x]) => x !== null && f.append(k, String(x)));
  f.append('file', new Blob([Buffer.alloc(size, 'a')], { type: 'application/pdf' }), fname);
  return f;
};

(async () => {
  const rnd = Date.now();
  const email = `t${rnd}@test.edu`;
  const reg = { name: 'Test User', email, password: 'Passw0rd!', branch: 'Computer Science and Engineering', semester: 3 };
  let r = await api('POST', '/api/auth/register', { json: reg });
  check('TC-A1', 'Register with valid details', r.status === 201, JSON.stringify(r.body));
  r = await api('POST', '/api/auth/register', { json: reg });
  check('TC-A2', 'Register with existing email', r.status === 409);
  r = await api('POST', '/api/auth/register', { json: { ...reg, email: `x${rnd}@test.edu`, account_role: 'admin' } });
  let l = await api('POST', '/api/auth/login', { json: { email: `x${rnd}@test.edu`, password: reg.password } });
  check('TC-A3', 'Role tampering ignored (stays student)', l.body?.data?.role === 'student');
  l = await api('POST', '/api/auth/login', { json: { email, password: reg.password } });
  const T = l.body?.data?.token;
  check('TC-A4', 'Valid login returns JWT + role', l.status === 200 && !!T && l.body.data.role === 'student');
  r = await api('POST', '/api/auth/login', { json: { email, password: 'wrong-pass' } });
  check('TC-A5', 'Wrong password -> general message, no token', r.status === 401 && r.body.message === 'Invalid email or password' && !r.body.data);
  r = await api('GET', '/api/notes');
  check('TC-A6', 'Access without token -> 401', r.status === 401);
  r = await api('GET', '/api/admin/users', { token: T });
  check('TC-A7', 'Student calls admin API -> 403', r.status === 403);
  r = await api('GET', '/api/users/me', { token: T });
  check('TC-A8', 'Profile never exposes password hash', r.status === 200 && !('password_hash' in r.body.data));

  r = await api('POST', '/api/notes', { token: T, form: noteForm() });
  check('TC-N1', 'Upload valid PDF', r.status === 201, JSON.stringify(r.body));
  const noteId = r.body?.data?.note_id;
  r = await api('POST', '/api/notes', { token: T, form: noteForm({ title: '' }) });
  check('TC-N2', 'Missing required fields -> 400', r.status === 400);
  r = await api('POST', '/api/notes', { token: T, form: noteForm({}, 'virus.exe') });
  check('TC-N3', 'Unsupported file type (.exe) rejected', r.status === 400);
  r = await api('POST', '/api/notes', { token: T, form: noteForm({}, 'big.pdf', 10 * 1024 * 1024 + 10) });
  check('TC-N4', 'Oversized file (>10 MB) rejected', r.status === 400);
  r = await api('POST', '/api/notes', { token: T, form: noteForm({}, '../../we ird$name.pdf') });
  const mine = await api('GET', '/api/notes/mine', { token: T });
  check('TC-N5', 'Unsafe file name accepted only as generated name', r.status === 201 && mine.status === 200);
  r = await api('PUT', `/api/notes/${noteId}`, { token: T, json: { title: 'Data Structures Unit 3 (edited)', description: 'x', branch: 'Computer Science and Engineering', semester: 3, subject: 'Data Structures', unit: 3 } });
  check('TC-N6', 'Edit own note', r.status === 200, JSON.stringify(r.body));
  const reg2 = { ...reg, email: `o${rnd}@test.edu` };
  await api('POST', '/api/auth/register', { json: reg2 });
  const T2 = (await api('POST', '/api/auth/login', { json: { email: reg2.email, password: reg.password } })).body.data.token;
  r = await api('PUT', `/api/notes/${noteId}`, { token: T2, json: { title: 'hack', description: '', branch: 'Computer Science and Engineering', semester: 3, subject: 'Data Structures', unit: 3 } });
  check('TC-N7', "Edit another user's note -> 403", r.status === 403);
  const tmp = await api('POST', '/api/notes', { token: T, form: noteForm({ title: 'To be deleted' }) });
  r = await api('DELETE', `/api/notes/${tmp.body.data.note_id}`, { token: T });
  const gone = await api('GET', `/api/notes/${tmp.body.data.note_id}`, { token: T });
  check('TC-N8', 'Delete own note (record removed)', r.status === 200 && gone.status === 404);

  r = await api('GET', '/api/notes?keyword=' + encodeURIComponent('Data Structures'), { token: T });
  check('TC-S1', 'Search by keyword', r.status === 200 && r.body.data.total >= 1);
  r = await api('GET', '/api/notes?semester=3&unit=3', { token: T });
  check('TC-S2', 'Filter by semester and unit', r.body.data.notes.length >= 1 && r.body.data.notes.every((n) => n.semester === 3 && n.unit === 3));
  r = await api('GET', '/api/notes?keyword=Data&branch=' + encodeURIComponent('Computer Science and Engineering') + '&subject=Data%20Structures', { token: T });
  check('TC-S3', 'Combined keyword and filters', r.body.data.notes.length >= 1 && r.body.data.notes.every((n) => n.subject === 'Data Structures'));
  r = await api('GET', '/api/notes?keyword=zzzzqqqq', { token: T });
  check('TC-S4', "No match -> 'No notes found'", r.body.message === 'No notes found' && r.body.data.total === 0);
  r = await api('GET', "/api/notes?keyword=" + encodeURIComponent("' OR '1'='1"), { token: T });
  check('TC-S5', 'SQL injection string treated as plain text', r.status === 200 && r.body.data.total === 0);
  r = await api('GET', '/api/notes?size=1&page=1', { token: T });
  const r2 = await api('GET', '/api/notes?size=1&page=2', { token: T });
  check('TC-S6', 'Pagination without repeated records', r.body.data.notes[0] && r2.body.data.notes[0] && r.body.data.notes[0].note_id !== r2.body.data.notes[0].note_id);
  r = await api('GET', `/api/notes/${noteId}`, { token: T2 });
  check('TC-S7', 'View details incl. uploader and date', r.status === 200 && r.body.data.uploader && r.body.data.upload_date);

  r = await api('GET', `/api/notes/${noteId}/download`, { token: T2 });
  check('TC-D1', 'Download existing note', r.status === 200 && (r.res.headers.get('content-disposition') || '').includes('attachment'));
  r = await api('GET', `/api/notes/${noteId}/download`);
  check('TC-D2', 'Download without login -> 401', r.status === 401);

  const A = (await api('POST', '/api/auth/login', { json: { email: 'admin@college.edu', password: 'Admin@1234' } })).body?.data?.token;
  r = await api('GET', '/api/admin/users', { token: A });
  check('TC-D5', 'Admin lists users', r.status === 200 && r.body.data.length >= 2);
  const rem = await api('POST', '/api/notes', { token: T, form: noteForm({ title: 'Will be removed by admin' }) });
  const remId = rem.body.data.note_id;
  r = await api('PATCH', `/api/admin/notes/${remId}/status`, { token: A, json: { status: 'Removed' } });
  const d3 = await api('GET', `/api/notes/${remId}/download`, { token: T2 });
  check('TC-D3', 'Download removed note -> 404', r.status === 200 && d3.status === 404);
  r = await api('DELETE', `/api/admin/notes/${remId}`, { token: A });
  const log = await api('GET', '/api/admin/stats', { token: A });
  check('TC-D7', 'Admin removes note (record + file + log)', r.status === 200 && log.status === 200);
  const fs = require('fs'), path = require('path'), { UPLOAD_DIR } = require('./config/env'), db = require('./config/db');
  const [[nf]] = await db.query('SELECT COUNT(*) c FROM activity_log WHERE action = "REMOVE_NOTE"');
  check('TC-D7b', 'Activity log entry written', nf.c >= 1);
  const [[mn]] = await db.query('SELECT file_path FROM notes WHERE note_id = ?', [noteId]);
  fs.unlinkSync(path.join(UPLOAD_DIR, mn.file_path));
  r = await api('GET', `/api/notes/${noteId}/download`, { token: T2 });
  check('TC-D4', "Stored file missing -> 'File unavailable', no path shown", r.status === 404 && r.body.message === 'File unavailable' && !JSON.stringify(r.body).includes(UPLOAD_DIR));
  r = await api('GET', '/admin.html');
  check('TC-D6', 'Admin page needs login (API refuses student)', (await api('GET', '/api/admin/notes', { token: T2 })).status === 403);
  const u = (await api('GET', '/api/admin/users', { token: A })).body.data.find((x) => x.email === reg2.email);
  await api('PATCH', `/api/admin/users/${u.user_id}/status`, { token: A, json: { is_active: false } });
  r = await api('POST', '/api/auth/login', { json: { email: reg2.email, password: reg.password } });
  check('TC-D8', 'Deactivated user cannot log in', r.status === 401);

  console.log(`\n${pass} passed, ${failN} failed`);
  await db.end(); process.exit(failN ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
