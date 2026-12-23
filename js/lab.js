/* Affordability Lab: the young-adult map. Data: data/student-map-data.js. */
(function () {
  const host = document.getElementById('lab-map'), $ = (id) => document.getElementById(id);
  if (!host || typeof YOUNG_ADULT_DATA === 'undefined' || !window.FMMap) return;
  const D = YOUNG_ADULT_DATA, HEAT = [[0, '#FFE3BF'], [0.35, '#FFC06A'], [0.6, '#FF9000'], [0.82, '#C94A00'], [1, '#5A1700']].map(FMMap.rgb);
  const states = Object.entries(D.states).map(([k, s]) => ({ a: s.abbr || k.replace('US-', ''), s })).sort((x, y) => x.s.name.localeCompare(y.s.name));
  const LIST = {
    student_debt: { as: (v) => '$' + v.toLocaleString('en-US'), say: 'is what the average graduate with loans owes', src: 'Student debt at graduation, class of 2023, from TICAS.' },
    auto_debt: { as: (v) => '$' + v.toLocaleString('en-US'), say: 'is the average car loan for a young adult', src: 'Average car loan balance, from Experian, 2025.' },
    rent_burden: { as: (v) => Math.round(v) + '%', say: 'of young renters pay more than 30% of their income for housing', src: 'Renters under 25, from the Census Bureau, 2024.' },
    median_income: { as: (v) => '$' + v.toLocaleString('en-US'), say: 'is what a typical young adult earns in a year', src: 'Median income, ages 22 to 34, from the Census Bureau.', low: true },
    unemployment: { as: (v) => v.toFixed(1) + '%', say: 'of young adults who want a job can’t find one', src: 'Unemployment, ages 20 to 29, from the Bureau of Labor Statistics.' }
  };
  let key = 'student_debt', sel = 'OH';
  const pick = $('lab-state');
  pick.innerHTML = states.map(({ a, s }) => '<option value="' + a + '">' + s.name + '</option>').join('');
  const map = FMMap.mount(host, { onPick: (a) => { sel = a; draw(); } });
  function draw() {
    const m = LIST[key], vals = states.map(({ s }) => s[key].value).sort((a, b) => a - b), lo = vals[1], hi = vals[vals.length - 2];
    const heights = {}, colors = {}, tags = {};
    states.forEach(({ a, s }) => {
      let t = Math.max(0, Math.min(1, (s[key].value - lo) / (hi - lo))); if (m.low) t = 1 - t;
      heights[a] = 8 + t * 105; colors[a] = FMMap.mix(HEAT, t); tags[a] = [s.name, m.as(s[key].value)];
    });
    const v = tags[sel];
    map.update({ heights, colors, tags, sel, label: 'Map of the United States in 3D. Taller, darker states are worse off. ' + v[0] + ': ' + v[1] + ' ' + m.say + '.' });
    pick.value = sel; $('lab-v').textContent = v[1]; $('lab-p').textContent = m.say + ' in ' + v[0] + '.'; $('lab-src').textContent = m.src + ' Taller and darker means harder.';
    document.querySelectorAll('[data-lab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lab === key));
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lab]'); if (b) { key = b.dataset.lab; draw(); } });
  pick.addEventListener('change', () => { sel = pick.value; draw(); });
  draw();
})();
