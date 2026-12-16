// Cascading Branch -> Semester -> Subject -> Unit dropdowns filled from GET /api/categories
const Cascade = {
  async init({ branch, semester, subject, unit }, withAll) {
    const cats = (await API.get('/api/categories')).data;
    const uniq = (arr) => [...new Set(arr)];
    const fill = (sel, values, label) => {
      const old = sel.value;
      sel.innerHTML = (withAll ? `<option value="">All</option>` : `<option value="">Select ${label}</option>`) +
        values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
      if (values.map(String).includes(old)) sel.value = old;
    };
    const refresh = () => {
      const b = branch.value, s = semester.value, sub = subject.value;
      const inB = cats.filter((c) => !b || c.branch === b);
      const inS = inB.filter((c) => !s || String(c.semester) === s);
      const inSub = inS.filter((c) => !sub || c.subject === sub);
      fill(semester, uniq(inB.map((c) => c.semester)).sort((x, y) => x - y), 'semester');
      fill(subject, uniq(inS.map((c) => c.subject)).sort(), 'subject');
      fill(unit, uniq(inSub.map((c) => c.unit)).sort((x, y) => x - y), 'unit');
    };
    fill(branch, uniq(cats.map((c) => c.branch)).sort(), 'branch');
    [branch, semester, subject].forEach((el) => el.addEventListener('change', refresh));
    refresh();
    return { refresh };
  },
};
