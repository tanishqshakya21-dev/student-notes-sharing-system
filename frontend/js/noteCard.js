const noteCard = (n) => `<div class="card note-card"><h3>${esc(n.title)}</h3>
<div class="meta">${esc(n.uploader)} &middot; ${fmtDate(n.upload_date)}</div>
<div><span class="tag">${esc(n.subject)}</span><span class="tag">Sem ${n.semester}</span><span class="tag">Unit ${n.unit}</span><span class="tag">${esc(n.file_type || '')}</span></div>
<p>${esc((n.description || '').slice(0, 110))}${(n.description || '').length > 110 ? '...' : ''}</p>
<a class="btn small" href="/note-details.html?id=${n.note_id}">View details</a></div>`;
