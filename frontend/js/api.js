// Common Fetch wrapper: adds Authorization header, parses the uniform response, redirects on 401.
const API = {
  token: () => localStorage.getItem('token'),
  user: () => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch (e) { return null; } },
  save(data) { localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify({ role: data.role, name: data.name })); },
  clear() { localStorage.removeItem('token'); localStorage.removeItem('user'); },
  async request(method, url, { json, form } = {}) {
    const headers = {};
    if (API.token()) headers.Authorization = 'Bearer ' + API.token();
    let body;
    if (json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
    if (form) body = form;
    let res;
    try { res = await fetch(url, { method, headers, body }); }
    catch (e) { throw new Error('Cannot reach the server. Is it running?'); }
    if (res.status === 401 && API.token()) { API.clear(); location.href = '/index.html?expired=1'; throw new Error('Session expired'); }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error((data && data.message) || 'Request failed');
    return data;
  },
  get: (u) => API.request('GET', u),
  post: (u, json) => API.request('POST', u, { json }),
  put: (u, json) => API.request('PUT', u, { json }),
  patch: (u, json) => API.request('PATCH', u, { json }),
  del: (u) => API.request('DELETE', u),
  upload: (u, form) => API.request('POST', u, { form }),
  async download(id, fallbackName) {
    const res = await fetch(`/api/notes/${id}/download`, { headers: { Authorization: 'Bearer ' + API.token() } });
    if (!res.ok) { const d = await res.json().catch(() => null); throw new Error((d && d.message) || 'Download failed'); }
    const cd = res.headers.get('content-disposition') || '';
    const m = /filename="?([^";]+)"?/.exec(cd);
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = m ? decodeURIComponent(m[1]) : fallbackName || 'note';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
  },
};
// Escape text before inserting into HTML (prevents XSS from user-supplied titles etc.)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel) => document.querySelector(sel);
function showMsg(el, text, type = 'err') { el.textContent = text; el.className = 'msg show ' + type; }
function hideMsg(el) { el.className = 'msg'; }
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const BRANCHES = ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering'];
