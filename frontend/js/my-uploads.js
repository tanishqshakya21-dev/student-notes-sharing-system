const msg = $('#msg');
async function load() {
  try {
    const rows = (await API.get('/api/notes/mine')).data;
    $('#box').innerHTML = rows.length ? `<table><thead><tr><th>Title</th><th>Subject</th><th>Sem</th><th>Unit</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>` +
      rows.map((n) => `<tr><td><a href="/note-details.html?id=${n.note_id}">${esc(n.title)}</a></td><td>${esc(n.subject)}</td><td>${n.semester}</td><td>${n.unit}</td>
<td><span class="tag ${n.status === 'Under Review' ? 'Review' : n.status}">${esc(n.status)}</span></td><td>${fmtDate(n.upload_date)}</td>
<td><a class="btn small sec" href="/upload.html?edit=${n.note_id}">Edit</a> <button class="btn small danger" data-del="${n.note_id}">Delete</button></td></tr>`).join('') + '</tbody></table>'
      : '<div class="empty">You have not uploaded any notes yet. <a href="/upload.html">Upload one</a></div>';
  } catch (e) { showMsg(msg, e.message); }
}
$('#box').addEventListener('click', async (e) => {
  const id = e.target.dataset.del; if (!id) return;
  if (!confirm('Delete this note and its file permanently?')) return; // confirmation before a destructive action
  try { await API.del('/api/notes/' + id); showMsg(msg, 'Note deleted', 'ok'); load(); } catch (err) { showMsg(msg, err.message); }
});
load();
