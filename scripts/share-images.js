/**
 * Makes the picture that shows when a page is shared (1200 x 630), one per page,
 * into images/share/. Titles come from the page's own headline, so re-run it after
 * changing one:
 *
 *   node scripts/share-images.js            all pages
 *   node scripts/share-images.js about      just these pages
 *   python3 tools/stamp_share_tags.py       then point the pages at their pictures
 *
 * The homepage, Barometer, Affordability Lab, Barrier Breakers and the class slides have their own.
 * Needs Playwright with Chromium.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'images', 'share');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const url = f => 'file://' + path.join(ROOT, f).split('/').map(encodeURIComponent).join('/');

const OWN = new Set(['index', 'barometer', 'affordability-lab', 'kristina-schilt', 'millionaire-mindset-deck']);

// Main pages: a photo beside the headline. [file, focal point]
const PHOTO = {
  about: ['images/home/team.jpg', '50% 40%'],
  education: ['images/home/classroom.jpg', '50% 50%'],
  ambassadors: ['images/home/ambassadors.jpg', '0% 0%'],
  'ambassador-apply': ['images/home/ambassadors.jpg', '100% 50%'],
  posts: ['images/home/ambassadors.jpg', '50% 50%'],
  history: ['history12.jpg', '50% 40%'],
  'get-involved': ['images/home/barrier-breakers.jpg', '50% 60%'],
  'volunteer-apply': ['images/home/barrier-breakers.jpg', '50% 60%'],
  donate: ['images/barrier-breakers-2026/IMG_3834.jpg', '50% 40%'],
};
// Research pages: the 3D map
const MAP = new Set(['research', 'research-publications', 'research-reports', 'barometer-validation', 'housing-policy-lab', 'student-map', 'food-security']);
// Pages with no headline, or one that doesn't work alone
const TITLE = {
  'food-security': 'Food security by state.',
  'student-map': 'Young adults’ financial health.',
  'barometer-validation': 'How the Barometer works.',
  'housing-policy-lab': 'Housing Policy Lab.',
  research: 'The affordability crisis, measured.',
  'research-reports': 'Research in plain language.',
  roadmap: 'What we’re working on.',
  'mission-logs': 'From the field: the early years.',
  'mexico-paycheck-calculator': 'Calculadora de nómina México.',
  'intelligence-platform': 'Governments don’t see distress until it’s a crisis.',
  'financial-health-predictor': 'Ask about your financial health.',
  'talent/index': 'Where mission-driven talent meets opportunity.',
};
const TEAM = {
  'scott-glasgow': ['scott_new_pic.jpeg', 'Founder & Executive Director'],
  'soham-patel': ['soham.jpg', 'Founder & Board Member'],
  'sarah-cherian': ['sarah.jpg', 'Board Member'],
  'bob-gillingham': ['bob.jpg', 'Executive Board Member'],
  'oscar-wahltinez': ['oscar.jpg', 'Executive Board Member'],
  'anthony-schilt': ['anthony.jpg', 'Advisory Board Member'],
  'ojasvinee-singh': ['oj.jpg', 'Advisory Board Member'],
};

const text = s => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&rsquo;|&#39;/g, '’').replace(/'/g, '’').replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function pages() {
  return [...read('sitemap.xml').matchAll(/<loc>https:\/\/www\.finmango\.org\/([^<]*)/g)].map(m => {
    const u = m[1] || 'index';
    if (u.endsWith('/')) return u + 'index';
    return fs.existsSync(path.join(ROOT, u + '.html')) ? u : u + '/index';
  }).filter(p => !OWN.has(p) && !p.startsWith('barrier-breakers/'));
}

const roster = new Map(JSON.parse(read('data/ambassadors.json')).map(a => [a.slug, a]));
const country = new Map([...read('ambassadors.html').matchAll(/<a href="([^"]+)\.html"><img [^>]*>[^<]+<span>([^<]*)<\/span>/g)].map(m => [m[1], m[2]]));

function card(p) {
  const html = read(p + '.html');
  const h1 = text((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html) || ['', ''])[1]);
  if (roster.has(p) || TEAM[p]) {
    const a = roster.get(p);
    const role = a ? (/ - (20\d\d) Global Ambassador/.exec(html) || ['', ''])[1] + ' Ambassador' : TEAM[p][1];
    return { kind: 'person', title: h1, sub: a ? `${role}<br>${esc(country.get(p) || '')}` : esc(role), img: a ? a.img : TEAM[p][0], pos: '50% 20%' };
  }
  const title = TITLE[p] || h1;
  if (!title) throw new Error('no title for ' + p);
  if (PHOTO[p]) return { kind: 'photo', title, img: PHOTO[p][0], pos: PHOTO[p][1] };
  if (MAP.has(p)) return { kind: 'map', title };
  return { kind: 'plain', title };
}

const CSS = `
@font-face { font-family: SG; src: url("${url('fonts/schibsted-grotesk-latin.woff2')}"); font-weight: 400 900; }
@font-face { font-family: SG; src: url("${url('fonts/schibsted-grotesk-latin-ext.woff2')}"); font-weight: 400 900; unicode-range: U+0100-02BA, U+1E00-1E9F; }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #FFF3E3; color: #1E1B16; font-family: SG; }
.box { position: absolute; left: 60px; top: 56px; bottom: 190px; display: flex; flex-direction: column; }
h1 { font-weight: 700; letter-spacing: -.034em; line-height: 1.04; text-wrap: balance; }
p { margin-top: 20px; font-weight: 500; font-size: 38px; line-height: 1.32; color: #57524A; }
.logo { position: absolute; left: 60px; bottom: 50px; width: 232px; }
.shot { position: absolute; right: 0; top: 0; height: 630px; object-fit: cover; }
.photo .box, .person .box { width: 540px; } .photo .shot { width: 564px; } .person .shot { width: 564px; }
.plain .box { width: 1080px; }
.plain .line { position: absolute; right: 60px; bottom: 74px; width: 560px; height: 26px; }
.map { background: #fff; } .map .box { width: 1080px; z-index: 1; bottom: 474px; }
.map .us { position: absolute; right: 0; bottom: 0; width: 840px; height: 440px; background: url("${url('affordability-lab-og.png')}") 100% 100% / 1200px 630px; }`;

const page = c => `<!DOCTYPE html><meta charset="utf-8"><style>${CSS}</style><body class="${c.kind}">
${c.kind === 'map' ? '<div class="us"></div>' : ''}<div class="box"><h1>${esc(c.title)}</h1>${c.sub ? `<p>${c.sub}</p>` : ''}</div>
<img class="logo" src="${url('images/brand/finmango.svg')}">
${c.img ? `<img class="shot" src="${url(c.img)}" style="object-position:${c.pos}">` : ''}
${c.kind === 'plain' ? '<svg class="line" viewBox="0 0 300 12" preserveAspectRatio="none"><path d="M4 8C50 3 110 10 160 6S260 4 296 7" fill="none" stroke="#FF9000" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:9px"/></svg>' : ''}</body>`;

(async () => {
  const only = process.argv.slice(2);
  const list = pages().filter(p => !only.length || only.includes(p));
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const tmp = path.join(OUT, '.card');
  let done = 0;
  const work = list.slice();
  await Promise.all([0, 1, 2, 3].map(async n => {
    const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
    for (let p; (p = work.shift());) {
      const c = card(p);
      fs.writeFileSync(`${tmp}${n}.html`, page(c));
      await pg.goto(`file://${tmp}${n}.html`, { waitUntil: 'load' });
      const size = await pg.evaluate(async kind => {
        await document.fonts.ready;
        const box = document.querySelector('.box'), h = document.querySelector('h1');
        let s = kind === 'plain' ? 116 : kind === 'map' ? 92 : 92;
        for (; s > 40; s -= 2) { h.style.fontSize = s + 'px'; if (box.scrollHeight <= box.clientHeight && h.scrollWidth <= box.clientWidth) break; }
        if ([...document.images].some(i => !i.naturalWidth)) throw new Error('picture did not load');
        return s;
      }, c.kind);
      if (size < 46) console.warn(`small headline (${size}px): ${p}`);
      await pg.screenshot({ path: path.join(OUT, p.replace(/\//g, '-') + '.jpg'), type: 'jpeg', quality: 86 });
      done++;
    }
    fs.rmSync(`${tmp}${n}.html`, { force: true });
  }));
  await b.close();
  console.log(`${done} pictures in images/share/`);
})().catch(e => { console.error(e); process.exit(1); });
