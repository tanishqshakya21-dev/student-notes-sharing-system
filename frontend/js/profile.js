const msg = $('#msg'), pmsg = $('#pmsg');
$('#semester').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}">${n}</option>`).join('');
API.get('/api/users/me').then((r) => {
  const u = r.data;
  $('#branch').innerHTML = [...new Set([...BRANCHES, u.branch])].map((b) => `<option>${esc(b)}</option>`).join('');
  $('#email').value = u.email; $('#name').value = u.name; $('#branch').value = u.branch; $('#semester').value = u.semester;
}).catch((e) => showMsg(msg, e.message));
$('#f').addEventListener('submit', async (e) => {
  e.preventDefault(); hideMsg(msg);
  try {
    await API.put('/api/users/me', { name: $('#name').value.trim(), branch: $('#branch').value, semester: Number($('#semester').value) });
    const u = API.user(); u.name = $('#name').value.trim(); localStorage.setItem('user', JSON.stringify(u));
    showMsg(msg, 'Profile updated', 'ok');
  } catch (err) { showMsg(msg, err.message); }
});
$('#pf').addEventListener('submit', async (e) => {
  e.preventDefault(); hideMsg(pmsg);
  try {
    await API.put('/api/users/me/password', { oldPassword: $('#oldPassword').value, newPassword: $('#newPassword').value });
    showMsg(pmsg, 'Password changed', 'ok'); $('#pf').reset();
  } catch (err) { showMsg(pmsg, err.message); }
});
