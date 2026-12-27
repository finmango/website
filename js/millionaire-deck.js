/* Millionaire Mindset deck: slides, numbers and controls.
   3D lives in js/millionaire-deck-3d.js and loads after the first paint. If the browser has no
   3D, or is too slow for it, flat() below draws the same stacks on a plain canvas instead.
   Address options: ?flat shows the flat drawing, ?3d keeps 3D on even when it is slow. */
(function () {
  'use strict';
  const root = document.documentElement, stage = document.getElementById('stage');
  const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => [...(el || document).querySelectorAll(q)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const usd = n => '$' + Math.round(n).toLocaleString('en-US');
  const sum = a => a.reduce((t, x) => t + x, 0);

  /* ---------- The numbers ---------- */

  // Ben & Arthur, balance at each age from 19 to 65: Bob's reference table (original slides 14-17).
  // Two typos are corrected: age 35 read 76,802 and age 37 read 95,383.
  const BEN = [2240, 4749, 7558, 10706, 14230, 18178, 22599, 27551, 30857, 34560, 38708, 43352, 48554, 54381, 60907, 68216, 76402, 85570, 95838, 107339, 120220, 134646, 150804, 168900, 189168, 211869, 237293, 265768, 297660, 333379, 373385, 418191, 468374, 524579, 587528, 658032, 736995, 825435, 924487, 1035425, 1159676, 1298837, 1454698, 1629261, 1824773, 2043746, 2288996];
  const ARTHUR = [0, 0, 0, 0, 0, 0, 0, 0, 2240, 4749, 7558, 10706, 14230, 18178, 22599, 27551, 33097, 39309, 46266, 54058, 62785, 72559, 83506, 95767, 109499, 124879, 142104, 161396, 183004, 207204, 234308, 264665, 298665, 336745, 379394, 427161, 480660, 540579, 607688, 682851, 767033, 861317, 966915, 1085185, 1217647, 1366005, 1532166];

  // One $2,000 investment at 10%, compounded daily, held to 65. Matches the table on original slide 7 to the cent.
  const at65 = age => 2000 * Math.pow(1 + 0.1 / 365, 365 * (65 - age));
  const AGES = Array.from({ length: 30 }, (_, i) => 15 + i);

  // Rule of 72: $5,000 doubling on schedule (original slide 6).
  const RATES = [1.5, 3, 6, 12];
  const doubled = (rate, year) => 5000 * Math.pow(2, Math.floor(year / (72 / rate) + 1e-9));

  // Compound interest picture: $1,000 at 10% a year. One coin is $250.
  const YEARS = [0, 5, 10, 15, 20, 25, 30];
  const grown = y => 1000 * Math.pow(1.1, y);

  /* ---------- What each slide draws ----------
     model(state) returns stacks of coins; `full` is the state with every coin showing. */
  const VIZ = {
    cover: {
      dark: true, full: {},
      model() {
        const stacks = [0, 1, 2, 3, 4, 5, 6].map(i => {
          const a = -0.55 + i * 0.36, r = 9.2;
          return { x: -Math.cos(a) * r, z: Math.sin(a) * -r * 0.9 + 3, runs: [['gold', Math.pow(2, i)]] };
        });
        const l = stacks[6];
        return { stacks, fruit: [l.x, 64 * 0.24, l.z, 1.5] };
      },
      frame: tall => ({ az: 0.12, el: 0.3, pad: tall ? { l: 0.08, r: 0.08, t: 0.04, b: 0.08 } : { l: 0.46, r: 0.07, t: 0.06, b: 0.1 }, also: [[VIZ.cover.model().stacks[6].x, 64 * 0.24 + 5, VIZ.cover.model().stacks[6].z]] }),
      delay: (s, i) => 0.25 + s * 0.17 + i * 0.022
    },
    compound: {
      full: { step: 2 },
      model(st) {
        return {
          stacks: YEARS.map((y, i) => {
            const all = Math.round(grown(y) / 250), simple = 2 * i, more = Math.max(0, all - 4 - simple);
            return { x: (i - 3) * 2.7, z: (3 - i) * 0.5, runs: [['silver', 4], ['mango', st.step > 0 ? simple : 0], ['leaf', st.step > 1 ? more : 0]] };
          })
        };
      },
      labels(st) {
        const m = this.model(st).stacks;
        return m.map((s, i) => ({ x: s.x, y: 0, z: s.z + 1.5, cls: 'base', html: i ? YEARS[i] : 'Year 0' }))
          .concat(st.step > 1 ? [0, 6].map(i => ({ x: m[i].x - (i ? 0 : 0.7), y: sum(m[i].runs.map(r => r[1])) * 0.24 + 0.4, z: m[i].z, cls: 'top', html: usd(grown(YEARS[i])) })) : []);
      },
      frame: () => ({ az: -0.3, el: 0.24, pad: { l: 0.07, r: 0.12, t: 0.12, b: 0.13 } }),
      delay: (s, i) => 0.1 + s * 0.08 + i * 0.012
    },
    rule: {
      full: { year: 48, rate: 6 },
      model(st) {
        const X = [-17, -9.5, -1.5, 9];
        const stacks = [];
        RATES.forEach((r, k) => {
          let n = doubled(r, st.year) / 5000;
          const color = r === st.rate ? 'mango' : 'pale', cols = r === 12 ? 8 : 1;
          for (let c = 0; c < cols; c++) {
            const h = Math.min(32, Math.max(0, n)); n -= h;
            // Fill the 12% block from the middle out so the early doublings stay one stack.
            const [cx, cz] = r === 12 ? [[1, 1], [2, 1], [1, 0], [2, 0], [0, 1], [3, 1], [0, 0], [3, 0]][c] : [0, 0];
            stacks.push({ x: X[k] + (r === 12 ? (cx - 1.5) * 2.12 : 0), z: r === 12 ? (cz - 0.5) * 2.12 : 1, runs: [[color, h]] });
          }
        });
        return { stacks };
      },
      labels(st) {
        const X = [-17, -9.5, -1.5, 9];
        return RATES.map((r, i) => ({ x: X[i], y: 0, z: 3, cls: 'base rate' + (r === st.rate ? ' on' : ''), html: '<b>' + usd(doubled(r, st.year)) + '</b><span>at ' + r + '%</span>' }));
      },
      frame: tall => ({ az: tall ? 0.28 : 0.2, el: tall ? 0.34 : 0.26, pad: { l: tall ? 0.11 : 0.06, r: 0.04, t: 0.05, b: tall ? 0.2 : 0.24 } })
    },
    power: {
      full: { age: 15 },
      model(st) {
        return {
          stacks: AGES.map((age, i) => {
            const t = i / 29;
            return { x: -31 + i * 2.18, z: 7 * Math.cos(t * Math.PI) * 0.9, runs: [[age === st.age ? 'mango' : 'pale', Math.max(1, Math.round(at65(age) / 5000))]] };
          })
        };
      },
      labels(st) {
        const m = this.model(st).stacks, k = st.age - 15;
        return AGES.map((a, i) => i).filter(i => i % 5 === 0 || i === 29 || i === k).filter(i => i === k || Math.abs(i - k) > 1)
          .map(i => ({ x: m[i].x, y: 0, z: m[i].z + 1.7, cls: 'base' + (i === k ? ' on' : ''), html: AGES[i] }));
      },
      frame: tall => ({ az: tall ? -0.5 : -0.2, el: 0.22, pad: { l: tall ? 0.05 : 0.065, r: tall ? 0.05 : 0.065, t: 0.04, b: 0.12 } }),
      delay: (s, i) => 0.05 + s * 0.03 + i * 0.012
    },
    race: {
      dark: true, full: { age: 65 },
      model(st) {
        const k = st.age - 19, stacks = [];
        // One coin is $10,000. Silver coins are money they put in themselves.
        [[BEN[k], 2000 * Math.min(8, k + 1), 'mango', -4.4], [ARTHUR[k], 2000 * Math.max(0, st.age - 26), 'leaf', 4.4]].forEach(([total, own, color, x]) => {
          const n = Math.ceil(total / 10000), mine = Math.min(n, Math.round(own / 10000));
          for (let c = 0; c < 4; c++) {
            const h = Math.floor((n + 3 - c) / 4), low = Math.floor((mine + 3 - c) / 4);
            stacks.push({ x: x + (c % 2 ? 1.06 : -1.06), z: c < 2 ? 1.06 : -1.06, runs: [['silver', low], [color, h - low]] });
          }
        });
        return { stacks };
      },
      labels(st) {
        return [['Ben', BEN, -4.4], ['Arthur', ARTHUR, 4.4]].map(([n, d, x]) => ({ x, y: 0, z: 3.2, cls: 'base name', html: n }));
      },
      frame: () => ({ az: 0.0, el: 0.2, pad: { l: 0.1, r: 0.1, t: 0.04, b: 0.13 } })
    }
  };

  /* ---------- Flat drawing, for browsers without 3D ---------- */
  function flat(o) {
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    const TH = 0.24, C = { gold: ['#FFB52E', '#D98A08'], pale: ['#FFDC96', '#E0B45C'], mango: ['#FF9000', '#CF6A00'], leaf: ['#79BF1F', '#558D0E'], silver: ['#EFECE4', '#BDB8AC'] };
    let viz, view, state, W, H, k, ox, oy, A, E;
    const raw = (x, y, z) => { const f = Math.sin(E), d = x * Math.sin(A) + z * Math.cos(A); return [x * Math.cos(A) - z * Math.sin(A), d * f - y * Math.cos(E), d]; };
    const project = (x, y, z) => { const p = raw(x, y, z); return [ox + p[0] * k, oy + p[1] * k]; };
    function draw() {
      const ratio = Math.min(devicePixelRatio || 1, 2) * o.scale();
      W = view.clientWidth; H = view.clientHeight;
      canvas.width = W * ratio; canvas.height = H * ratio;
      const f = viz.frame(o.isTall()), pad = Object.assign({ l: .04, r: .04, t: .05, b: .1 }, f.pad);
      A = f.az; E = f.el;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      const see = (x, y, z) => { const p = raw(x, y, z); x0 = Math.min(x0, p[0] - 1); x1 = Math.max(x1, p[0] + 1); y0 = Math.min(y0, p[1] - .3); y1 = Math.max(y1, p[1] + .3); };
      viz.model(viz.full).stacks.forEach(s => { see(s.x, 0, s.z); see(s.x, sum(s.runs.map(r => r[1])) * TH, s.z); });
      (f.also || []).forEach(p => see(...p));
      const w = W * (1 - pad.l - pad.r), h = H * (1 - pad.t - pad.b);
      k = Math.min(w / (x1 - x0), h / (y1 - y0));
      ox = W * pad.l + w / 2 - (x0 + x1) / 2 * k; oy = H * pad.t + h / 2 - (y0 + y1) / 2 * k;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, W, H);
      const m = viz.model(state), ry = Math.sin(E) * k * .98, rx = k * .98;
      m.stacks.slice().sort((a, b) => raw(a.x, 0, a.z)[2] - raw(b.x, 0, b.z)[2]).forEach(s => {
        const n = sum(s.runs.map(r => r[1]));
        if (!n) return;
        const b = project(s.x, 0, s.z);
        g.fillStyle = viz.dark ? 'rgba(0,0,0,.3)' : 'rgba(30,27,22,.1)';
        g.beginPath(); g.ellipse(b[0] + rx * .25, b[1] + ry * .2, rx * 1.12, ry * 1.12, 0, 0, 7); g.fill();
        let i = 0;
        s.runs.forEach(([c, q]) => {
          for (let j = 0; j < q; j++, i++) {
            const p = project(s.x, i * TH, s.z), t = project(s.x, i * TH + TH * .88, s.z);
            g.fillStyle = C[c][1];
            g.beginPath(); g.ellipse(p[0], p[1], rx, ry, 0, 0, Math.PI); g.lineTo(t[0] - rx, t[1]); g.ellipse(t[0], t[1], rx, ry, 0, Math.PI, 0, true); g.fill();
            g.fillStyle = C[c][0];
            g.beginPath(); g.ellipse(t[0], t[1], rx, ry, 0, 0, 7); g.fill();
          }
        });
      });
      if (m.fruit) {
        const p = project(m.fruit[0], m.fruit[1] + 1.8, m.fruit[2]), r = k * 1.5;
        g.save(); g.translate(p[0], p[1]); g.rotate(.15);
        g.fillStyle = '#FF9000'; g.beginPath(); g.ellipse(0, 0, r, r * 1.3, 0, 0, 7); g.fill();
        g.fillStyle = '#79BF1F'; g.beginPath(); g.moveTo(0, -r * 1.25); g.quadraticCurveTo(r * .5, -r * 2.6, r * 1.9, -r * 1.9); g.quadraticCurveTo(r * 1.1, -r * 1.05, 0, -r * 1.25); g.fill();
        g.restore();
      }
      o.onRender(project);
    }
    return {
      show(v, el, st) { viz = v; view = el; state = st; el.prepend(canvas); draw(); },
      update(st) { state = st; draw(); },
      resize() { if (viz) draw(); }, tick() { }, drag() { }, rest() { viz = null; }, destroy() { canvas.remove(); }, settled: () => true
    };
  }

  /* ---------- Slides ---------- */
  const slides = $$('#stage > section').map(el => ({ el, id: el.id, bg: el.dataset.bg, dark: 'dark' in el.dataset, steps: +(el.dataset.steps || 1), viz: VIZ[el.id], view: $('.view', el) }));
  const state = { cover: {}, compound: { step: 0 }, rule: { year: 0, rate: 6 }, power: { age: 15 }, race: { age: 19 } };
  let cur = -1, step = 0, gfx = null, scale = 1, run = null, labels = [];

  const draw = how => { if (gfx && slides[cur].viz) gfx.update(Object.assign({}, state[slides[cur].id]), how || 'instant'); };

  function drawLabels(project) {
    const s = slides[cur];
    if (!s || !s.viz) return;
    const list = s.viz.labels ? s.viz.labels(state[s.id]) : [];
    const box = $('.labels', s.view) || s.view.appendChild(Object.assign(document.createElement('div'), { className: 'labels' }));
    while (box.children.length < list.length) box.appendChild(document.createElement('div'));
    [...box.children].forEach((el, i) => {
      const l = list[i];
      el.hidden = !l;
      if (!l) return;
      const p = project(l.x, l.y, l.z), key = l.cls + l.html;
      if (el.dataset.k !== key) { el.dataset.k = key; el.className = l.cls; el.innerHTML = l.html; }
      el.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
    });
  }

  /* Play a value from a to b over ms, one whole step at a time. */
  function play(a, b, by, ms, set, done) {
    stop();
    if (reduce) { set(b); if (done) done(); return; }
    const t0 = performance.now(), n = Math.round((b - a) / by);
    let shown = -1;
    run = now => {
      const i = Math.min(n, Math.max(0, Math.floor((now - t0) / ms * n)));
      if (i !== shown) { shown = i; set(a + i * by); }
      if (i === n) { run = null; if (done) done(); }
    };
  }
  function stop() { run = null; }

  // Fill the part of a slider before its thumb.
  const paint = r => r.style.setProperty('--at', (r.value - r.min) / (r.max - r.min));

  /* Compound interest */
  const legend = $$('#compound .legend li');
  function setCompound(n, how) {
    state.compound.step = n;
    legend.forEach((li, i) => li.classList.toggle('off', i > n));
    draw(how);
  }

  /* Rule of 72 */
  const yearR = $('#yearRange'), rateB = $$('#rates button');
  function setRule(p, how) {
    Object.assign(state.rule, p);
    const { year, rate } = state.rule;
    yearR.value = year; paint(yearR);
    yearR.setAttribute('aria-valuetext', 'Year ' + year);
    $('#yearOut').textContent = 'Year ' + year;
    rateB.forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === rate));
    $('#fRate').textContent = rate + '%';
    $('#fYears').textContent = 72 / rate + ' years';
    draw(how);
  }
  rateB.forEach(b => b.addEventListener('click', () => setRule({ rate: +b.dataset.r })));
  yearR.addEventListener('input', () => { stop(); setRule({ year: +yearR.value }, 'drop'); });

  /* The power of compounding */
  const ageR = $('#ageRange'), sums = $$('#sums > div');
  const TOTALS = [0, 10, 20].map(k => sum(AGES.slice(k, k + 10).map(at65)));
  sums.forEach((d, i) => { $('dd', d).textContent = usd(TOTALS[i]); });
  function setPower(age, how) {
    state.power.age = age;
    ageR.value = age; paint(ageR);
    ageR.setAttribute('aria-valuetext', 'Age ' + age + ', ' + usd(at65(age)) + ' at 65');
    $('#powerAge').textContent = age;
    $('#powerSum').textContent = usd(at65(age));
    sums.forEach((d, i) => d.classList.toggle('on', Math.floor((age - 15) / 10) === i));
    draw(how);
  }
  ageR.addEventListener('input', () => setPower(+ageR.value));

  /* Ben & Arthur */
  const raceR = $('#raceRange'), raceEl = $('#race');
  function setRace(age, how) {
    state.race.age = age;
    const k = age - 19;
    raceR.value = age; paint(raceR);
    raceR.setAttribute('aria-valuetext', 'Age ' + age + '. Ben ' + usd(BEN[k]) + ', Arthur ' + usd(ARTHUR[k]));
    $('#raceAge').textContent = 'Age ' + age;
    $('#benSum').textContent = usd(BEN[k]);
    $('#arthurSum').textContent = usd(ARTHUR[k]);
    $('#benNow').textContent = age < 27 ? 'Puts in $2,000 this year' : 'Puts in nothing. It keeps growing.';
    $('#arthurNow').textContent = age < 27 ? 'Has not started yet' : 'Puts in $2,000 this year';
    raceEl.classList.toggle('done', age === 65);
    draw(how);
  }
  raceR.addEventListener('input', () => { stop(); setRace(+raceR.value, 'drop'); });
  $('#racePlay').addEventListener('click', () => { step = 1; chrome(); play(19, 65, 1, 11000, a => setRace(a, 'drop')); });
  $('#rulePlay').addEventListener('click', () => { step = 1; chrome(); play(0, 48, 6, 7200, y => setRule({ year: y }, 'drop')); });

  /* Evaluating a fund */
  const cols = $$('#sheet button'), notes = $$('#fund .note');
  function setFund(n) {
    cols.forEach(b => { const on = +b.dataset.n === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    notes.forEach((p, i) => { p.hidden = i !== n; });
  }
  cols.forEach(b => b.addEventListener('click', () => { step = +b.dataset.n; setFund(step); chrome(); }));

  // What pressing "next" does inside each slide. `how` is 'drop' to animate or 'instant'.
  const STEP = {
    compound: (n, how) => setCompound(n, how),
    rule(n, how) { if (!n) { stop(); setRule({ year: 0 }, how); } else if (how === 'instant') setRule({ year: 48 }, how); else play(0, 48, 6, 7200, y => setRule({ year: y }, 'drop')); },
    power: (n, how) => setPower([15, 25, 35][n], how),
    race(n, how) { if (!n) { stop(); setRace(19, how); } else if (how === 'instant') setRace(65, how); else play(19, 65, 1, 11000, a => setRace(a, 'drop')); },
    fund: n => setFund(n)
  };

  /* ---------- Moving around ---------- */
  const prev = $('#prev'), next = $('#next'), full = $('#full'), count = $('#count'), dots = $('#dots');
  function chrome() {
    const s = slides[cur];
    count.textContent = (cur + 1) + ' / ' + slides.length;
    prev.disabled = cur === 0 && step === 0;
    next.disabled = cur === slides.length - 1 && step === s.steps - 1;
    dots.replaceChildren(...Array.from({ length: s.steps > 1 ? s.steps : 0 }, (_, i) => Object.assign(document.createElement('i'), { className: i <= step ? 'on' : '' })));
  }
  function show(n, at) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    stop();
    const s = slides[n], back = n < cur && at, how = reduce || back ? 'instant' : 'drop';
    cur = n; step = at || 0;
    slides.forEach((o, i) => { o.el.classList.toggle('on', i === n); o.el.inert = i !== n; });
    root.style.setProperty('--bg', s.bg);
    root.classList.toggle('dark', s.dark);
    history.replaceState(null, '', location.search + '#' + (n + 1));
    const g = gfx; gfx = null;                     // set the numbers first, then draw once
    if (STEP[s.id]) STEP[s.id](step, 'instant');
    gfx = g;
    if (gfx) { if (s.viz) gfx.show(s.viz, s.view, Object.assign({}, state[s.id]), how); else gfx.rest(); }
    chrome();
  }
  function go(d) {
    const s = slides[cur], n = step + d;
    if (n >= 0 && n < s.steps) { step = n; STEP[s.id](n, reduce ? 'instant' : 'drop'); chrome(); }
    else if (d > 0) show(cur + 1);
    else if (cur > 0) show(cur - 1, slides[cur - 1].steps - 1);
  }

  const isTall = () => root.classList.contains('tall');
  function fit() {
    const w = innerWidth, h = innerHeight, tall = w < h * 0.85, fs = isFs();
    root.classList.toggle('tall', tall);
    root.classList.toggle('fs', fs);
    full.setAttribute('aria-label', fs ? 'Exit full screen' : 'Full screen');
    const sw = tall ? 1080 : 1920, sh = tall ? 1780 : 1080, room = tall ? h - 64 : h;
    scale = Math.min(w / sw, room / sh);
    root.style.setProperty('--k', scale);
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    stage.style.transform = 'translate(' + (w - sw * scale) / 2 + 'px,' + (room - sh * scale) / 2 + 'px) scale(' + scale + ')';
    if (gfx && slides[cur] && slides[cur].viz) gfx.resize();
  }

  /* Full screen uses the browser's own mode where it exists. Where it does not (iPhone Safari)
     there is nothing to do: the deck already fills the window. */
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  if (!(root.requestFullscreen || root.webkitRequestFullscreen)) full.hidden = true;
  function toggleFull() {
    if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(() => {}); }
  }
  let idle;
  function wake() { root.classList.remove('idle'); clearTimeout(idle); if (isFs()) idle = setTimeout(() => root.classList.add('idle'), 2500); }

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  full.addEventListener('click', toggleFull);
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.addEventListener(e, () => { fit(); wake(); }));
  document.addEventListener('pointermove', wake);
  addEventListener('resize', fit);
  addEventListener('hashchange', () => show((parseInt(location.hash.slice(1), 10) || 1) - 1));

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const range = e.target.type === 'range', button = e.target.tagName === 'BUTTON', k = e.key;
    // Clickers send Page Up and Page Down, so those always change the slide. A slider reached
    // with the Tab key keeps its own arrow keys.
    if (k === 'PageDown' || (!range && (k === 'ArrowRight' || k === 'ArrowDown')) || (k === ' ' && !button && !range)) { e.preventDefault(); if (e.shiftKey) show(cur + 1); else go(1); }
    else if (k === 'PageUp' || (!range && (k === 'ArrowLeft' || k === 'ArrowUp'))) { e.preventDefault(); if (e.shiftKey) show(cur - 1); else go(-1); }
    else if (!range && k === 'Home') show(0);
    else if (!range && k === 'End') show(slides.length - 1);
    else if ((k === 'f' || k === 'F') && !full.hidden) toggleFull();
  });
  // After a slider is moved by hand, give the arrow keys back to the slides.
  $$('input[type=range]').forEach(r => { r.addEventListener('pointerup', () => setTimeout(() => r.blur())); paint(r); });
  $$('#stage button').forEach(b => b.addEventListener('pointerup', () => setTimeout(() => b.blur())));

  /* Swipe to change slides; drag with a mouse to turn the coins. */
  let touch = null, grab = null;
  stage.addEventListener('touchstart', e => { touch = e.target.closest('input, button') || e.touches.length > 1 ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1]; touch = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && e.target.tagName === 'CANVAS') { grab = [e.clientX, e.clientY]; root.classList.add('grab'); e.preventDefault(); } });
  addEventListener('pointermove', e => { if (grab && gfx) { gfx.drag(e.clientX - grab[0], e.clientY - grab[1]); grab = [e.clientX, e.clientY]; } });
  addEventListener('pointerup', () => { grab = null; root.classList.remove('grab'); });

  /* ---------- Start ---------- */
  const shared = { force: params.has('3d'), scale: () => scale, isTall, onRender: drawLabels, onTooSlow: useFlat };
  function start(g, how) {
    if (gfx) gfx.destroy();
    gfx = g;
    const s = slides[cur];
    root.classList.toggle('is-flat', !g.canvas);
    if (s.viz) g.show(s.viz, s.view, Object.assign({}, state[s.id]), how);
  }
  function useFlat() { start(flat(shared), 'instant'); }

  fit();
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
  if (params.has('flat')) useFlat();
  else import('./millionaire-deck-3d.js?v=1').then(m => start(m.create(shared), reduce ? 'instant' : 'drop')).catch(useFlat);
  (function loop(ts) { if (run) run(performance.now()); if (gfx) gfx.tick(ts || 0); requestAnimationFrame(loop); })();
  window.__deck = { settled: () => !run && !!gfx && gfx.settled(), show, go };   // for screenshots and tests
})();
