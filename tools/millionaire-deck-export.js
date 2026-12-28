/* Rebuilds the two things made from the Millionaire Mindset deck:
     node tools/millionaire-deck-export.js stills   images/millionaire-deck/*.webp (shown when a browser has no 3D)
     node tools/millionaire-deck-export.js pdf      millionaire-mindset-slides.pdf
   Needs playwright, and python3 with pillow and pypdf. Run it from the repo root while
   `python3 -m http.server 8123` is serving the repo. */
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const URL = 'http://localhost:8123/millionaire-mindset-deck.html?3d#1';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'deck-'));
// slide:step, one PDF page each
const PAGES = '1:0,2:2,3:0,4:1,5:0,6:0,7:0,7:1,8:0,8:1,8:2,9:0,9:1,10:1,11:0,11:1,12:1,13:0,14:0,15:0,15:1,16:0,16:1,16:2,16:3,16:4,16:5,16:6,16:7,16:8,16:9,16:10,17:2,18:2,19:0,19:1,20:0,21:0,22:1,23:1,23:2,23:4,24:0,24:1,25:0,26:0,26:1,27:0,27:1,27:2,28:0'.split(',').map(x => x.split(':').map(Number));
const STILLS = [['assets', 1], ['risk', 2], ['diversify', 2], ['vehicles', 2]];

async function open(width, height, css, work) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await p.goto(URL);
  const settle = async () => { await p.waitForFunction(() => window.__deck && __deck.settled()); await p.waitForTimeout(500); };
  await settle();
  await p.addStyleTag({ content: css });
  await work(p, settle);
  await b.close();
}
const python = code => execFileSync('python3', ['-c', code], { stdio: 'inherit' });

async function stills() {
  const css = 'body{background:transparent!important}#controls,#stage>section>:not(.view){visibility:hidden!important}';
  await Promise.all([['', 1920, 1080], ['-tall', 1080, 1844]].map(([end, w, h]) => open(w, h, css, async (p, settle) => {
    for (const [id, n] of STILLS) for (let k = 0; k < n; k++) {
      await p.evaluate(([id, k]) => { __deck.show(0); __deck.show(__deck.slides.findIndex(s => s.id === id), k); }, [id, k]);
      await settle();
      await (await p.$('#' + id + ' .view')).screenshot({ path: path.join(TMP, id + '-' + k + end + '.png'), omitBackground: true });
    }
  })));
  python(`import glob,os
from PIL import Image
for f in glob.glob('${TMP}/*.png'): Image.open(f).save('images/millionaire-deck/'+os.path.basename(f)[:-4]+'.webp',quality=84,method=6)`);
}

async function pdf() {
  const css = '@page{size:1920px 1080px;margin:0}html,body{height:1080px!important;width:1920px!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}#controls,.bar input,.play,:is(#dow,#bull,#swing,#emotions) .bar{display:none!important}.shoot #stage>section>:not(.view),.shoot .labels{visibility:hidden!important}#stage>section:not(.on){display:none}';
  await Promise.all([0, 1, 2, 3].map(k => open(1920, 1080, css, async (p, settle) => {
    for (let i = k; i < PAGES.length; i += 4) {
      await p.evaluate(([s, step]) => { document.querySelectorAll('.shot').forEach(e => e.remove()); __deck.show(s === 1 ? 1 : 0); __deck.show(s - 1, step); }, PAGES[i]);
      await settle();
      // Print a picture of the 3D scene; the words stay text.
      if (await p.$('#stage>section.on .view canvas')) {
        await p.evaluate(() => document.documentElement.classList.add('shoot'));
        const jpg = await (await p.$('#stage>section.on .view')).screenshot({ type: 'jpeg', quality: 88 });
        await p.evaluate(async d => {
          document.documentElement.classList.remove('shoot');
          const v = document.querySelector('#stage>section.on .view'), m = new Image();
          m.className = 'shot'; m.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
          m.src = 'data:image/jpeg;base64,' + d; await m.decode();
          v.querySelector('canvas').style.visibility = 'hidden'; v.prepend(m);
        }, jpg.toString('base64'));
      }
      await p.pdf({ path: path.join(TMP, String(i).padStart(2, '0') + '.pdf'), width: '1920px', height: '1080px', printBackground: true, pageRanges: '1' });
      await p.evaluate(() => document.querySelectorAll('canvas').forEach(c => { c.style.visibility = ''; }));
    }
  })));
  python(`import glob
from pypdf import PdfWriter
w=PdfWriter()
for f in sorted(glob.glob('${TMP}/*.pdf')): w.append(f)
w.compress_identical_objects(); w.add_metadata({'/Title':'How To Become A Millionaire: the Millionaire Mindset slides','/Author':'FinMango'})
w.write('millionaire-mindset-slides.pdf'); print(len(w.pages),'pages')`);
}

(process.argv[2] === 'stills' ? stills() : pdf()).finally(() => fs.rmSync(TMP, { recursive: true, force: true }));
