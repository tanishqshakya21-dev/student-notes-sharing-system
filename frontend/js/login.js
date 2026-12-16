const msg = $('#msg');
if (new URLSearchParams(location.search).has('expired')) showMsg(msg, 'Your session expired. Please log in again.');
else if (API.token() && API.user()) location.href = API.user().role === 'admin' ? '/admin.html' : '/dashboard.html';
$('#f').addEventListener('submit', async (e) => {
  e.preventDefault(); hideMsg(msg);
  const email = $('#email').value.trim(), password = $('#password').value;
  if (!email || !password) return showMsg(msg, 'Enter your email and password');
  $('#btn').disabled = true;
  try {
    const r = await API.post('/api/auth/login', { email, password });
    API.save(r.data);
    location.href = r.data.role === 'admin' ? '/admin.html' : '/dashboard.html';
  } catch (err) { showMsg(msg, err.message); $('#btn').disabled = false; }
});
