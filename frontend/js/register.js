const msg = $('#msg');
$('#branch').innerHTML = BRANCHES.map((b) => `<option>${esc(b)}</option>`).join('');
$('#semester').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}">${n}</option>`).join('');
$('#f').addEventListener('submit', async (e) => {
  e.preventDefault(); hideMsg(msg);
  const body = { name: $('#name').value.trim(), email: $('#email').value.trim(), password: $('#password').value, branch: $('#branch').value, semester: Number($('#semester').value) };
  if (!body.name || !body.email || !body.password) return showMsg(msg, 'Please fill all fields');
  if (body.password.length < 8) return showMsg(msg, 'Password must be at least 8 characters');
  $('#btn').disabled = true;
  try {
    await API.post('/api/auth/register', body);
    showMsg(msg, 'Registration successful. Redirecting to login...', 'ok');
    setTimeout(() => (location.href = '/index.html'), 1200);
  } catch (err) { showMsg(msg, err.message); $('#btn').disabled = false; }
});
