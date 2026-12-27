/* Check your financial health: can you pay for today, handle a surprise, and plan for tomorrow? */
(function () {
  const { $, usd, text, wire } = FMTool, S = window.FMScores;
  const FIELDS = ['bring', 'rent', 'rest', 'save', 'card'];
  const rows = typeof DASHBOARD_DATA === 'undefined' ? [] : Object.values(DASHBOARD_DATA.states).map((s) => ({ a: s.abbr, n: S.stateName(s), rent: (s.fmr_2br || {}).value, burden: (s.rent_burden || {}).value })).sort((x, y) => x.n.localeCompare(y.n));
  rows.forEach((r) => $('where').add(new Option(r.n, r.a)));
  if (rows.length) $('where').value = 'OH'; else $('where').closest('.q').hidden = true;

  function draw() {
    const s = {}; FIELDS.forEach((f) => { const el = $(f); s[f] = Number(el.value); text(f + '-out', usd(s[f]) + (el.value === el.max ? '+' : '')); });
    const left = s.bring - s.rent - s.rest, bills = s.rent + s.rest, days = Math.floor(s.save / (bills / 30.4)), fee = s.card * 0.22 / 12;
    const long = days < 90 ? days + (days === 1 ? ' day' : ' days') : days < 720 ? Math.round(days / 30.4) + ' months' : 'over ' + Math.floor(days / 365) + ' years';
    const today = left >= 0, surprise = s.save >= 500, tomorrow = left >= 25 && s.card === 0, grown = left * (Math.pow(1.005, 360) - 1) / 0.005;
    const checks = [
      [today, left > 0 ? 'You have ' + usd(left) + ' left after bills each month.' : left === 0 ? 'It all goes out, with nothing left over.' : 'You’re ' + usd(-left) + ' short each month.'],
      [surprise, surprise ? 'Your savings would cover a $500 repair, or ' + long + ' with no pay.' : s.save === 0 ? 'A $500 repair would go straight on a card.' : 'Your ' + usd(s.save) + ' won’t cover a $500 repair.'],
      [tomorrow, tomorrow ? usd(left) + ' a month could grow to about ' + usd(Math.round(grown / 1000) * 1000) + ' in 30 years.' : s.card > 0 ? 'Your cards cost you about ' + usd(fee) + ' a month in interest.' : 'There’s nothing left to put away yet.']
    ];
    checks.forEach(([ok, note], i) => { $('c' + i).className = 'check ' + (ok ? 'yes' : 'no'); text('n' + i, note); text('a' + i, ok ? 'Yes' : 'Not yet'); });
    text('verdict', !today ? 'You’re ' + usd(-left) + ' short every month.' : !surprise ? 'You’re steady, until something breaks.' : s.card > 0 ? 'You’re steady. The cards are holding you back.' : !tomorrow ? 'You’re steady, with nothing to spare.' : 'You’re financially healthy.');

    const moves = [], months = (n) => (n === 1 ? '1 month' : n + ' months');
    const cards = { t: 'Clear the cards', d: 'That’s what 22% interest takes from you each month.', v: '+' + usd(fee) };
    if (!today) moves.push({ t: '<a href="food-assistance-calculator.html">Check for food help</a>', d: 'If you qualify, it frees up cash for rent.', v: 'Free' });
    if (today && !surprise && left > 0) moves.push({ t: 'Save $500 first', d: 'It keeps the next repair off a card.', v: months(Math.ceil((500 - s.save) / left)) });
    if (tomorrow) { moves.push({ t: 'Put it away on autopilot', d: 'Move what’s left the day you get paid.', v: usd(left) }); if (surprise && s.save < bills * 3) moves.push({ t: 'Save three months of bills', d: 'You’re ' + usd(bills * 3 - s.save) + ' away.', v: months(Math.ceil((bills * 3 - s.save) / left)) }); }
    if (today && surprise && s.card > 0) moves.push(cards);
    if (s.rent >= 400) moves.push({ t: 'Split the rent', d: 'One roommate, half the rent each.', v: '+' + usd(s.rent / 2) });
    if (s.card > 0 && !moves.includes(cards)) moves.push(cards);
    moves.push({ t: 'Trim a tenth', d: 'Of everything else you spend.', v: '+' + usd(s.rest / 10) });
    $('moves').innerHTML = moves.slice(0, 3).map((m) => '<li><span><strong>' + m.t + '</strong><span>' + m.d + '</span></span><b>' + m.v + '</b></li>').join('');

    const r = rows.find((x) => x.a === $('where').value); if (!r) return;
    const place = r.a === 'DC' ? 'the District' : r.n;
    if (r.rent) text('sys1', 'A modest two\u2011bedroom in ' + place + ' costs ' + usd(r.rent) + ' a month. It takes a job paying $' + (r.rent * 12 / 0.3 / 2080).toFixed(2) + ' an hour to afford one.');
    if (r.burden) text('sys2', 'Half of renters in ' + place + ' put at least ' + r.burden.toFixed(1) + '% of their income into rent. You can’t coupon your way out of that.');
    $('to-baro').href = 'barometer.html?state=' + r.a;
  }
  wire(document.querySelector('.tool'), draw);
  draw();
})();
