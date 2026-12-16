const msg = $('#msg');
let page = 1, cascade;
const params = () => {
  const p = new URLSearchParams();
  [['keyword', '#keyword'], ['branch', '#branch'], ['semester', '#semester'], ['subject', '#subject'], ['unit', '#unit']].forEach(([k, s]) => { if ($(s).value.trim()) p.set(k, $(s).value.trim()); });
  p.set('page', page); p.set('size', 9);
  return p;
};
async function load() {
  hideMsg(msg);
  try {
    const r = await API.get('/api/notes?' + params());
    const d = r.data;
    $('#count').textContent = d.total ? `${d.total} note(s) found` : '';
    $('#list').innerHTML = d.notes.length ? d.notes.map(noteCard).join('') : '<div class="empty" style="grid-column:1/-1">No notes found</div>';
    $('#pager').innerHTML = d.pages > 1 ? `<button class="btn small sec" id="prev" ${page <= 1 ? 'disabled' : ''}>&larr; Prev</button><span>Page ${d.page} of ${d.pages}</span><button class="btn small sec" id="next" ${page >= d.pages ? 'disabled' : ''}>Next &rarr;</button>` : '';
    if ($('#prev')) $('#prev').onclick = () => { page--; load(); };
    if ($('#next')) $('#next').onclick = () => { page++; load(); };
  } catch (e) { showMsg(msg, e.message); }
}
$('#f').addEventListener('submit', (e) => { e.preventDefault(); page = 1; load(); });
$('#reset').addEventListener('click', () => { $('#keyword').value = ''; ['branch', 'semester', 'subject', 'unit'].forEach((i) => ($('#' + i).value = '')); cascade.refresh(); page = 1; load(); });
Cascade.init({ branch: $('#branch'), semester: $('#semester'), subject: $('#subject'), unit: $('#unit') }, true).then((c) => {
  cascade = c;
  const kw = new URLSearchParams(location.search).get('keyword'); if (kw) $('#keyword').value = kw;
  load();
}).catch((e) => showMsg(msg, e.message));
