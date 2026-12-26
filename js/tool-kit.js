/* Small helpers shared by the help tools. */
window.FMTool = (function () {
  const $ = (id) => document.getElementById(id);
  const usd = (v) => (v < 0 ? '\u2212$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
  const about = (v) => { const a = Math.abs(v), s = a >= 1e6 ? 1e4 : a >= 1e5 ? 1e3 : a >= 1000 ? 100 : a >= 100 ? 10 : 1; return usd(Math.round(v / s) * s); };
  const text = (id, t) => { $(id).textContent = t; };
  // Money box: digits only, commas added while typing. Returns null while empty.
  const money = (id) => { const s = $(id).value.replace(/[^\d.]/g, ''); return s === '' ? null : parseFloat(s) || 0; };
  const wire = (root, draw) => {
    root.querySelectorAll('.money input[data-commas]').forEach((el) => el.addEventListener('input', () => { const d = el.value.replace(/\D/g, '').slice(0, 9); el.value = d ? Number(d).toLocaleString('en-US') : ''; draw(); }));
    root.querySelectorAll('.money input:not([data-commas]), .slide, select').forEach((el) => el.addEventListener('input', draw));
    root.querySelectorAll('.step').forEach((s) => { const o = s.querySelector('output'), [min, max] = [Number(s.dataset.min), Number(s.dataset.max)]; s.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { o.value = Math.max(min, Math.min(max, Number(o.value) + Number(b.dataset.by))); draw(); })); });
    root.querySelectorAll('.pair[data-name]').forEach((p) => p.querySelectorAll('.tog').forEach((b) => b.addEventListener('click', () => { p.querySelectorAll('.tog').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); })));
  };
  const picked = (name) => document.querySelector('.pair[data-name="' + name + '"] [aria-pressed=true]').dataset.v;
  const span = (n) => { const y = Math.floor(n / 12), m = n % 12, a = y + (y === 1 ? ' year' : ' years'), b = m + (m === 1 ? ' month' : ' months'); return !y ? b : !m ? a : a + ', ' + b; };
  return { $, usd, about, text, money, wire, picked, span };
})();
