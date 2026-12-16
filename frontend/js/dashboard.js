$('#hello').textContent = API.user().name;
$('#q').addEventListener('submit', (e) => { e.preventDefault(); location.href = '/notes.html?keyword=' + encodeURIComponent($('#kw').value.trim()); });
API.get('/api/notes?size=6').then((r) => {
  $('#list').innerHTML = r.data.notes.length ? r.data.notes.map(noteCard).join('') : '<div class="empty">No notes yet. Be the first to upload one!</div>';
}).catch((e) => ($('#list').innerHTML = `<div class="empty">${esc(e.message)}</div>`));
