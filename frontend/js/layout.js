// Common layout: role-aware navigation bar + page guard. Usage: <body data-role="student|admin|any|public">
(function () {
  const role = document.body.dataset.role || 'any';
  const user = API.user();
  if (role !== 'public') {
    if (!API.token() || !user) { location.href = '/index.html'; return; }
    if (role === 'admin' && user.role !== 'admin') { location.href = '/dashboard.html'; return; }
    if (role === 'student' && user.role === 'admin') { location.href = '/admin.html'; return; }
  }
  if (role === 'public') return;
  const page = location.pathname.split('/').pop() || 'index.html';
  const links = user.role === 'admin'
    ? [['admin.html', 'Admin Panel'], ['notes.html', 'Notes'], ['profile.html', 'Profile']]
    : [['dashboard.html', 'Dashboard'], ['notes.html', 'Notes'], ['upload.html', 'Upload'], ['my-uploads.html', 'My Uploads'], ['profile.html', 'Profile']];
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.innerHTML = '<a class="brand" href="' + (user.role === 'admin' ? '/admin.html' : '/dashboard.html') + '">Student Notes Sharing</a>' +
    links.map(([h, t]) => `<a class="link${page === h || (page === 'note-details.html' && h === 'notes.html') ? ' active' : ''}" href="/${h}">${t}</a>`).join('') +
    `<span class="spacer"></span><span class="who">${esc(user.name)} (${esc(user.role)})</span><button class="btn small sec" id="logoutBtn">Logout</button>`;
  document.body.prepend(nav);
  document.getElementById('logoutBtn').addEventListener('click', () => { API.clear(); location.href = '/index.html'; });
})();
