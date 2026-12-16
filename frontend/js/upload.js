const msg = $('#msg'); const EXT = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'], MAX = 10 * 1024 * 1024;
const editId = new URLSearchParams(location.search).get('edit');
Cascade.init({ branch: $('#branch'), semester: $('#semester'), subject: $('#subject'), unit: $('#unit') }, false).then(async (c) => {
  if (!editId) return;
  $('#title').textContent = 'Edit note'; $('#btn').textContent = 'Save changes'; $('#fileWrap').style.display = 'none';
  try {
    const n = (await API.get('/api/notes/' + encodeURIComponent(editId))).data;
    $('#title_in').value = n.title; $('#description').value = n.description || '';
    $('#branch').value = n.branch; c.refresh(); $('#semester').value = n.semester; c.refresh(); $('#subject').value = n.subject; c.refresh(); $('#unit').value = n.unit;
  } catch (e) { showMsg(msg, e.message); }
}).catch((e) => showMsg(msg, e.message));

$('#f').addEventListener('submit', async (e) => {
  e.preventDefault(); hideMsg(msg);
  const v = { title: $('#title_in').value.trim(), description: $('#description').value.trim(), branch: $('#branch').value, semester: $('#semester').value, subject: $('#subject').value, unit: $('#unit').value };
  if (!v.title || !v.branch || !v.semester || !v.subject || !v.unit) return showMsg(msg, 'Please fill title, branch, semester, subject and unit');
  $('#btn').disabled = true;
  try {
    if (editId) {
      await API.put('/api/notes/' + encodeURIComponent(editId), { ...v, semester: Number(v.semester), unit: Number(v.unit) });
      showMsg(msg, 'Note updated', 'ok'); setTimeout(() => (location.href = '/my-uploads.html'), 900); return;
    }
    const file = $('#file').files[0];
    if (!file) throw new Error('Please select a file');
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!EXT.includes(ext)) throw new Error('Unsupported file type. Allowed: PDF, DOC, DOCX, PPT, PPTX');
    if (file.size > MAX) throw new Error('File is larger than 10 MB');
    const fd = new FormData(); Object.entries(v).forEach(([k, x]) => fd.append(k, x)); fd.append('file', file);
    await API.upload('/api/notes', fd);
    showMsg(msg, 'Note uploaded successfully', 'ok'); $('#f').reset(); setTimeout(() => (location.href = '/my-uploads.html'), 900);
  } catch (err) { showMsg(msg, err.message); }
  $('#btn').disabled = false;
});
