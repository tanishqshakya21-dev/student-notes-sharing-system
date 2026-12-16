const msg = $('#msg'); const id = new URLSearchParams(location.search).get('id');
(async () => {
  try {
    const n = (await API.get('/api/notes/' + encodeURIComponent(id))).data;
    const box = $('#box'); box.style.display = 'block';
    box.innerHTML = `<h1>${esc(n.title)}</h1><dl>
<dt>Description</dt><dd>${esc(n.description || '-')}</dd><dt>Branch</dt><dd>${esc(n.branch)}</dd>
<dt>Semester</dt><dd>${n.semester}</dd><dt>Subject</dt><dd>${esc(n.subject)}</dd><dt>Unit</dt><dd>${n.unit}</dd>
<dt>Uploaded by</dt><dd>${esc(n.uploader)}</dd><dt>Upload date</dt><dd>${fmtDate(n.upload_date)}</dd>
<dt>File</dt><dd>${esc(n.file_type || '')} &middot; ${fmtSize(n.file_size || 0)}</dd>
<dt>Status</dt><dd><span class="tag ${n.status === 'Under Review' ? 'Review' : n.status}">${esc(n.status)}</span></dd></dl>
<div class="actions"><button class="btn" id="dl" ${n.status !== 'Published' ? 'disabled' : ''}>Download</button></div>`;
    $('#dl').addEventListener('click', async () => {
      hideMsg(msg);
      try { await API.download(n.note_id, n.title); } catch (e) { showMsg(msg, e.message); }
    });
  } catch (e) { showMsg(msg, e.message); }
})();
