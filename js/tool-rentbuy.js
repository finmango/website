/* Rent or buy: who ends up with more money after the years you plan to stay. */
(function () {
  const { $, usd, about, text, wire, picked } = FMTool;
  const num = (id) => parseFloat($(id).value.replace(/,/g, '')) || 0, YEARS = 30;
  // Federal tax figures for 2027. The state and local tax cap falls back to $10,000 in 2030 under current law.
  const STANDARD = { single: 16600, married: 33200 }, saltCap = (year) => (year < 2030 ? 40800 : 10000), START = 2027;

  function run(s) {
    const r = s.rate / 12, n = s.term * 12, loan0 = s.price * (1 - s.down), pi = r ? loan0 * r / (1 - Math.pow(1 + r, -n)) : loan0 / n, cash = s.price * (s.down + s.closing), grow = 1 + s.invest / 12;
    let loan = loan0, value = s.price, rent = s.rent, side = 0, saved = cash; const years = []; let first;
    for (let y = 1; y <= YEARS; y++) {
      const tax = value * s.tax / 12, fix = value * s.fix / 12, ins = s.ins / 12, open = loan; let interest = 0; const owed = [];
      for (let m = 0; m < 12; m++) { const i = loan * r, p = Math.min(loan, pi - i); owed.push(loan > 0.5 ? i + p : 0); interest += i; loan = Math.max(0, loan - p); }
      const deduct = interest + Math.min(tax * 12, saltCap(START + y - 1)), back = Math.max(0, deduct - STANDARD[s.filing]) * s.bracket / 12;
      if (y === 1) first = { pi, tax, ins, fix, hoa: s.hoa, back, buy: pi + tax + ins + fix + s.hoa - back, rent: rent + s.rentIns, open };
      for (let m = 0; m < 12; m++) {
        const gap = rent + s.rentIns - (owed[m] + tax + fix + ins + s.hoa - back);
        if (gap > 0) side += gap * s.keep; else saved -= gap * s.keep;
        side *= grow; saved *= grow;
      }
      value *= 1 + s.rise; rent *= 1 + s.rentRise;
      years.push({ buy: value * (1 - s.selling) - loan + side, rent: saved });
    }
    return { years, first, cash };
  }
  window.FMRentBuy = run;

  function draw() {
    const s = { price: num('price'), rent: num('rent'), stay: num('stay'), down: num('down') / 100, rate: num('rate') / 100, term: Number(picked('term')), closing: num('closing') / 100, selling: num('selling') / 100, tax: num('tax') / 100, fix: num('fix') / 100, hoa: num('hoa'), ins: num('ins'), rentIns: num('rentIns'), rentRise: num('rentRise') / 100, rise: num('rise') / 100, invest: num('invest') / 100, bracket: num('bracket') / 100, filing: $('filing').value, keep: num('keep') / 100 };
    text('price-out', usd(s.price)); text('rent-out', usd(s.rent)); text('stay-out', s.stay + (s.stay === 1 ? ' year' : ' years')); text('down-out', num('down') + '%'); text('rate-out', num('rate').toFixed(2) + '%');
    const { years, first, cash } = run(s), end = years[s.stay - 1], gap = end.buy - end.rent, buy = gap > 0, yrs = s.stay + (s.stay === 1 ? ' year' : ' years');
    text('verdict', Math.abs(gap) < 2000 ? 'It’s a tie after ' + yrs + '.' : (buy ? 'Buy. ' : 'Rent. ') + 'After ' + yrs + ' you’d be about ' + about(Math.abs(gap)) + ' ahead.');
    const turn = years.findIndex((y) => y.buy >= y.rent) + 1;
    text('turn-v', turn ? 'Year ' + turn : 'Never'); text('turn-p', turn === 1 ? 'Buying is ahead from the start, even after you pay to sell.' : turn ? 'Stay less than that and renting leaves you with more.' : 'Not within 30 years, with these numbers.');
    const d = first.buy - first.rent; text('month-v', usd(Math.abs(d))); text('month-p', Math.abs(d) < 5 ? 'They cost about the same at first.' : (d > 0 ? 'Buying' : 'Renting') + ' costs this much more each month in the first year.');
    text('cash-v', about(cash)); text('cash-p', usd(s.price * s.down) + ' down and ' + usd(s.price * s.closing) + ' in closing costs.');
    const row = (n, v) => '<tr><th scope="row">' + n + '</th><td>' + v + '</td></tr>', f = first;
    $('bill-buy').innerHTML = row('Mortgage', usd(f.pi)) + row('Property tax', usd(f.tax)) + row('Repairs and upkeep', usd(f.fix)) + row('Home insurance', usd(f.ins)) + (f.hoa ? row('HOA dues', usd(f.hoa)) : '') + (f.back >= 1 ? row('Back at tax time', '\u2212' + usd(f.back)) : '') + '<tr class="sum"><th scope="row">Buying</th><td>' + usd(f.buy) + '</td></tr>';
    $('bill-rent').innerHTML = row('Rent', usd(s.rent)) + row('Renter’s insurance', usd(s.rentIns)) + '<tr class="sum"><th scope="row">Renting</th><td>' + usd(f.rent) + '</td></tr>';
    // Chart
    const all = years.flatMap((y) => [y.buy, y.rent]), top = Math.max(...all, 1), low = Math.min(0, ...all), X = (i) => (i / (YEARS - 1) * 100).toFixed(2), Y = (v) => (100 - (v - low) / (top - low) * 100).toFixed(2);
    const path = (k) => 'M' + years.map((y, i) => X(i) + ' ' + Y(y[k])).join('L'), last = years[YEARS - 1];
    let yb = Number(Y(last.buy)), yr = Number(Y(last.rent)); const apart = 5200 / $('race').clientHeight; if (Math.abs(yb - yr) < apart) { const mid = (yb + yr) / 2, up = last.buy >= last.rent ? -1 : 1; yb = mid + up * apart / 2; yr = mid - up * apart / 2; }
    $('race').innerHTML = '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 ' + Y(0) + 'H100" stroke="#D5D0C5" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="' + path('rent') + '" fill="none" stroke="#1E1B16" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="' + path('buy') + '" fill="none" stroke="#F39B3C" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>'
      + '<span class="stay" style="left:' + X(s.stay - 1) + '%"><em>' + (s.stay === 1 ? 'Year 1' : 'Year ' + s.stay) + '</em></span>'
      + '<span class="name" style="top:' + yb + '%">Buying<br>' + short(last.buy) + '</span><span class="name" style="top:' + yr + '%">Renting<br>' + short(last.rent) + '</span>'
      + [1, 10, 20, 30].map((y) => '<span style="top:100%;left:' + X(y - 1) + '%;margin-top:10px;transform:translateX(' + (y === 1 ? '0' : y === 30 ? '-100%' : '-50%') + ')">' + (y === 1 ? 'Year 1' : y) + '</span>').join('');
    $('race').setAttribute('aria-label', 'What you’d have over 30 years. After ' + yrs + ', buying leaves you with ' + about(end.buy) + ' and renting with ' + about(end.rent) + '. After 30 years, ' + about(last.buy) + ' and ' + about(last.rent) + '.');
  }
  const short = (v) => (Math.abs(v) >= 1e6 ? (v < 0 ? '\u2212' : '') + '$' + (Math.abs(v) / 1e6).toFixed(1) + 'M' : (v < 0 ? '\u2212' : '') + '$' + Math.round(Math.abs(v) / 1000) + 'K');
  wire(document.querySelector('.tool'), draw);
  draw();
})();
