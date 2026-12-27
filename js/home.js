/* Homepage: the rent map and the four live scores. */
(function () {
  // Notes about an event remove themselves once it is over
  document.querySelectorAll('[data-until]').forEach((el) => { if (Date.now() > Date.parse(el.dataset.until)) el.remove(); });

  if (typeof DASHBOARD_DATA === 'undefined' || !window.FMMap) { const m = document.getElementById('map'); if (m) m.hidden = true; return; }
  const $ = (id) => document.getElementById(id), S = window.FMScores;
  const RENT = [[0.1, '#5E9A6E'], [0.3, '#9CC9A4'], [0.3001, '#FBE3C0'], [0.42, '#F9CC90'], [0.58, '#F2A450'], [0.7, '#E38938'], [0.8, '#C76A2B'], [0.9, '#A04C20'], [1.05, '#7E3616']].map(FMMap.rgb);

  // The four national scores
  S.LIST.forEach((s) => {
    const v = DASHBOARD_DATA.national[s.key] && DASHBOARD_DATA.national[s.key].value;
    if (typeof v !== 'number') return;
    document.querySelectorAll('[data-score="' + s.key + '"]').forEach((el) => { el.textContent = v.toFixed(1); });
    document.querySelectorAll('[data-band="' + s.key + '"]').forEach((el) => { el.textContent = S.band(v); el.className = 'lvl ' + S.band(v).toLowerCase(); });
  });
  if (DASHBOARD_DATA.as_of) document.querySelectorAll('[data-asof]').forEach((el) => { el.textContent = S.longDate(DASHBOARD_DATA.as_of); });

  // Rent on one paycheck
  const rows = Object.values(DASHBOARD_DATA.states).map((s) => ({ a: s.abbr, n: S.stateName(s), rent: s.fmr_2br && s.fmr_2br.value })).filter((r) => r.rent).sort((x, y) => x.n.localeCompare(y.n));
  let pay = 15, two = false, sel = 'OH';
  const map = FMMap.mount($('rent-map'), { onPick: (a) => { sel = a; draw(); } });
  rows.forEach((r) => $('home-state').add(new Option(r.n, r.a)));

  function draw() {
    const month = pay * 2080 / 12, heights = {}, colors = {}, tags = {};
    let ok = 0;
    rows.forEach((r) => {
      const share = r.rent / (two ? 2 : 1) / month;
      heights[r.a] = Math.min(share, 1.5) * 165; colors[r.a] = FMMap.mix(RENT, share); tags[r.a] = [r.n, Math.round(share * 100) + '% of pay'];
      if (share <= 0.3 && r.a !== 'DC') ok += 1;
    });
    const who = two ? 'with a roommate who earns the same' : 'on your own', p = 'At $' + pay + ' an hour ' + who + ', you can';
    $('pay-out').textContent = '$' + pay + ' an hour';
    $('result').textContent = ok === 0 ? p + '’t afford a two\u2011bedroom in any state.' : ok === 50 ? p + ' afford a two\u2011bedroom in every state.' : p + ' afford a two\u2011bedroom in ' + ok + (ok === 1 ? ' state.' : ' of 50 states.');
    $('alone').setAttribute('aria-pressed', !two); $('shared').setAttribute('aria-pressed', two);
    $('home-state').value = sel; $('mine').textContent = tags[sel][1].replace('of pay', 'of your pay');
    map.update({ heights, colors, tags, sel, label: 'Map of the United States in 3D. Each state is as tall as the share of pay a two-bedroom takes. In ' + tags[sel][0] + ' it is ' + tags[sel][1] + '.' });
  }
  $('pay').addEventListener('input', (e) => { pay = Number(e.target.value); draw(); });
  $('alone').addEventListener('click', () => { two = false; draw(); });
  $('shared').addEventListener('click', () => { two = true; draw(); });
  $('home-state').addEventListener('change', (e) => { sel = e.target.value; draw(); });
  draw();
})();
