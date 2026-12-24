/* DOM helpers for the lab's panels.

   Builds rows of settings from a schema: controls(root, schema, obj, onChange) -> refresh().
   Item: {k, label, type: 'range' | 'select' | 'check', min, max, step, options: [[value, label]],
   fmt(value, obj) for the shown value, when(obj) to show the row only sometimes, title for a tooltip}.
   Values are written into obj, then onChange(key, value) runs. */

export function controls(root, schema, obj, onChange) {
  const rows = schema.map(s => {
    const row = document.createElement('label'), name = document.createElement('span'), out = document.createElement('output');
    row.className = 'ctl ctl-' + s.type; name.textContent = s.label;
    if (s.title) row.title = s.title;
    let input;
    if (s.type === 'select') {
      input = document.createElement('select');
      for (const [v, l] of s.options) { const o = document.createElement('option'); o.value = v; o.textContent = l; input.append(o); }
      input.onchange = () => { const raw = input.value, v = typeof s.options[0][0] === 'number' ? +raw : raw; obj[s.k] = v; onChange(s.k, v); refresh(); };
    } else if (s.type === 'check') {
      input = document.createElement('input'); input.type = 'checkbox';
      input.onchange = () => { obj[s.k] = input.checked; onChange(s.k, input.checked); refresh(); };
    } else {
      input = document.createElement('input'); input.type = 'range';
      Object.assign(input, { min: s.min, max: s.max, step: s.step });
      input.oninput = () => { obj[s.k] = +input.value; out.textContent = show(s, obj); onChange(s.k, +input.value); };
      input.onchange = () => refresh();
    }
    row.append(name, input, out);
    root.append(row);
    return { s, row, input, out };
  });
  function refresh() {
    for (const { s, row, input, out } of rows) {
      row.hidden = s.when ? !s.when(obj) : false;
      if (s.type === 'check') input.checked = !!obj[s.k]; else input.value = obj[s.k];
      out.textContent = s.type === 'check' ? '' : show(s, obj);
    }
  }
  refresh();
  return refresh;
}

const show = (s, obj) => s.fmt ? s.fmt(obj[s.k], obj) : s.type === 'select' ? '' : String(obj[s.k]);

/* a term and its value into a <dl> */
export function kv(dl, k, v) { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; dl.append(a, b); }

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
