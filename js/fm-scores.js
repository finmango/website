/* Shared by the homepage and the Barometer: the four scores, their names and bands. */
window.FMScores = (function () {
  const BANDS = [[90, 'Low'], [120, 'Moderate'], [150, 'Elevated'], [Infinity, 'High']];
  const band = (v) => BANDS.find((b) => v < b[0])[1];
  const pct = (v) => (v < 0 ? 'down ' : 'up ') + Math.abs(v).toFixed(1) + '%';
  const LIST = [
    { key: 'financial_anxiety', name: 'Financial Anxiety', short: 'Anxiety', term: 'debt help' },
    { key: 'food_insecurity', name: 'Food Insecurity', short: 'Food', term: 'food stamps' },
    { key: 'housing_stress', name: 'Housing Stress', short: 'Housing', term: 'eviction help' },
    { key: 'affordability', name: 'Affordability', short: 'Afford', term: 'cost of living' }
  ];
  const longDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); };
  const stateName = (s) => (s.abbr === 'DC' ? 'Washington, D.C.' : s.name);
  return { band, pct, LIST, longDate, stateName };
})();
