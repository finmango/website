/* Barometer page: score cards, 3D map, state detail, trend and rankings.
   Reads data/dashboard-data.js. Downloads, sharing, embeds and provenance live in scripts/dashboard-app.js. */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof DASHBOARD_DATA === 'undefined') return;
  const $ = (id) => document.getElementById(id), S = window.FMScores, api = window.FMBarometer;
  const D = DASHBOARD_DATA, US = D.national, states = Object.values(D.states).map((s) => Object.assign({ n: S.stateName(s) }, s)).sort((a, b) => a.n.localeCompare(b.n));
  const HEAT = [[55, '#5E9A6E'], [89.99, '#9CC9A4'], [90, '#FCEBD2'], [119.99, '#F9CC90'], [120, '#F5AF62'], [149.99, '#DF8233'], [150, '#C2602A'], [200, '#8A3A18']].map(FMMap.rgb);
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const real = (v) => typeof v === 'number' && isFinite(v), show = (v) => (real(v) ? (v % 1 ? v.toFixed(1) : String(v)) : '--');
  const val = (st, k) => (st[k] || {}).value, nth = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const level = (el, v) => { el.textContent = real(v) ? S.band(v) : 'No reading'; el.className = 'lvl ' + (real(v) ? S.band(v).toLowerCase() : ''); };

  const NEWS = {
    financial_anxiety: (c) => (real(c) ? 'The unemployment rate is ' + S.pct(c) + ' in a year.' : 'Starts with the unemployment rate.'),
    food_insecurity: () => 'Starts with poverty, which is counted once a year.',
    housing_stress: (c) => (real(c) ? 'House prices are ' + S.pct(c) + ' in three years.' : 'Starts with rent as a share of income.'),
    affordability: () => 'Combines housing (60%) and food (40%).'
  };
  const WHY = {
    financial_anxiety: (m) => (real(m.unemployment_rate) ? m.unemployment_rate.toFixed(1) + '% of workers here are looking for a job and don’t have one.' : ''),
    food_insecurity: (m) => (real(m.poverty_rate) ? m.poverty_rate.toFixed(1) + '% of people here live in poverty.' : ''),
    housing_stress: (m) => (real(m.rent_burden_pct) ? 'The renter in the middle here pays ' + m.rent_burden_pct.toFixed(1) + '% of their income in rent.' : '') + (real(m.housing_price_change) ? ' House prices are ' + S.pct(m.housing_price_change) + ' in three years.' : ''),
    affordability: () => 'This one combines two of the others: 60% Housing Stress and 40% Food Insecurity.'
  };

  const q = new URLSearchParams(location.search), byWord = { anxiety: 0, food: 1, housing: 2, afford: 3, affordability: 3 };
  const asked = (q.get('score') || '').toLowerCase();
  let key = (S.LIST[byWord[asked]] || S.LIST.find((s) => s.key === asked) || S.LIST[0]).key;
  const fromUrl = api && api.normalizeStateCode(q.get('state'));
  let sel = fromUrl ? fromUrl.slice(3) : 'OH', all = false, years = 10, at = null;
  const info = () => S.LIST.find((s) => s.key === key), me = () => states.find((s) => s.abbr === sel);
  const rankOf = (st) => 1 + states.filter((o) => val(o, key) > val(st, key)).length;

  // Cards
  const cards = [...document.querySelectorAll('#scores .card')];
  cards.forEach((c) => {
    const k = c.dataset.key, v = (US[k] || {}).value;
    c.querySelector('.v').textContent = real(v) ? v.toFixed(1) : '--';
    level(c.querySelector('.lvl'), v);
    c.querySelector('.w').textContent = NEWS[k]((US[k] || {}).change);
    c.addEventListener('click', () => { key = k; at = null; draw(); });
  });

  states.forEach((s) => $('where').add(new Option(s.n, s.abbr)));
  const choose = (a) => { sel = a; draw(true); };
  $('where').addEventListener('change', (e) => choose(e.target.value));
  const map = FMMap.mount($('state-map'), { onPick: choose });

  function draw(picked) {
    const it = info(), st = me(), v = val(st, key);
    cards.forEach((c) => c.setAttribute('aria-pressed', c.dataset.key === key));
    const heights = {}, colors = {}, tags = {};
    states.forEach((s) => {
      const x = val(s, key); heights[s.abbr] = real(x) ? (x - 45) * 0.92 : 0; colors[s.abbr] = real(x) ? FMMap.mix(HEAT, x) : [217, 217, 217];
      tags[s.abbr] = [s.n, real(x) ? show(x) + ' ' + S.band(x).toLowerCase() : 'No reading'];
    });
    map.update({ heights, colors, tags, sel, pitch: 0.86, zoom: 1.07, label: 'Map of the United States in 3D, showing ' + it.name + '. Taller, darker states score higher. ' + st.n + ': ' + tags[sel][1] + '.' });

    // The chosen state
    const place = rankOf(st), tied = states.filter((o) => val(o, key) === v).length > 1, avg = (US[key] || {}).value;
    $('where').value = sel; $('st-name').textContent = it.name; $('st-value').textContent = show(v); level($('st-level'), v);
    $('st-place').textContent = !real(v) ? '' : (tied ? 'Tied for ' : '') + (place === 1 ? (tied ? 'highest' : 'The highest') : nth(place) + ' highest') + ' of ' + states.length + '.' + (real(avg) ? ' The U.S. average is ' + avg.toFixed(1) + '.' : '');
    $('st-why').textContent = WHY[key](st.metrics || {});
    $('st-rest').innerHTML = '';
    S.LIST.filter((s) => s.key !== key).forEach((s) => {
      const b = document.createElement('button'), a = document.createElement('span'), n = document.createElement('b'); b.type = 'button';
      a.textContent = s.name; level(n, val(st, s.key)); n.textContent = show(val(st, s.key)); b.append(a, n);
      b.addEventListener('click', () => { key = s.key; at = null; draw(); }); $('st-rest').append(b);
    });
    if (api) api.show(sel, key, picked === true || !!fromUrl);
    drawTrend(); drawRanks();
  }

  // Trend. Months stuck at the floor are missing search data, not calm, so a history like that is not drawn.
  const usable = (p) => { if (!p || p.length < 12) return false; const v = p.map((x) => Number(x.value)), low = Math.min(...v); return v.filter((x) => x === low).length / v.length < 0.2 && new Set(v).size >= 5; };
  const chart = $('trend-chart');
  let pts = [];
  function drawTrend() {
    const it = info(), hist = ((D.timeseries || {}).national || {})[key], ok = usable(hist), meta = D.meta || {};
    $('trend-title').textContent = it.name + ' over time.';
    chart.parentNode.hidden = !ok; $('trend-empty').hidden = ok; $('spans').hidden = !ok; if (!ok) return;
    const run = meta.trends_run, down = run && run.attempted !== false && run.state_readings === 0, term = (meta.trends_terms || {})[key] || it.term;
    $('chart-caption').textContent = 'Only the last point is a real score. The line before it follows Google searches for “' + term + ',” scaled to match.' + (down ? ' Google didn’t send new search data for this reading, so the line keeps its last published shape.' : '');
    pts = hist.slice(-years * 12);
    const n = pts.length, vals = pts.map((p) => Number(p.value)), high = Math.max(...vals), top = Math.ceil((high + 12) / 50) * 50, peak = vals.indexOf(high);
    const X = (i) => i / (n - 1) * 100, Y = (y) => 100 - y / top * 100, line = vals.map((y, i) => X(i).toFixed(2) + ' ' + Y(y).toFixed(2)).join('L');
    const when = (i) => { const [y, m] = pts[i].date.split('-').map(Number); return MONTHS[m - 1] + ' ' + y; }, side = (x) => 'translateX(' + (x < 14 ? '0' : x > 86 ? '-100%' : '-50%') + ')';
    const step = top > 200 ? 100 : 50; let grid = '';
    for (let g = 0; g <= top; g += step) grid += '<div class="g" style="top:' + Y(g).toFixed(2) + '%"><span>' + g + '</span></div>';
    const ticks = pts.map((p, i) => { const [y, m] = p.date.split('-').map(Number); return years === 1 ? (i % 3 === 0 && [i, MONTHS[m - 1].slice(0, 3)]) : (m === 1 && (years === 5 || y % 2 === 1) && [i, y]); }).filter(Boolean).filter((t) => X(t[0]) < 97);
    const spot = at === null ? null : Math.max(0, Math.min(n - 1, at)), last = vals[n - 1];
    chart.innerHTML = grid + '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100L' + line + 'L100 100Z" fill="#FEF3E4"/><path d="M' + line + '" fill="none" stroke="#1E1B16" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>'
      + '<i class="end" style="top:' + Y(last) + '%"></i><b class="endv" style="top:' + Y(last) + '%">' + last + '</b>'
      + (spot === null && peak !== n - 1 ? '<span class="peak" style="left:' + X(peak) + '%;top:' + Y(high) + '%;transform:' + side(X(peak)) + '">' + high + ' in ' + when(peak) + '</span>' : '')
      + (spot !== null ? '<i class="bar" style="left:' + X(spot) + '%"></i><i class="dot" style="left:' + X(spot) + '%;top:' + Y(vals[spot]) + '%"></i><span class="tip" style="left:' + X(spot) + '%;transform:' + side(X(spot)) + '"><b>' + vals[spot] + '</b>' + when(spot) + '</span>' : '')
      + ticks.map((t) => '<span class="t" style="left:' + X(t[0]).toFixed(2) + '%">' + t[1] + '</span>').join('');
    chart.setAttribute('aria-label', it.name + ' for the whole country, last ' + (years === 1 ? 'year' : years + ' years') + '. ' + (spot === null ? 'It peaked at ' + high + ' in ' + when(peak) + ' and is ' + last + ' now. Use the arrow keys to read each month.' : when(spot) + ': ' + vals[spot] + '.'));
  }
  const over = (e) => { const b = chart.getBoundingClientRect(); at = Math.max(0, Math.min(pts.length - 1, Math.round((e.clientX - b.left) / b.width * (pts.length - 1)))); drawTrend(); };
  const out = () => { if (at !== null) { at = null; drawTrend(); } };
  chart.addEventListener('pointermove', over); chart.addEventListener('pointerdown', over); chart.addEventListener('pointerleave', out); chart.addEventListener('blur', out);
  chart.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); at = Math.max(0, Math.min(pts.length - 1, (at === null ? pts.length - 1 : at) + d)); drawTrend(); });
  const spans = [...$('spans').children];
  spans.forEach((b) => b.addEventListener('click', () => { years = Number(b.dataset.years); at = null; spans.forEach((o) => o.setAttribute('aria-pressed', o === b)); drawTrend(); }));

  // Rankings
  function drawRanks() {
    const list = states.slice().sort((a, b) => (val(b, key) || 0) - (val(a, key) || 0) || a.n.localeCompare(b.n)).slice(0, all ? 99 : 10);
    $('rank-by').textContent = info().name; $('rank-more').textContent = all ? 'Show the top 10' : 'Show all 50 states and D.C.';
    $('rank-table').innerHTML = '<div role="row" class="rank head"><span class="k" role="columnheader"><span class="vh">Rank</span></span><span class="k" role="columnheader">State</span>'
      + S.LIST.map((s) => '<span role="columnheader"' + (s.key === key ? ' aria-sort="descending"' : '') + '><button type="button" data-sort="' + s.key + '" aria-pressed="' + (s.key === key) + '">' + s.short + '</button></span>').join('') + '</div>'
      + list.map((st) => '<div role="row" class="rank' + (st.abbr === sel ? ' me' : '') + '"><span role="cell" class="i">' + (real(val(st, key)) ? rankOf(st) : '') + '</span><span role="cell"><button type="button" class="st" data-state="' + st.abbr + '" aria-pressed="' + (st.abbr === sel) + '">' + st.n + '</button></span>'
        + S.LIST.map((s) => { const v = val(st, s.key); return '<span role="cell" class="c" data-on="' + (s.key === key) + '"><b>' + show(v) + '</b><i style="width:' + (real(v) ? Math.min(100, v / 2).toFixed(1) : 0) + '%;background:' + (real(v) ? FMMap.css(FMMap.mix(HEAT, v)) : 'none') + '"></i></span>'; }).join('') + '</div>').join('');
  }
  $('rank-table').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const find = b.dataset.sort ? '[data-sort="' + b.dataset.sort + '"]' : '[data-state="' + b.dataset.state + '"]';
    if (b.dataset.sort) { key = b.dataset.sort; at = null; draw(); } else choose(b.dataset.state);
    const again = $('rank-table').querySelector(find); if (again) again.focus({ preventScroll: true });
  });
  $('rank-more').addEventListener('click', () => { all = !all; drawRanks(); if (!all) $('rankings').scrollIntoView({ block: 'start' }); });

  draw();
});
