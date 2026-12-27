// Sync the static fallback numbers on the homepage with the latest
// barometer data. The four score cards are hard-coded in index.html so no-JS
// visitors and search engines see real values; this keeps them from drifting
// out of date between deploys.
// Run after the data pipeline: node scripts/sync-home-fallbacks.js

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const latestPath = path.join(root, 'data', 'latest.json');
const dataPath = path.join(root, 'data', 'dashboard-data.js');
const indexPath = path.join(root, 'index.html');

const KEYS = ['financial_anxiety', 'food_insecurity', 'housing_stress', 'affordability'];
const band = v => v < 90 ? 'Low' : v < 120 ? 'Moderate' : v < 150 ? 'Elevated' : 'High';

const national = new Function(`${fs.readFileSync(dataPath, 'utf8')}; return DASHBOARD_DATA.national;`)();
const asOf = JSON.parse(fs.readFileSync(latestPath, 'utf8')).as_of;

let html = fs.readFileSync(indexPath, 'utf8');
const before = html;

for (const key of KEYS) {
  const value = national[key] && national[key].value;
  if (typeof value !== 'number' || !isFinite(value)) {
    console.error(`sync-home-fallbacks: no national value for ${key}, leaving it as it is`);
    continue;
  }
  html = html.replace(new RegExp(`(<span class="v" data-score="${key}">)[^<]*(</span>)`), `$1${value.toFixed(1)}$2`);
  html = html.replace(new RegExp(`<span class="lvl [a-z]+" data-band="${key}">[^<]*</span>`),
    `<span class="lvl ${band(value).toLowerCase()}" data-band="${key}">${band(value)}</span>`);
}
if (asOf) {
  const [y, m, d] = asOf.split('-').map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  html = html.replace(/(<span data-asof>)[^<]*(<\/span>)/, `$1${label}$2`);
}

if (html !== before) {
  fs.writeFileSync(indexPath, html);
  console.log('sync-home-fallbacks: homepage scores updated');
} else {
  console.log('sync-home-fallbacks: homepage already up to date, no change');
}
