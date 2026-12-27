// Put the newest Ambassador Notes on the homepage: the latest one from each of
// three different ambassadors. Written into index.html as plain links, so the
// page needs no extra download and search engines can follow them.
// Run after the snapshot: node scripts/snapshot-posts.js && node scripts/sync-home-notes.js

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const SHOW = 3;

// Titles come from a public form, so everything is escaped.
const esc = s => String(s == null ? '' : s).replace(/&amp;/g, '&')
  .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const w = {};
new Function('window', fs.readFileSync(path.join(root, 'data', 'posts.js'), 'utf8'))(w);
const rows = (w.__POSTS_SNAPSHOT && w.__POSTS_SNAPSHOT.rows) || [];
const roster = new Map(JSON.parse(fs.readFileSync(path.join(root, 'data', 'ambassadors.json'), 'utf8')).map(a => [a.slug, a]));

const seen = new Set();
const picks = rows
  .filter(p => p && p.id && p.title && roster.has(p.ambassadorSlug))
  .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')))
  .filter(p => !seen.has(p.ambassadorSlug) && seen.add(p.ambassadorSlug))
  .slice(0, SHOW);

const html = fs.readFileSync(indexPath, 'utf8');
const slot = /(<!-- home-notes -->)[\s\S]*?(<!-- \/home-notes -->)/;
if (picks.length < SHOW || !slot.test(html)) {
  console.log('sync-home-notes: nothing to change (too few notes, or no slot on the homepage)');
  process.exit(0);
}

const cards = picks.map(p => {
  const a = roster.get(p.ambassadorSlug);
  return `<a href="/post?id=${encodeURIComponent(p.id)}"><img src="${esc(a.img)}" alt="" width="64" height="64" loading="lazy" decoding="async">` +
    `<span><b>${esc(p.title)}</b><span>${esc(a.name)}</span></span></a>`;
}).join('');
const next = html.replace(slot, (_, open, close) => `${open}${cards}${close}`);

if (next !== html) {
  fs.writeFileSync(indexPath, next);
  console.log('sync-home-notes: homepage notes updated');
} else {
  console.log('sync-home-notes: homepage already up to date, no change');
}
