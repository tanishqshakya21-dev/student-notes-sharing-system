const msg = $('#msg'); let tab = 'users';
const statusTag = (s) => `<span class="tag ${s === 'Under Review' ? 'Review' : s}">${esc(s)}</span>`;
async function stats() {
  const s = (await API.get('/api/admin/stats')).data;
  $('#stats').innerHTML = [['users', 'Users'], ['notes', 'Notes'], ['downloads', 'Downloads'], ['categories', 'Categories']]
    .map(([k, l]) => `<div class="card stat"><div class="n">${s[k]}</div><div class="l">${l}</div></div>`).join('');
}
const views = {
  async users() {
    const rows = (await API.get('/api/admin/users')).data, me = API.user();
    return `<table><thead><tr><th>Name</th><th>Email</th><th>Branch</th><th>Sem</th><th>Role</th><th>Active</th><th></th></tr></thead><tbody>` +
      rows.map((u) => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.branch)}</td><td>${u.semester}</td><td>${esc(u.role)}</td><td>${u.is_active ? 'Yes' : 'No'}</td>
<td>${u.role === 'admin' ? '' : `<button class="btn small ${u.is_active ? 'warn' : ''}" data-user="${u.user_id}" data-active="${u.is_active ? 0 : 1}">${u.is_active ? 'Deactivate' : 'Reactivate'}</button>`}</td></tr>`).join('') + '</tbody></table>';
  },
  async notes() {
    const rows = (await API.get('/api/admin/notes')).data;
    return `<table><thead><tr><th>Title</th><th>Subject</th><th>Uploader</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead><tbody>` +
      rows.map((n) => `<tr><td><a href="/note-details.html?id=${n.note_id}">${esc(n.title)}</a></td><td>${esc(n.subject)} (S${n.semester} U${n.unit})</td><td>${esc(n.uploader)}</td><td>${statusTag(n.status)}</td><td>${fmtDate(n.upload_date)}</td>
<td><select data-status="${n.note_id}">${['Published', 'Under Review', 'Removed'].map((s) => `<option ${s === n.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
<button class="btn small danger" data-remove="${n.note_id}">Delete</button></td></tr>`).join('') + '</tbody></table>';
  },
  async categories() {
    const rows = (await API.get('/api/admin/categories')).data;
    return `<form id="catForm" class="inline"><div><label>Branch</label><input id="cb" required></div><div><label>Semester</label><input id="cs" type="number" min="1" max="8" required></div>
<div><label>Subject</label><input id="csub" required></div><div><label>Unit</label><input id="cu" type="number" min="1" max="10" required></div><button class="btn">Add category</button></form><br>
<table><thead><tr><th>Branch</th><th>Sem</th><th>Subject</th><th>Unit</th><th></th></tr></thead><tbody>` +
      rows.map((c) => `<tr><td>${esc(c.branch)}</td><td>${c.semester}</td><td>${esc(c.subject)}</td><td>${c.unit}</td><td><button class="btn small danger" data-cat="${c.category_id}">Delete</button></td></tr>`).join('') + '</tbody></table>';
  },
};
async function render() {
  hideMsg(msg);
  try { $('#tab').innerHTML = await views[tab](); await stats(); } catch (e) { showMsg(msg, e.message); }
}
document.querySelector('.tabs').addEventListener('click', (e) => {
  if (!e.target.dataset.tab) return; tab = e.target.dataset.tab;
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b === e.target)); render();
});
async function act(fn, ok) { try { await fn(); await render(); showMsg(msg, ok, 'ok'); } catch (e) { showMsg(msg, e.message); } }
$('#tab').addEventListener('click', (e) => {
  const d = e.target.dataset;
  if (d.user) act(() => API.patch(`/api/admin/users/${d.user}/status`, { is_active: d.active === '1' }), 'User status updated');
  if (d.remove && confirm('Remove this note and its stored file permanently?')) act(() => API.del('/api/admin/notes/' + d.remove), 'Note removed');
  if (d.cat && confirm('Delete this category?')) act(() => API.del('/api/admin/categories/' + d.cat), 'Category deleted');
});
$('#tab').addEventListener('change', (e) => {
  if (e.target.dataset.status) act(() => API.patch(`/api/admin/notes/${e.target.dataset.status}/status`, { status: e.target.value }), 'Note status updated');
});
$('#tab').addEventListener('submit', (e) => {
  if (e.target.id !== 'catForm') return; e.preventDefault();
  act(() => API.post('/api/admin/categories', { branch: $('#cb').value.trim(), semester: Number($('#cs').value), subject: $('#csub').value.trim(), unit: Number($('#cu').value) }), 'Category added');
});
render();
