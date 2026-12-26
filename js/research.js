/* Research page: the 3D score map, the numbers on being young, and the two featured studies. */
(function () {
  const $ = (id) => document.getElementById(id), C = window.FinMangoResearchCards, R = window.FINMANGO_REPORTS;

  /* Featured studies */
  if (C && R && $('studies')) $('studies').innerHTML = R.REPORTS.filter((r) => r.featured).map((r, i) => C.studyHtml(r, i % 2 ? 'leaf' : 'mango')).join('');

  /* Numbers: refreshed with the data file */
  if (typeof YOUNG_ADULT_DATA !== 'undefined') {
    const N = YOUNG_ADULT_DATA.national || {}, as = { student_debt: (v) => '$' + Math.round(v).toLocaleString('en-US'), median_income: (v) => '$' + Math.round(v).toLocaleString('en-US'), rent_burden: (v) => Math.round(v) + '%', unemployment: (v) => v.toFixed(1) + '%' };
    document.querySelectorAll('[data-young]').forEach((e) => { const d = N[e.dataset.young]; if (d && d.value != null) e.textContent = as[e.dataset.young](d.value); });
  }

  /* Map of the four scores */
  const host = $('score-map'), S = window.FMScores;
  if (host && S && window.FMMap && typeof DASHBOARD_DATA !== 'undefined') {
    const HEAT = [[55, '#5E9A6E'], [89.99, '#9CC9A4'], [90, '#FCEBD2'], [119.99, '#F9CC90'], [120, '#F5AF62'], [149.99, '#DF8233'], [150, '#C2602A'], [200, '#8A3A18']].map(FMMap.rgb);
    const states = Object.values(DASHBOARD_DATA.states).filter((s) => s.abbr);
    let key = 'financial_anxiety', sel = 'OH';
    const map = FMMap.mount(host, { onPick: (a) => { sel = a; draw(); } });
    const draw = () => {
      const heights = {}, colors = {}, tags = {}, name = S.LIST.find((x) => x.key === key).name;
      states.forEach((s) => {
        const v = s[key] && s[key].value; if (v == null) return;
        heights[s.abbr] = (v - 45) * 0.92; colors[s.abbr] = FMMap.mix(HEAT, v); tags[s.abbr] = [S.stateName(s), v.toFixed(0) + ', ' + S.band(v)];
      });
      map.update({ heights, colors, tags, sel, label: 'Map of the United States in 3D, showing ' + name + '. ' + (tags[sel] ? tags[sel].join(': ') : '') + '.' });
      document.querySelectorAll('[data-map]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.map === key));
    };
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-map]'); if (b) { key = b.dataset.map; draw(); } });
    draw();
  }

  /* research.html#q-housing opens that question */
  const open = () => { const t = location.hash.length > 1 && $(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') { t.open = true; t.scrollIntoView({ block: 'center' }); } };
  addEventListener('hashchange', open); open();
})();
