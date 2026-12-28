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

  const D = window.MM_DATA;
  const isTall = () => root.classList.contains('tall');

  // The Dow at any point along the plotted line, and where a year is read: from 2016 on, at its close.
  const dowX = year => year >= 2016 ? year + 1 : year;
  function dowAt(y) {
    const a = D.DOW;
    let i = a.findIndex(p => p[0] >= y);
    if (i < 1) return a[0][1];
    const [y0, v0] = a[i - 1], [y1, v1] = a[i];
    return v0 * Math.pow(v1 / v0, (y - y0) / (y1 - y0));
  }

  // Bull and bear markets: years, how long, total return, return a year (First Trust, to September 30, 2026).
  const CYCLES = [['1942 to 1946', 4.1, 157.7, 26.1], ['1946 to 1947', 0.9667, -28.5], ['1947 to 1948', 1.1, 23.9, 22.1], ['1948 to 1949', 0.9917, -20.6], ['1949 to 1956', 7.1, 267.1, 20], ['1956 to 1957', 1.2, -21.6, -18.1], ['1957 to 1961', 4.1, 86.4, 16.2], ['1961 to 1962', 0.5333, -28], ['1962 to 1966', 3.6, 79.8, 17.6], ['1966', 0.6583, -22.2], ['1966 to 1968', 2.1, 48, 20.1], ['1968 to 1970', 1.5, -36.1, -26.1], ['1970 to 1973', 2.6, 73.5, 23.3], ['1973 to 1974', 1.7, -48.2, -31.7], ['1974 to 1980', 6.2, 125.6, 14.1], ['1980 to 1982', 1.7, -27.1, -16.9], ['1982 to 1987', 5, 228.8, 26.7], ['1987', 0.275, -33.5], ['1987 to 2000', 12.3, 582.1, 16.9], ['2000 to 2001', 1.5, -36.8, -26.5], ['2001 to 2002', 0.2833, 21.4], ['2002', 0.75, -33.8], ['2002 to 2007', 5, 101.5, 15], ['2007 to 2008', 1.1, -51.9, -48.2], ['2008 to 2009', 0.125, 24.2], ['2009', 0.1667, -27.6], ['2009 to 2020', 11, 400.5, 15.8], ['2020', 0.0917, -33.9], ['2020 to 2022', 1.8, 114.4, 53.5], ['2022', 0.7667, -25.4], ['2022 to September 2026', 4, 113.9, 21.1]];

  // Expense ratios: $10,000 gaining 10% a year, less the fee (original slide 35).
  const after = (fee, year) => 10000 * Math.pow(1.1 - fee / 100, year);

  // The cycle of market emotions (original slide 36).
  const MOODS = [['Optimism', ''], ['Excitement', 'It’s going up'], ['Thrill', '“Get me in!”'], ['Euphoria', 'Buy, buy, buy. “Buy everything, I want all in”'], ['Anxiety', ''], ['Denial', 'This can’t be'], ['Fear', ''], ['Desperation', 'What should I do?'], ['Panic', ''], ['I give up', '“Get me out!”'], ['Hopelessness', '“Sell everything, I want all out”'], ['Depression', 'Sell, sell, sell'], ['Hope', ''], ['Relief', ''], ['Optimism', '']];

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
    }    ,
    assets: {
      props: 'assets', full: {}, model: () => ({}),
      place: () => ({ bank: [-9.4, 0, 0, 1.1, 0.3, 0], capitol: [0, 0, 0, 1.05, 0, 0], company: [9.2, 0, 0, 0.98, -0.32, 0] }),
      frame: () => ({ az: 0, el: 0.2, pad: { l: 0.02, r: 0.02, t: 0.03, b: 0.07 }, also: [[-13.6, 0, 2], [13.6, 0, 2], [0, 7.4, 0]] })
    },
    risk: {
      props: 'assets', full: {},
      X: [-11.2, -1.4, 10.6], Y: [0.7, 3.4, 7.4],
      model() { return { boxes: this.X.map((x, i) => ({ x, y: 0, z: 0, w: 8.4, h: this.Y[i], d: 5, c: ['pale', 'gold', 'mango'][i] })) }; },
      place() { const [a, b, c] = this.X, y = this.Y; return { bank: [a, y[0], 0, 1.05, 0.2, 0], capitol: [b, y[1], 0, 1, 0.1, 0], company: [c, y[2], 0, 0.9, -0.3, 0] }; },
      labels(st) {
        return [['Savings account', '0.4%', '180 years'], ['Bonds', '4%', '18 years'], ['Stocks', '10%', 'about 7 years']].map(([n, r, y], i) =>
          ({ x: this.X[i], y: 0, z: 2.9, cls: 'base trio', html: '<b>' + n + '</b><span>' + r + ' average return</span><span class="dbl">' + (st.step ? 'Doubles in ' + y : 'Doubles in ?') + '</span>' }));
      },
      frame: tall => ({ az: 0.12, el: 0.2, pad: { l: tall ? 0.09 : 0.04, r: tall ? 0.08 : 0.04, t: 0.03, b: tall ? 0.24 : 0.23 }, also: [[10.2, 13.6, 0]] })
    },
    dow: {
      dark: true, full: {},
      px: y => (y - 1790) / 237 * 62 - 31, py: v => (Math.log2(v) - 1) * 1.02,
      model(st) {
        const boxes = [];
        for (let k = 1; k < 16; k++) { const x0 = k > 5 ? -5 : -31; boxes.push({ x: (x0 + 31) / 2, y: k * 1.02, z: -3.4, w: 31 - x0, h: 0.05, d: 0.05, c: 'line' }); }
        const y = dowX(st.year || 2026), v = dowAt(y);
        return { boxes, fruit: [this.px(y), this.py(v), 2.7, 0.72] };
      },
      ribbons() { return [{ pts: D.DOW.map(([y, v]) => [this.px(y), this.py(v)]), z: 0, d: 5, c: 'gold' }]; },
      labels() {
        return [1800, 1850, 1900, 1950, 2000].map(y => ({ x: this.px(y), y: 0, z: 3.4, cls: 'base', html: y }))
          .concat([3, 6, 9, 12, 15].map(k => ({ x: 32.6, y: (k - 1) * 1.02, z: -3.4, cls: 'right tick', html: Math.pow(2, k).toLocaleString('en-US') })));
      },
      frame: tall => ({ fov: 14, az: tall ? 0.36 : 0.16, el: 0.18, pad: { l: 0.05, r: tall ? 0.12 : 0.08, t: 0.08, b: 0.09 } })
    },
    bull: {
      full: { i: -1 }, plain: true, pace: 0.03,
      px: t => (t - 1942.33) / 84.42 * 62 - 31, get S() { return isTall() ? 26 : 12.4; },
      // Recessions, from the National Bureau of Economic Research.
      SLUMPS: [[1945.1, 1945.8], [1948.9, 1949.8], [1953.5, 1954.4], [1957.6, 1958.3], [1960.3, 1961.1], [1969.9, 1970.9], [1973.9, 1975.2], [1980, 1980.5], [1981.5, 1982.9], [1990.5, 1991.2], [2001.2, 2001.9], [2007.9, 2009.5], [2020.1, 2020.3]],
      model() { return { boxes: this.SLUMPS.map(([a, b]) => ({ x: this.px((a + b) / 2), y: -this.S * 0.36, z: -1.4, w: (b - a) / 84.42 * 62, h: this.S * 1.24, d: 0.05, c: 'haze' })) }; },
      ribbons() {
        return D.BULLS.map(([a, b, v], i) => ({
          pts: v.map((y, k) => [this.px(a + (b - a) * k / (v.length - 1)), y * this.S]), z: 0, d: 1.8, down: CYCLES[i][2] < 0,
          c: CYCLES[i][2] > 0 ? 'leaf' : 'red', from: (a - 1942.33) / 84.42, to: (b - 1942.33) / 84.42
        }));
      },
      tint: (i, st) => (CYCLES[i][2] > 0 ? 'leaf' : 'red') + (st.i < 0 || st.i === i ? '' : 'pale'),
      // Where each market's label goes: clear of the curve and of the labels already placed.
      spots() {
        if (this.at && this.at.S === this.S) return this.at;
        const wide = 2.8, edge = isTall() ? 26.5 : 29.5, put = Object.assign([], { S: this.S });
        const curve = D.BULLS.map(([c, d, v]) => v.map((q, k) => [this.px(c + (d - c) * k / (v.length - 1)), q * this.S])).flat();
        D.BULLS.forEach(([a, b], i) => {
          const up = CYCLES[i][2] > 0, high = CYCLES[i][3] ? 2.85 : 2, x = Math.max(-edge, Math.min(edge, this.px((a + b) / 2))), pick = up ? Math.max : Math.min;
          let y = curve.reduce((m, [q, h]) => Math.abs(q - x) < wide / 2 ? pick(m, h) : m, 0) + (up ? 0.35 : -0.35), hit;
          while ((hit = put.find(p => p.up === up && Math.abs(p.x - x) < wide && (up ? y < p.y + p.high && p.y < y + high : y > p.y - p.high && p.y > y - high)))) y = hit.y + (up ? hit.high + 0.01 : -hit.high - 0.01);
          put.push({ x, y, z: 0.9, up, high });
        });
        return (this.at = put);
      },
      labels(st) {
        const tall = isTall();   // a phone has room for the picked one only
        return this.spots().map((p, i) => {
          const [, dur, ret, ann] = CYCLES[i], bare = v => signed(v).replace('+', '');
          return Object.assign({ i, cls: 'mkt ' + (p.up ? 'up' : 'dn') + (st.i === i ? ' pick' : st.i < 0 ? '' : ' dim'), html: '<b>' + (dur < 1 ? +(dur * 12).toFixed(1) + ' mo' : dur + ' yr') + '</b><span>' + bare(ret) + '</span>' + (ann && !tall ? '<i>' + bare(ann) + '</i>' : '') }, p);
        }).filter(l => !tall || l.i === st.i).concat([1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map(y => ({ x: this.px(y), y: isTall() ? -10.6 : -9.6, z: 0, cls: 'base tick', html: y })));
      },
      frame: tall => ({ fov: 10, az: -0.06, el: 0.08, pad: { l: 0.02, r: 0.02, t: tall ? 0.09 : 0.03, b: 0.02 }, also: tall ? [[-31, -12, 0], [31, -12, 0]] : [[-31, -10.6, 0], [31, -10.6, 0], [31, 13.4, 0]] })
    },
    diversify: {
      props: 'basket', hop: 2.6, full: {}, model: () => ({}),
      place(st) {
        const o = {}, one = !st.step, X = [-7.2, -2.4, 2.4, 7.2], Z = [0, 0, 0, 0];
        for (let i = 0; i < 4; i++) o['basket' + i] = one ? [0, 0, 0, i ? 0 : 1.5, 0, 0] : [X[i], 0, Z[i], 1, 0.25, 0];
        for (let i = 0; i < 12; i++) {
          if (one) {
            const low = i < 7, a = low ? i * Math.PI / 3 : i * Math.PI * 2 / 5, r = i === 6 ? 0 : low ? 1.62 : 0.85;
            o['egg' + i] = [Math.sin(a) * r, low ? 1.25 : 2.3, Math.cos(a) * r, 1.4, 0, 0.12];
          } else {
            const k = i % 4, a = Math.floor(i / 4) * Math.PI * 2 / 3 + 0.4;
            o['egg' + i] = [X[k] + Math.sin(a) * 0.72, 1.12, Z[k] + Math.cos(a) * 0.72, 1.15, 0, 0.1];
          }
        }
        return o;
      },
      labels(st) { return st.step ? ['Stocks', 'Bonds', 'Real estate', 'Commodities'].map((h, i) => ({ x: [-7.2, -2.4, 2.4, 7.2][i], y: 0, z: 2.3, cls: 'base strong', html: h })) : []; },
      frame: () => ({ az: -0.1, el: 0.34, pad: { l: 0.04, r: 0.04, t: 0.03, b: 0.13 }, also: [[-9.4, 0, 2.2], [9.4, 0, 2.2], [0, 5.4, 0], [0, 0, 3]] })
    },
    swing: {
      full: { sd: 10 },
      N: [0, 0.5, -0.4, 0.9, -0.8, 0.3, 1, -0.9, -0.2, 0.8, -1, 0.6, 0.9, -0.7, 0.2, -0.9, 1, 0],
      model(st) {
        return { stacks: this.N.map((n, i) => ({ x: (i - 8.5) * 2.25, z: 0, runs: [[n * st.sd > 4 ? 'leaf' : n * st.sd < -4 ? 'mango' : 'pale', Math.max(1, Math.round(8 + i * 0.6 + n * st.sd * 0.7))]] })) };
      },
      frame: tall => ({ az: tall ? -0.4 : -0.2, el: 0.22, pad: { l: 0.05, r: 0.05, t: 0.05, b: 0.1 } })
    },
    caps: {
      full: {}, pace: 0.16,
      // [size, range, example, market value in billions, late December 2026]
      C: [['Micro-cap', 'under $250M', 'Red Robin', 0.15], ['Small-cap', '$250M to $2B', 'Krispy Kreme', 0.5], ['Mid-cap', '$2B to $10B', 'Columbia<br>Sportswear', 3.3], ['Large-cap', '$10B to $200B', 'Chipotle', 47], ['Mega-cap', '$200B and up', 'Apple', 5000]],
      // Phones: the four small ones stand in a row in front of the big one.
      at: i => isTall() ? (i < 4 ? [(i - 1.5) * 6.4, 12] : [0, -4]) : [[0, 6.6, 13.2, 20.2, 33][i], 2],
      model() { return { boxes: this.C.map((c, i) => { const s = Math.cbrt(c[3]) * 0.92, [x, z] = this.at(i); return { x, y: 0, z: z - s / 2, w: s, h: s, d: s, c: ['pale', 'pale', 'gold', 'gold', 'mango'][i] }; }) }; },
      labels() { return this.C.map((c, i) => ({ x: this.at(i)[0], y: 0, z: this.at(i)[1] + 0.8, cls: 'base trio', html: '<b>' + c[0] + '</b><span>' + c[1] + '</span><span class="dbl">' + c[2] + '</span>' })); },
      frame: tall => ({ fov: 14, az: tall ? 0.1 : 0.2, el: tall ? 0.42 : 0.24, pad: { l: 0.09, r: tall ? 0.09 : 0.03, t: 0.03, b: 0.2 } })
    },
    vehicles: {
      props: 'seesaw', full: {}, model: () => ({}),
      place(st) { return { plank: [0, 3, 0, 1, 0, st.step ? 0.2 : -0.2], foot: [0, 0, 0, 1, 0, 0] }; },
      labels(st) {
        const a = st.step ? 0.2 : -0.2, end = (x, up) => [x * Math.cos(a) - up * Math.sin(a), 3 + x * Math.sin(a) + up * Math.cos(a)];
        const l = end(-6.6, 3.5), r = end(6.6, 2.4);
        return [{ x: l[0], y: l[1], z: 0, cls: 'top', html: st.step ? 'Low safety<small>High risk</small>' : 'High safety<small>Low risk</small>' }, { x: r[0], y: r[1], z: 0, cls: 'top', html: st.step ? 'High return' : 'Low return' }];
      },
      frame: () => ({ az: -0.12, el: 0.16, pad: { l: 0.06, r: 0.06, t: 0.04, b: 0.06 }, also: [[-9.6, 0, 1], [9.6, 0, 1], [0, 10.4, 0]] })
    },
    sp500: {
      full: {},
      S: [['Technology', 35, 'Apple, NVIDIA'], ['Financials', 13, 'JPMorgan'], ['Health Care', 10, 'Eli Lilly'], ['Consumer Discretionary', 10, 'Amazon, Tesla'], ['Communi&shy;cation', 9, 'Alphabet, Meta'], ['Industrials', 8, 'Caterpillar'], ['Consumer Staples', 5, 'Costco'], ['Energy', 4, 'Exxon Mobil'], ['Utilities', 2, 'Duke Energy'], ['Real Estate', 2, 'Prologis'], ['Materials', 2, 'Linde']],
      // Phones: two rows.
      at: i => isTall() ? (i < 6 ? [(i - 2.5) * 3.7, -8] : [(i - 8) * 3.7, 6]) : [(i - 5) * 3.7, 0],
      model() { return { stacks: this.S.map((s, i) => ({ x: this.at(i)[0], z: this.at(i)[1], runs: [[i ? 'gold' : 'mango', s[1]]] })) }; },
      labels() { return this.S.map((s, i) => ({ x: this.at(i)[0], y: 0, z: this.at(i)[1] + 1.6, cls: 'base sector', html: '<b>$' + s[1] + '</b><span>' + s[0] + '</span><small>' + s[2] + '</small>' })); },
      frame: tall => ({ az: 0, el: tall ? 0.6 : 0.24, pad: { l: tall ? 0.09 : 0.04, r: tall ? 0.09 : 0.04, t: 0.03, b: tall ? 0.14 : 0.27 } }),
      delay: (s, i) => 0.1 + s * 0.08 + i * 0.02
    },
    fees: {
      full: { year: 20 },
      R: [0, 0.02, 0.5, 1, 1.5, 2, 2.5],
      model(st) {
        const all = Math.round(10 * Math.pow(1.1, st.year));
        return { stacks: this.R.map((r, i) => { const n = Math.round(after(r, st.year) / 1000); return { x: (i - 3) * (isTall() ? 5 : 7.4), z: 0, runs: [[i ? 'mango' : 'leaf', n], ['ash', all - n]] }; }) };
      },
      labels(st) {
        const all = after(0, st.year);
        return this.R.map((r, i) => ({ x: (i - 3) * (isTall() ? 5 : 7.4), y: 0, z: 1.8, cls: 'base trio', html: '<b>' + usd(after(r, st.year)) + '</b><span>' + (i ? r.toFixed(2) + '% fee' : 'No fee') + '</span><span class="dbl">' + (i && st.year ? '−' + usd(all - after(r, st.year)) : '&nbsp;') + '</span>' }));
      },
      frame: tall => ({ fov: 18, az: -0.1, el: tall ? 0.36 : 0.32, pad: { l: 0.06, r: 0.06, t: 0.03, b: 0.21 } })
    },
    emotions: {
      full: { i: 0 },
      model(st) {
        const h = i => Math.round(16 + 11 * Math.sin(i / 14 * Math.PI * 2)), x = i => (i - 7) * 2.7, on = Math.min(14, st.i);
        return { stacks: MOODS.map((m, i) => ({ x: x(i), z: 0, runs: [[i === on ? 'mango' : i > 3 && i < 11 ? 'silver' : 'pale', h(i)]] })), fruit: [x(on), h(on) * 0.24, 0, 0.95] };
      },
      labels(st) { return st.i > 14 ? [] : [{ x: (st.i - 7) * 2.7, y: 0, z: 1.8, cls: 'base on', html: MOODS[st.i][0] }]; },
      frame: tall => ({ az: -0.12, el: 0.18, pad: { l: tall ? 0.1 : 0.07, r: tall ? 0.12 : 0.07, t: 0.05, b: 0.13 }, also: [[-9, 10.5, 0]] })
    },
    reduce: {
      full: { step: 2 },
      M: [['100% stocks', ''], ['70% stocks', '30% bonds'], ['50% stocks', '50% bonds'], ['100% bonds', '']],
      V: [[[10.3, 8.4], [8.7, 6.1], [7.6, 4.8], [4.9, 4]], [[11, 1.3], [9.4, 1.3], [8.3, 1.6], [5.5, 2.6]]],
      model(st) {
        // Coins are 0.25% each. The full state holds the taller of the two pictures.
        const n = (k, j) => Math.round((st.step > 1 ? Math.max(this.V[0][k][j], this.V[1][k][j]) : this.V[st.step][k][j]) * 4), stacks = [];
        this.M.forEach((m, k) => [0, 1].forEach(j => stacks.push({ x: (k - 1.5) * 7 + (j ? 1.15 : -1.15), z: 0, runs: [[j ? 'silver' : 'mango', n(k, j)]] })));
        return { stacks };
      },
      labels(st) {
        const v = this.V[st.step];
        return this.M.map((m, k) => ({ x: (k - 1.5) * 7, y: 0, z: 1.8, cls: 'base trio', html: '<b>' + m[0] + '</b><span>' + (m[1] || '&nbsp;') + '</span>' }))
          .concat(...this.M.map((m, k) => [0, 1].map(j => ({ x: (k - 1.5) * 7 + (j ? 1.15 : -1.15), y: v[k][j] * 4 * 0.24 + 0.5, z: 0, cls: 'top', html: v[k][j].toFixed(1) + '%' }))));
      },
      frame: () => ({ az: 0, el: 0.18, pad: { l: 0.06, r: 0.06, t: 0.09, b: 0.17 } })
    },
    // One fund: many stacks of different sizes, standing together.
    benefits: {
      full: {},
      model() {
        const stacks = [];
        for (let i = 0; i < 36; i++) stacks.push({ x: (i % 6 - 2.5) * 2.3, z: (Math.floor(i / 6) - 2.5) * 2.3, runs: [[['mango', 'gold', 'pale', 'leaf', 'silver', 'gold', 'mango'][i * 11 % 7], 4 + i * 17 % 19]] });
        return { stacks };
      },
      frame: () => ({ az: 0.62, el: 0.42, pad: { l: 0.04, r: 0.06, t: 0.05, b: 0.05 } }),
      delay: (s, i) => 0.1 + s * 0.03 + i * 0.02
    },
    // 500 coins, one for each company in the S&P 500.
    index: {
      full: {},
      model() {
        const stacks = [];
        for (let i = 0; i < 500; i++) stacks.push({ x: (i % 20 - 9.5) * 2.2, z: (Math.floor(i / 20) - 12) * 2.2, runs: [[i % 7 === 3 ? 'mango' : i % 11 === 5 ? 'leaf' : 'gold', 1]] });
        return { stacks };
      },
      frame: () => ({ az: 0.5, el: 0.62, pad: { l: 0.03, r: 0.03, t: 0.04, b: 0.04 } }),
      delay: s => 0.1 + (s % 20 + Math.floor(s / 20)) * 0.03
    },
    longterm: {
      full: {}, model: () => ({}),
      L: [['small', 'Small stocks', '10.9%', 'mango'], ['large', 'Large stocks', '10.1%', 'gold'], ['bonds', 'Government bonds', '4.9%', 'sky'], ['bills', 'Treasury bills', '3.3%', 'leaf']],
      py: v => (Math.log10(v) + 0.75) * 3.3,
      ribbons() { return this.L.map(([k, , , c], j) => ({ pts: D.SBBI[k].map((v, i) => [i / 100 * 42 - 21, this.py(v)]), z: j * 3.6 - 5.4, d: 2.6, c })); },
      labels() {
        return this.L.map(([k, n, r], j) => ({ x: 22.4, y: this.py(D.SBBI[k][100]) + [0.9, 0, 0, -1.2][j], z: j * 3.6 - 5.4, cls: 'right', html: '<b>' + usd(D.SBBI[k][100]) + '</b><span>' + n + '</span>' }))
          .concat([1926, 1946, 1966, 1986, 2006].map(y => ({ x: (y - 1926) / 100 * 42 - 21, y: 0, z: 7.2, cls: 'base', html: y })));
      },
      frame: tall => ({ fov: 14, az: tall ? -0.45 : -0.3, el: 0.22, pad: { l: 0.04, r: tall ? 0.36 : 0.24, t: 0.06, b: 0.1 }, also: [[-21, 0, 7], [21, 0, 7], [21, 18.2, -5.4], [-21, 0, -7]] })
    },
    years: {
      full: {}, floor: -8.6, pace: 0.018,
      model(st) {
        return { boxes: D.SP.map((v, i) => {
          const y = 1970 + i, h = Math.max(0.12, Math.abs(v) * 0.21), up = v > 0, focus = st.step === 1 ? y >= 2000 && y <= 2002 : true;
          return { x: (i - 27.5) * 1.12, y: up ? 0 : -h, z: 0, w: 0.9, h, d: 3.4, up, c: st.year === y && !(st.step === 1 && focus) ? 'mango' : up ? (focus ? 'leaf' : 'leafpale') : (focus ? 'red' : 'redpale') };
        }) };
      },
      labels: () => [1970, 1980, 1990, 2000, 2010, 2020].map(y => ({ x: (y - 1997.5) * 1.12, y: -8.4, z: 1.7, cls: 'base', html: y })),
      frame: tall => ({ fov: 14, az: tall ? -0.4 : -0.2, el: 0.17, pad: { l: 0.05, r: 0.05, t: 0.04, b: 0.09 }, also: [[-31, -8.4, 1.7], [31, -8.4, 1.7]] })
    }
  };

  /* ---------- Flat drawing, for browsers without 3D ---------- */
  function flat(o) {
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    const TH = 0.24, C = { gold: ['#FFB52E', '#D98A08'], pale: ['#FFDC96', '#E0B45C'], mango: ['#FF9000', '#CF6A00'], leaf: ['#79BF1F', '#558D0E'], silver: ['#EFECE4', '#BDB8AC'], ash: ['#A39B8B', '#7D7566'] };
    const B = { pale: '#FFD992', gold: '#FFB92E', mango: '#FF9000', leaf: '#79BF1F', leafpale: '#CFE3B4', red: '#D9432B', redpale: '#EDB3A6', haze: '#FFFDF6', sky: '#4E9BD1', line: '#5C7F63' };
    const shade = (hex, k) => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * k)).join() + ')';
    const img = new Image(); img.alt = ''; img.className = 'baked';
    let viz, view, state, W, H, k, ox, oy, A, E;
    const raw = (x, y, z) => { const f = Math.sin(E), d = x * Math.sin(A) + z * Math.cos(A); return [x * Math.cos(A) - z * Math.sin(A), d * f - y * Math.cos(E), d]; };
    const project = (x, y, z) => { const p = raw(x, y, z); return [ox + p[0] * k, oy + p[1] * k]; };
    function draw() {
      // Slides built from modeled objects use a still of the 3D scene, labels included.
      canvas.hidden = !!viz.props;
      view.classList.toggle('still', !!viz.props);
      if (viz.props) { img.src = 'images/millionaire-deck/' + slides[cur].id + '-' + (state.step || 0) + (o.isTall() ? '-tall' : '') + '.webp'; if (img.parentNode !== view) view.prepend(img); return; }
      const ratio = Math.min(devicePixelRatio || 1, 2) * o.scale();
      W = view.clientWidth; H = view.clientHeight;
      canvas.width = W * ratio; canvas.height = H * ratio;
      const f = viz.frame(o.isTall()), pad = Object.assign({ l: .04, r: .04, t: .05, b: .1 }, f.pad);
      A = f.az; E = f.el;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      const see = (x, y, z) => { const p = raw(x, y, z); x0 = Math.min(x0, p[0] - 1); x1 = Math.max(x1, p[0] + 1); y0 = Math.min(y0, p[1] - .3); y1 = Math.max(y1, p[1] + .3); };
      const full = viz.model(viz.full);
      (full.boxes || []).forEach(b => [-1, 1].forEach(i => [-1, 1].forEach(j => { const p = raw(b.x + i * b.w / 2, b.y, b.z + j * b.d / 2), q = raw(b.x + i * b.w / 2, b.y + b.h, b.z + j * b.d / 2); [p, q].forEach(c => { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); }); })));
      (full.stacks || []).forEach(s => { see(s.x, 0, s.z); see(s.x, sum(s.runs.map(r => r[1])) * TH, s.z); });
      (f.also || []).forEach(p => see(...p));
      const w = W * (1 - pad.l - pad.r), h = H * (1 - pad.t - pad.b);
      k = Math.min(w / (x1 - x0), h / (y1 - y0));
      ox = W * pad.l + w / 2 - (x0 + x1) / 2 * k; oy = H * pad.t + h / 2 - (y0 + y1) / 2 * k;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, W, H);
      const m = viz.model(state), ry = Math.sin(E) * k * .98, rx = k * .98;
      const poly = (pts, fill) => { g.fillStyle = g.strokeStyle = fill; g.lineWidth = 0.6; g.beginPath(); pts.forEach((p, i) => { const q = project(...p); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); g.stroke(); };
      (m.boxes || []).slice().sort((a, b) => raw(a.x, 0, a.z)[2] - raw(b.x, 0, b.z)[2]).forEach(b => {
        const c = B[b.c], l = b.x - b.w / 2, q = b.x + b.w / 2, f = b.z + b.d / 2, k2 = b.z - b.d / 2, t = b.y + b.h, side = A > 0 ? q : l;
        poly([[side, b.y, f], [side, b.y, k2], [side, t, k2], [side, t, f]], shade(c, 0.72));
        poly([[l, b.y, f], [q, b.y, f], [q, t, f], [l, t, f]], shade(c, 0.88));
        poly([[l, t, f], [q, t, f], [q, t, k2], [l, t, k2]], c);
      });
      (viz.ribbons ? viz.ribbons() : []).forEach((r, ri) => {
        const f = r.z + r.d / 2, b = r.z - r.d / 2, c = B[viz.tint ? viz.tint(ri, state) : r.c];
        for (let i = 1; i < r.pts.length; i++) { const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i]; poly([[x0, y0, f], [x1, y1, f], [x1, y1, b], [x0, y0, b]], y1 >= y0 ? c : shade(c, 0.8)); }
        poly([[r.pts[0][0], 0, f], ...r.pts.map(p => [p[0], p[1], f]), [r.pts[r.pts.length - 1][0], 0, f]], shade(c, 0.86));
      });
      (m.stacks || []).slice().sort((a, b) => raw(a.x, 0, a.z)[2] - raw(b.x, 0, b.z)[2]).forEach(s => {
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
        const p = project(m.fruit[0], m.fruit[1] + 1.2 * m.fruit[3], m.fruit[2]), r = k * m.fruit[3];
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
      resize() { if (viz) draw(); }, tick() { }, drag() { }, rest() { viz = null; }, destroy() { canvas.remove(); img.remove(); }, settled: () => true
    };
  }

  /* ---------- Slides ---------- */
  const slides = $$('#stage > section').map(el => ({ el, id: el.id, bg: el.dataset.bg, dark: 'dark' in el.dataset, steps: +(el.dataset.steps || 1), viz: VIZ[el.id], view: $('.view', el) }));
  const state = { cover: {}, compound: { step: 0 }, rule: { year: 0, rate: 6 }, power: { age: 15 }, race: { age: 19 }, assets: {}, risk: { step: 0 }, dow: { year: 2026 }, bull: { i: -1 }, diversify: { step: 0 }, swing: { sd: 1 }, caps: {}, vehicles: { step: 0 }, sp500: {}, fees: { year: 0 }, emotions: { i: 0 }, reduce: { step: 0 }, longterm: {}, years: { step: 0, year: 2008 }, benefits: {}, index: {} };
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

  /* A slider with a readout: keeps the number, its spoken label and the drawing in step. */
  function dial(id, key, say) {
    const r = $('#' + id + ' .bar input');
    const set = (v, how) => { state[id][key] = v; r.value = v; paint(r); r.setAttribute('aria-valuetext', say(v)); draw(how); };
    r.addEventListener('input', () => { stop(); set(+r.value, 'drop'); });
    return set;
  }
  const signed = (v, d) => (v < 0 ? '−' : '+') + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 1 : d }) + '%';

  const setDow = dial('dow', 'year', v => {
    // Levels before 2016 are read off a chart, so they are rounded, apart from the 1929 high and 1932 low.
    const x = dowAt(dowX(v)), known = v >= 2016 || v === 1929 || v === 1932, n = (known ? Math.round(x) : +x.toPrecision(2)).toLocaleString('en-US');
    $('#dowYear').textContent = v + (v === 2026 ? ', December 24' : known ? '' : ', about'); $('#dowSum').textContent = n;
    return v + ', the Dow at ' + n;
  });
  $('#bull .bar input').addEventListener('input', e => { step = +e.target.value < 0 ? 0 : 1; chrome(); });
  const setBull = dial('bull', 'i', v => {
    $('#bull .means').hidden = v >= 0; $('#bull .read').hidden = v < 0;
    if (v < 0) return 'All of them';
    const [when, dur, ret, ann] = CYCLES[v], up = ret > 0, long = dur < 1 ? +(dur * 12).toFixed(1) + ' months' : dur + ' years';
    $('#bullWhen').textContent = when;
    $('#bullKind').textContent = up ? 'Bull market' : 'Bear market';
    $('#bullRet').textContent = signed(ret);
    $('#bullLong').textContent = long + (ann ? ', ' + signed(ann) + ' a year' : '');
    $('#bull .read').classList.toggle('down', !up);
    return when + ', ' + (up ? 'bull' : 'bear') + ' market, ' + signed(ret);
  });
  const setSwing = dial('swing', 'sd', v => v < 4 ? 'Low' : v < 8 ? 'Medium' : 'High');
  const setFees = dial('fees', 'year', v => { $('#feesYear').textContent = 'Year ' + v; return 'Year ' + v; });
  const setMood = dial('emotions', 'i', v => {
    const [n, q] = MOODS[v];
    $('#moodName').textContent = n; $('#moodSay').textContent = q;
    const top = v === 3 || v === 4, low = v === 10 || v === 11;
    $('#moodNote').textContent = top ? 'Market is up. Successful investors recognize this is the point of MAXIMUM FINANCIAL RISK.' : low ? 'Market is down. Successful investors recognize this is the point of MAXIMUM FINANCIAL OPPORTUNITY.' : '';
    return n;
  });
  const setYear = dial('years', 'year', v => { const r = D.SP[v - 1970]; $('#yearPick').textContent = v + ': ' + signed(r); return v + ', ' + signed(r); });
  const setStep = (id, n, how) => { state[id].step = n; draw(how); };
  $('#feesPlay').addEventListener('click', () => { step = 1; chrome(); play(0, 20, 1, 6000, y => setFees(y, 'drop')); });
  $$('#periods button').forEach((b, i) => b.addEventListener('click', () => { step = i; STEP.reduce(i, 'drop'); chrome(); }));

  /* Chasing sector performance: buy last year's winner, every year. */
  (function () {
    const short = { 'Consumer Discretionary': 'Cons. disc.', 'Consumer Staples': 'Staples', 'Health Care': 'Health', Technology: 'Tech', 'Real Estate': 'Real estate', Communication: 'Comms' };
    const f = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
    const at = D.SECTORS.length - 10;
    $('#quilt').innerHTML = D.SECTORS.slice(at).map(([y, rows], k) => {
      const last = D.SECTORS[at + k - 1][1][0][0];
      return '<div><b>' + (y === '2026' ? '2026*' : y) + '</b>' + rows.map(([n, v], i) => '<p class="' + (n === 'S&P 500' ? 'sp' : n === last ? 'then' : i ? '' : 'won') + (i === 0 && n === last ? ' won' : '') + '"><span>' + (short[n] || n).replace('&', '&amp;') + '</span><span>' + f(v) + '</span></p>').join('') + '</div>';
    }).join('');
    // $10,000 that always buys last year's winner, next to $10,000 left in the S&P 500, before and after the end of 2017.
    const sums = [[10000, 10000], [10000, 10000]];
    $('#chase').innerHTML = D.SECTORS.slice(1).map(([y, rows], k) => {
      const [w, v] = D.SECTORS[k][1][0], now = rows.find(r => r[0] === w)[1], sp = rows.find(r => r[0] === 'S&P 500')[1], s = sums[y < 2018 ? 0 : 1];
      s[0] *= 1 + now / 100; s[1] *= 1 + sp / 100;
      return '<tr class="' + (now > sp ? 'beat' : '') + '"><td>' + D.SECTORS[k][0] + '</td><td>' + (short[w] || w) + ' ' + f(v) + '</td><td>' + f(now) + '</td><td>' + f(sp) + '</td></tr>';
    }).join('');
    $$('#chaseSums > div').forEach((d, i) => $$('dd', d).forEach((e, j) => { e.innerHTML = '<b>' + usd(sums[i][j]) + '</b> ' + ['chasing the winner', 'holding the S&amp;P 500'][j]; }));
  })();

  // Lists that light up one part per step.
  const lit = id => { const parts = $$('#' + id + ' [data-part]'); return n => parts.forEach((p, i) => { p.classList.toggle('lit', i === n); p.classList.toggle('past', i < n); }); };
  const litFind = lit('find'), litErrors = lit('errors');
  const asks = $$('#ira .q'), answers = $$('#ira .a');
  function setIra(n) { asks.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); answers.forEach((p, i) => { p.hidden = i !== n; }); }
  asks.forEach((b, i) => b.addEventListener('click', () => { step = i; setIra(i); chrome(); }));

  // What pressing "next" does inside each slide. `how` is 'drop' to animate or 'instant'.
  const STEP = {
    compound: (n, how) => setCompound(n, how),
    rule(n, how) { if (!n) { stop(); setRule({ year: 0 }, how); } else if (how === 'instant') setRule({ year: 48 }, how); else play(0, 48, 6, 7200, y => setRule({ year: y }, 'drop')); },
    power: (n, how) => setPower([15, 25, 35][n], how),
    race(n, how) { if (!n) { stop(); setRace(19, how); } else if (how === 'instant') setRace(65, how); else play(19, 65, 1, 11000, a => setRace(a, 'drop')); },
    fund: n => setFund(n),
    risk: (n, how) => setStep('risk', n, how),
    dow: (n, how) => setDow([2026, 1929, 1932][n], how),
    bull: (n, how) => setBull(n ? 30 : -1, how),
    diversify: (n, how) => setStep('diversify', n, how),
    swing: (n, how) => setSwing([1, 10][n], how),
    vehicles: (n, how) => setStep('vehicles', n, how),
    find: n => litFind(n),
    errors: n => litErrors(n),
    fees(n, how) { if (!n) { stop(); setFees(0, how); } else if (how === 'instant') setFees(20, how); else play(0, 20, 1, 6000, y => setFees(y, 'drop')); },
    emotions(n, how) { const to = [0, 3, 11, 14, 14][n], from = state.emotions.i; if (how === 'instant' || to <= from) { stop(); setMood(to, how); } else play(from, to, 1, (to - from) * 900, i => setMood(i, 'drop')); },
    reduce(n, how) { $$('#periods button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); setStep('reduce', n, how); },
    years(n, how) { state.years.step = n; setYear(n ? 2002 : 2008, how); },
    ira: n => setIra(n),
    sectors() { }
  };

  /* ---------- Moving around ---------- */
  const menu = $('#menu');
  $('#menuList').innerHTML = slides.reduce((h, s, i) => {
    const part = s.el.dataset.chapter;
    return h + (part ? (i ? '</ol></section>' : '') + '<section><h2>' + part + '</h2><ol>' : '') + '<li><button type="button" value="' + i + '"><span>' + (i + 1) + '</span>' + ($('h1, h2', s.el).textContent) + '</button></li>';
  }, '') + '</ol></section>';
  const jumps = $$('#menuList button');
  jumps.forEach((b, i) => b.addEventListener('click', () => { menu.close(); show(i); }));
  menu.addEventListener('click', e => { if (e.target === menu) menu.close(); });
  const prev = $('#prev'), next = $('#next'), full = $('#full'), count = $('#count'), dots = $('#dots');
  function chrome() {
    const s = slides[cur];
    count.textContent = (cur + 1) + ' / ' + slides.length;
    $$('[data-at]', s.el).forEach(e => { e.hidden = !e.dataset.at.split(' ').includes(String(step)); });
    jumps.forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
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

  function fit() {
    const w = innerWidth, h = innerHeight, tall = w < h * 0.85, fs = isFs();
    const turned = root.classList.contains('tall') !== tall;
    root.classList.toggle('tall', tall);
    root.classList.toggle('fs', fs);
    full.setAttribute('aria-label', fs ? 'Exit full screen' : 'Full screen');
    const sw = tall ? 1080 : 1920, sh = tall ? 1780 : 1080, small = Math.min(w / 1920, h / 1080) < 0.5, room = tall ? h - 64 : small ? h - 44 : h;   // small slides keep clear of the buttons
    scale = Math.min(w / sw, room / sh);
    root.style.setProperty('--k', scale);
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    stage.style.transform = 'translate(' + (w - sw * scale) / 2 + 'px,' + (room - sh * scale) / 2 + 'px) scale(' + scale + ')';
    const s = slides[cur];
    if (gfx && s && s.viz) { if (turned && s.viz.ribbons) gfx.show(s.viz, s.view, Object.assign({}, state[s.id]), 'instant'); else gfx.resize(); }
  }

  /* Full screen uses the browser's own mode where it exists. Where it does not (iPhone Safari)
     there is nothing to do: the deck already fills the window. Inside education.html the page
     around the deck does it, so its buttons and ours always agree. */
  let host = null;
  try { if (frameElement && frameElement.dataset.deck !== undefined) host = frameElement; } catch (e) { /* another site's page */ }
  function isFs() { return host ? host.dataset.deck === 'full' : !!(document.fullscreenElement || document.webkitFullscreenElement); }
  if (!host && !(root.requestFullscreen || root.webkitRequestFullscreen)) full.hidden = true;
  function toggleFull() {
    if (host) { host.dispatchEvent(new Event('deckfull')); return; }
    if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(() => {}); }
  }
  let idle;
  function wake() { root.classList.remove('idle'); clearTimeout(idle); if (isFs()) idle = setTimeout(() => root.classList.add('idle'), 2500); }

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  full.addEventListener('click', toggleFull);
  $('#count').addEventListener('click', () => { menu.showModal(); const b = jumps[cur]; b.focus(); b.scrollIntoView({ block: 'nearest' }); });
  $('#menuClose').addEventListener('click', () => menu.close());
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.addEventListener(e, () => { fit(); wake(); }));
  document.addEventListener('pointermove', wake);
  addEventListener('resize', () => { fit(); if (host) wake(); });
  addEventListener('hashchange', () => show((parseInt(location.hash.slice(1), 10) || 1) - 1));

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || menu.open) return;
    const range = e.target.type === 'range', button = e.target.tagName === 'BUTTON', k = e.key;
    // Clickers send Page Up and Page Down, so those always change the slide. A slider reached
    // with the Tab key keeps its own arrow keys.
    if (k === 'PageDown' || (!range && (k === 'ArrowRight' || k === 'ArrowDown')) || (k === ' ' && !button && !range)) { e.preventDefault(); if (e.shiftKey) show(cur + 1); else go(1); }
    else if (k === 'PageUp' || (!range && (k === 'ArrowLeft' || k === 'ArrowUp'))) { e.preventDefault(); if (e.shiftKey) show(cur - 1); else go(-1); }
    else if (!range && k === 'Home') show(0);
    else if (!range && k === 'End') show(slides.length - 1);
    else if (k === 'm' || k === 'M') $('#count').click();
    else if ((k === 'f' || k === 'F') && !full.hidden) toggleFull();
    else if (k === 'Escape' && host && isFs()) toggleFull();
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
  else import('./millionaire-deck-3d.js?v=3').then(m => start(m.create(shared), reduce ? 'instant' : 'drop')).catch(useFlat);
  (function loop(ts) { if (run) run(performance.now()); if (gfx) gfx.tick(ts || 0); requestAnimationFrame(loop); })();
  window.__deck = { slides, settled: () => !run && !!gfx && gfx.settled(), show, go };   // for screenshots and tests
})();
