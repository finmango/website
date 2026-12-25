/* The real cost of a home: every monthly bill, not only the loan. */
(function () {
  const { $, usd, about, text, wire, picked, span } = FMTool;
  const TAX = 0.012, PMI = 0.007, CLOSING = 0.03, LIMIT = 0.28;
  const TYPES = { house: { hoa: 0, ins: 0.0035, price: 1 }, town: { hoa: 225, ins: 0.0028, price: 0.88 }, condo: { hoa: 425, ins: 0.0022, price: 0.78 } };
  // Typical prices, in thousands. 2024-25 estimates.
  const PRICE = { AL: 230, AK: 370, AZ: 425, AR: 210, CA: 785, CO: 560, CT: 390, DE: 375, DC: 620, FL: 395, GA: 330, HI: 830, ID: 465, IL: 265, IN: 245, IA: 230, KS: 230, KY: 220, LA: 245, ME: 380, MD: 430, MA: 640, MI: 245, MN: 340, MS: 195, MO: 250, MT: 470, NE: 260, NV: 450, NH: 465, NJ: 525, NM: 310, NY: 485, NC: 330, ND: 260, OH: 230, OK: 210, OR: 495, PA: 260, RI: 470, SC: 300, SD: 300, TN: 340, TX: 305, UT: 525, VT: 390, VA: 400, WA: 605, WV: 175, WI: 290, WY: 340 };
  const NAMES = 'AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC Washington D.C.,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming'.split(',').map((x) => [x.slice(0, 2), x.slice(3)]).sort((a, b) => a[1].localeCompare(b[1]));
  const loanCost = (p, rate, years) => { const r = rate / 12, n = years * 12; return r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n; };
  const num = (id) => Number($(id).value);
  NAMES.forEach(([a, n]) => $('where').add(new Option(n, a)));
  let mine = false, last = '';

  function draw(e) {
    const st = $('where').value, kind = picked('type'), t = TYPES[kind];
    if (e && e.target && e.target.id === 'price') mine = true;
    if (st + kind !== last) { if (e && e.target && e.target.id === 'where') mine = false; if (!mine) $('price').value = Math.round(PRICE[st] * t.price / 5) * 5000; last = st + kind; }
    const price = num('price'), down = num('down') / 100, rate = num('rate') / 100, years = Number(picked('term')), pay = num('income') / 12, debt = num('debt');
    text('price-out', usd(price)); text('down-out', num('down') + '%'); text('rate-out', num('rate').toFixed(2) + '%'); text('income-out', usd(num('income')) + (num('income') === 300000 ? '+' : '')); text('debt-out', usd(debt));
    text('price-hint', 'A typical ' + { house: 'house', town: 'townhouse', condo: 'condo' }[kind] + ' in ' + NAMES.find((x) => x[0] === st)[1] + ' is about ' + usd(Math.round(PRICE[st] * t.price / 5) * 5000) + '.');
    const loan = price * (1 - down), pi = loanCost(loan, rate, years), tax = price * TAX / 12, ins = price * t.ins / 12, pmi = down < 0.2 ? loan * PMI / 12 : 0, total = pi + tax + ins + pmi + t.hoa, share = total / pay;
    const per = (loanCost(1 - down, rate, years) + TAX / 12 + t.ins / 12 + (down < 0.2 ? (1 - down) * PMI / 12 : 0)), most = Math.max(0, (LIMIT * pay - t.hoa) / per), need = total / LIMIT * 12;
    text('verdict', usd(total) + ' a month, all in.');
    const fits = share <= LIMIT, close = share <= 0.36;
    $('fit').className = 'check ' + (fits ? 'yes' : 'no'); text('fit-h', fits ? 'It fits your pay.' : close ? 'It’s a stretch.' : 'It’s more than your pay can carry.');
    text('fit-p', (fits ? 'That’s the share of your pay, before taxes. Lenders like 28% or less.' : 'That’s the share of your pay, before taxes. Lenders like 28% or less, so you’d need to earn about ' + about(need) + ' a year.') + (debt ? ' With your other debts, it’s ' + Math.round((total + debt) / pay * 100) + '%, and most stop at 43%.' : ''));
    text('fit-v', Math.round(share * 100) + '%');
    text('most-v', about(Math.floor(most / 1000) * 1000)); text('cash-v', about(price * (down + CLOSING)));
    text('cash-p', usd(price * down) + ' down, plus about ' + usd(price * CLOSING) + ' in closing costs.');
    const parts = [['The loan', pi, '#F39B3C', usd(loan) + ' over ' + years + ' years at ' + num('rate').toFixed(2) + '%'], ['Property tax', tax, '#7FB58A', 'About 1.2% of the price a year. It varies a lot by county.'], ['Home insurance', ins, '#FADCAF', ''], ['Mortgage insurance', pmi, '#A3441A', 'You pay this until you own 20%.'], ['HOA dues', t.hoa, '#D9D4C8', '']].filter((p) => p[1] > 0);
    $('parts').innerHTML = parts.map((p) => '<i style="flex:' + p[1] + ';background:' + p[2] + '"></i>').join('');
    $('bill').innerHTML = parts.map((p) => '<tr><th scope="row"><i class="sw" style="background:' + p[2] + '"></i>' + p[0] + (p[3] ? '<br><span class="small">' + p[3] + '</span>' : '') + '</th><td>' + usd(p[1]) + '</td></tr>').join('') + '<tr class="sum"><th scope="row">Every month</th><td>' + usd(total) + '</td></tr>';
    const r = num('rate'), at = (x) => usd(loanCost(loan, x / 100, years) + total - pi), low = Math.max(0.5, r - 1);
    text('r1', low.toFixed(2) + '%'); text('r2', r.toFixed(2) + '%'); text('r3', (r + 1).toFixed(2) + '%'); text('m1', at(low)); text('m2', at(r)); text('m3', at(r + 1));
    text('rates-p', 'One point more on this loan costs ' + usd(loanCost(loan, (r + 1) / 100, years) - pi) + ' a month. Over ' + years + ' years, that’s ' + about((loanCost(loan, (r + 1) / 100, years) - pi) * years * 12) + '.');
    const have = num('have'), add = num('add'), gap = Math.max(0, price * (down + CLOSING) - have);
    text('have-out', usd(have)); text('add-out', usd(add));
    text('when', !gap ? 'You have enough to start.' : !add ? 'Put a little away each month to see a date.' : (() => { const m = Math.ceil(gap / add); return m > 600 ? 'At this pace, more than 50 years.' : 'You’d be ready in ' + span(m) + '.'; })());
    text('when-p', gap ? 'You need about ' + about(gap) + ' more for the down payment and closing costs.' : 'Keep some back. New owners almost always find something to fix.');
  }
  $('where').value = 'OH';
  wire(document.querySelector('main'), draw);
  draw();
})();
