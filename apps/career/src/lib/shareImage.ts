// "Save the result as a story-sized image": a 1080 x 1920 PNG drawn on a
// canvas, ready to post as a story. Built on the phone; nothing is uploaded.
import { money } from './format';

export interface ShareCard {
  job: string;
  place: string | null;
  verdict: 'Short' | 'Covers it' | 'About even' | null;
  gap: number | null;
  gapLine: string | null;   // "short a year at the median pay"
  lines: string[];          // a few short facts
  ai: string | null;        // "2 of 20 tasks already use AI"
  next: string | null;      // one-line next step
  sources: string;
}

export const W = 1080, H = 1920;
const PAD = 96;
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Split text into lines that fit maxWidth. */
export function wrap(measure: (s: string) => number, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (measure(test) <= maxWidth || !line) line = test;
    else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  return out;
}

function mark(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const k = s / 48;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.roundRect(0, 0, 48, 48, 13);
  c.fill();
  c.strokeStyle = '#0f766e';
  c.lineWidth = 4.5;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const d of ['M10 37H18V29H26V21H33', 'M28 12H38V22', 'M37.5 12.5L30 20']) c.stroke(new Path2D(d));
  c.restore();
}

export function drawShareCard(canvas: HTMLCanvasElement, card: ShareCard) {
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f766e');
  bg.addColorStop(1, '#1d4ed8');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffffff';
  c.textBaseline = 'top';
  const font = (px: number, weight = 700) => { c.font = `${weight} ${px}px ${FONT}`; };
  const measure = (s: string) => c.measureText(s).width;
  let y = PAD;

  mark(c, PAD, y, 88);
  font(56, 800);
  c.fillText('NextStep', PAD + 112, y + 14);
  y += 88 + 96;

  font(84, 800);
  for (const l of wrap(measure, card.job, W - PAD * 2).slice(0, 3)) { c.fillText(l, PAD, y); y += 98; }
  if (card.place) { font(44, 500); c.globalAlpha = 0.85; c.fillText(card.place, PAD, y + 8); c.globalAlpha = 1; y += 72; }
  y += 64;

  if (card.verdict && card.gap !== null) {
    font(40, 800);
    const label = card.verdict.toUpperCase();
    const lw = measure(label) + 56;
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.beginPath(); c.roundRect(PAD, y, lw, 68, 34); c.fill();
    c.fillStyle = '#ffffff';
    c.fillText(label, PAD + 28, y + 14);
    y += 100;
    font(200, 800);
    c.fillText(money(card.gap), PAD - 8, y);
    y += 220;
    if (card.gapLine) { font(46, 600); for (const l of wrap(measure, card.gapLine, W - PAD * 2)) { c.fillText(l, PAD, y); y += 60; } }
    y += 40;
  }

  font(42, 500);
  for (const fact of card.lines) { for (const l of wrap(measure, fact, W - PAD * 2)) { c.fillText(l, PAD, y); y += 56; } y += 12; }

  if (card.ai) {
    y += 40;
    c.fillStyle = 'rgba(255,255,255,0.14)';
    c.beginPath(); c.roundRect(PAD - 24, y - 24, W - PAD * 2 + 48, 140, 36); c.fill();
    c.fillStyle = '#ffffff';
    font(36, 600); c.globalAlpha = 0.85; c.fillText('AI SNAPSHOT', PAD, y); c.globalAlpha = 1;
    font(48, 800); c.fillText(card.ai, PAD, y + 50);
    y += 170;
  }
  if (card.next) {
    font(36, 600); c.globalAlpha = 0.85; c.fillText('YOUR NEXT STEP', PAD, y); c.globalAlpha = 1;
    y += 52;
    font(44, 700);
    for (const l of wrap(measure, card.next, W - PAD * 2).slice(0, 3)) { c.fillText(l, PAD, y); y += 58; }
  }

  // Footer: where to try it, sources, and who made it.
  c.textBaseline = 'alphabetic';
  font(30, 500); c.globalAlpha = 0.8;
  const src = wrap(measure, card.sources, W - PAD * 2);
  let fy = H - PAD - 60 - src.length * 40;
  for (const l of src) { c.fillText(l, PAD, fy); fy += 40; }
  c.globalAlpha = 1;
  font(40, 700);
  c.fillText('finmango.org/career', PAD, H - PAD);
  font(32, 600);
  const pb = 'powered by FinMango';
  c.fillText(pb, W - PAD - measure(pb), H - PAD);
}

/** Share the image where the phone can, else download it. */
export async function shareImage(card: ShareCard, fileName: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const canvas = document.createElement('canvas');
  drawShareCard(canvas, card);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) throw new Error('Could not make the image');
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: card.job }); return 'shared'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'downloaded';
}

/** Share the link (it holds every input) where the phone can, else copy it. */
export async function shareLink(url: string, title: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (navigator.share) {
    try { await navigator.share({ url, title }); return 'shared'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'failed'; }
}
