/* Millionaire Mindset deck: the 3D stage.
   One WebGL canvas moves from slide to slide. It draws stacks of coins described by a "viz"
   (see js/millionaire-deck.js) and only renders while something is moving, so a slide that is
   sitting still costs nothing. js/vendor/three-deck.min.js is a trimmed three.js bundle
   (0.188, built with esbuild); rebuild steps are in docs/MILLIONAIRE-DECK.md. */
import * as T from './vendor/three-deck.min.js?v=2';

export const THICK = 0.24;
const MAX_COINS = 900;
const COLORS = { gold: '#FFC233', pale: '#FFDA8A', mango: '#FF8A0A', leaf: '#6FB817', silver: '#F1EEE6', ash: '#8E8676' };
// Matte colors for bars and buildings.
const PAINT = { mango: '#FF8A0A', gold: '#FFB92E', pale: '#FFD992', leaf: '#6DB31A', leafpale: '#C3DDA0', red: '#D9432B', redpale: '#EDB3A6', haze: '#F1EDE4', cream: '#F4EFE4', sand: '#D9D1C0', ink: '#3A352C', sky: '#4E9BD1', line: '#5C7F63' };

/* Coin faces carry the mango from the FinMango logo, raised, inside a rim. */
function coinFace(onReady) {
  const S = 512, c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d');
  // The top 7/8 is the face, the bottom strip is the reeded edge.
  g.fillStyle = '#777'; g.fillRect(0, 0, S, S);
  const F = S * 7 / 8, m = F / 2;
  g.strokeStyle = '#fff'; g.lineWidth = 20; g.beginPath(); g.arc(m, m, m * 0.86, 0, 7); g.stroke();
  for (let x = 0; x < S; x += 8) { g.fillStyle = '#999'; g.fillRect(x, F + 6, 4, S - F); }
  const tex = new T.CanvasTexture(c);
  tex.anisotropy = 4;
  // Paths 2 and 3 of the logo file are the mango and its leaf, inside x 431-497, y 32-154.
  fetch('images/brand/finmango.svg').then(r => r.text()).then(svg => {
    const paths = [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('path')].slice(1, 3);
    const k = m * 1.18 / 122;
    g.save();
    g.translate(m - 464 * k, m - 93 * k); g.scale(k, k);
    g.fillStyle = '#fff';
    for (const d of paths) g.fill(new Path2D(d.getAttribute('d')), 'evenodd');
    g.restore();
    tex.needsUpdate = true;
    onReady();
  }).catch(() => {});
  return tex;
}

function coinGeometry() {
  const r = 1, h = THICK * 0.96, b = 0.045;
  const pts = [[0, 0], [r - b, 0], [r, b], [r, h - b], [r - b, h], [0, h]].map(p => new T.Vector2(p[0], p[1]));
  // Split the profile so the faces stay flat and the edge stays crisp.
  const profile = [pts[0], pts[1], pts[1], pts[2], pts[2], pts[3], pts[3], pts[4], pts[4], pts[5]];
  const geo = new T.LatheGeometry(profile, 36).toNonIndexed();
  const pos = geo.attributes.position, uv = geo.attributes.uv, keep = [];
  const F = 7 / 8;
  for (let i = 0; i < pos.count; i += 3) {
    const a = new T.Vector3().fromBufferAttribute(pos, i), d = new T.Vector3().fromBufferAttribute(pos, i + 1), e = new T.Vector3().fromBufferAttribute(pos, i + 2);
    if (d.clone().sub(a).cross(e.clone().sub(a)).length() > 1e-7) keep.push(i, i + 1, i + 2);
  }
  geo.deleteAttribute('normal');
  geo.setIndex(keep);
  const flat = geo.toNonIndexed();
  const p = flat.attributes.position, u = flat.attributes.uv, n = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 3) {
    const ys = [p.getY(i), p.getY(i + 1), p.getY(i + 2)];
    const top = Math.min(...ys) > h - 1e-4, bottom = Math.max(...ys) < 1e-4;
    const bevel = !top && !bottom && Math.max(...ys) - Math.min(...ys) < b * 1.5;
    for (let j = i; j < i + 3; j++) {
      const x = p.getX(j), z = p.getZ(j), l = Math.hypot(x, z) || 1;
      const up = Math.min(...ys) > h / 2 ? 0.7 : -0.7;
      if (top || bottom) n.set([0, top ? 1 : -1, 0], j * 3);
      else if (bevel) n.set([x / l * 0.7, up, z / l * 0.7], j * 3);
      else n.set([x / l, 0, z / l], j * 3);
      if (top || bottom || bevel) u.setXY(j, (x * 0.5 + 0.5) * F, 1 - (z * 0.5 + 0.5) * F);
      else u.setXY(j, u.getX(j), 0.02 + p.getY(j) / h * 0.07);
    }
  }
  flat.setAttribute('normal', new T.BufferAttribute(n, 3));
  return flat;
}

/* The mango from the logo, as an object: a leaning fruit with a blush, a stem and one leaf. */
function mango() {
  const g = new T.Group();
  const fruit = new T.SphereGeometry(1, 48, 36), p = fruit.attributes.position, col = new Float32Array(p.count * 3);
  const a = new T.Color('#FFA800'), b = new T.Color('#FF7208'), d = new T.Color('#8DBE24'), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = (y + 1) / 2;
    c.copy(b).lerp(a, Math.min(1, Math.max(0, 0.5 + x * 0.6 - y * 0.2)));
    c.lerp(d, Math.max(0, (t - 0.86) / 0.14) * 0.75);
    col.set([c.r, c.g, c.b], i * 3);
    const w = 0.82 + 0.2 * Math.sin(t * Math.PI * 0.95 + 0.35);
    p.setXYZ(i, x * w + 0.22 * Math.sin(y * 1.5) * (y < 0 ? 1.1 : 0.5), y * 1.28, z * w * 0.94);
  }
  fruit.setAttribute('color', new T.BufferAttribute(col, 3));
  fruit.computeVertexNormals();
  g.add(new T.Mesh(fruit, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0, envMapIntensity: 0.6 })));
  const stem = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 0.42, 10), new T.MeshStandardMaterial({ color: '#5B4A22', roughness: 0.8 }));
  stem.position.set(0.12, 1.42, 0); stem.rotation.z = -0.25;
  g.add(stem);
  const leaf = new T.PlaneGeometry(1.7, 0.8, 24, 10), q = leaf.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const s = Math.min(1, Math.max(0, q.getX(i) / 1.7 + 0.5)), v = q.getY(i) / 0.4;
    const half = 0.4 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.8))), 0.9);
    q.setXYZ(i, s * 1.7, 0.55 * Math.sin(s * 2.3) + Math.abs(v) * half * 0.28, v * half);
  }
  leaf.computeVertexNormals();
  const lm = new T.Mesh(leaf, new T.MeshStandardMaterial({ color: '#79BF1F', roughness: 0.45, side: T.DoubleSide }));
  lm.position.set(0.14, 1.48, 0); lm.rotation.y = 0.35;
  g.add(lm);
  g.traverse(o => { o.castShadow = true; });
  return g;
}

/* ---------- Objects ---------- */
// The lights are set for metal, so matte colors are darkened to come out as written.
const matte = c => new T.Color(PAINT[c] || c).multiplyScalar(0.6);
const paint = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: matte(c), roughness: 0.55, metalness: 0.02 }, o));
function box(w, h, d, x, y, z, mat) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); return m; }
function tube(r0, r1, h, x, y, z, mat, n) { const m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, n || 20), mat); m.position.set(x, y + h / 2, z); return m; }
function gable(w, h, d, x, y, z, mat) {
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), mat); m.position.set(x, y, z - d / 2); return m;
}
const group = (...parts) => { const g = new T.Group(); g.add(...parts); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; };

function bank() {
  const a = paint('cream'), b = paint('sand'), parts = [box(6, 0.3, 4.4, 0, 0, 0, b), box(5.5, 0.3, 3.9, 0, 0.3, 0, a), box(4.4, 2.5, 2.6, 0, 0.6, -0.3, b), box(5.4, 0.45, 3.7, 0, 3.1, 0, a), gable(5.6, 1.35, 3.8, 0, 3.55, 0, a), box(0.9, 1.7, 0.1, 0, 0.6, 1.02, paint('ink'))];
  for (let i = 0; i < 6; i++) parts.push(tube(0.2, 0.24, 2.5, -2.3 + i * 0.92, 0.6, 1.5, a));
  const coin = tube(0.42, 0.42, 0.14, 0, 0, 0, new T.MeshStandardMaterial({ color: COLORS.gold, metalness: 0.7, roughness: 0.28 }), 36);
  coin.rotation.x = Math.PI / 2; coin.position.set(0, 4.05, 1.95); parts.push(coin);
  return group(...parts);
}
function capitol() {
  const a = paint('cream'), b = paint('sand'), parts = [box(7.4, 0.3, 3.8, 0, 0, 0, b), box(6.9, 1.9, 2.6, 0, 0.3, 0, a), box(7.1, 0.22, 2.9, 0, 2.2, 0, b), box(2.6, 2.1, 3.3, 0, 0.3, 0.1, a), gable(2.8, 0.7, 3.5, 0, 2.4, 0.1, a), tube(1.25, 1.35, 0.5, 0, 2.7, 0, b, 32), tube(1.02, 1.02, 1.1, 0, 3.2, 0, b, 32), tube(1.25, 1.25, 0.18, 0, 4.3, 0, a, 32), tube(0.22, 0.26, 0.5, 0, 5.55, 0, a), new T.Mesh(new T.ConeGeometry(0.22, 0.5, 16), paint('gold', { metalness: 0.6, roughness: 0.3 }))];
  parts[parts.length - 1].position.set(0, 6.3, 0);
  const dome = new T.Mesh(new T.SphereGeometry(1.15, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), paint('leaf')); dome.position.set(0, 4.48, 0); parts.push(dome);
  for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; parts.push(tube(0.07, 0.07, 1.1, Math.sin(t) * 1.17, 3.2, Math.cos(t) * 1.17, a, 10)); }
  for (let i = 0; i < 4; i++) parts.push(tube(0.11, 0.13, 2, -0.95 + i * 0.633, 0.3, 1.95, a, 14));
  for (const x of [-2.9, -2.2, -1.5, 1.5, 2.2, 2.9]) parts.push(box(0.3, 0.9, 0.06, x, 0.8, 1.31, paint('ink')));
  return group(...parts);
}
/* A company as a stack of blocks, with one block pulled out: the piece you own. */
function company() {
  const a = paint('sky'), g = paint('#BFE0F5', { roughness: 0.2, metalness: 0.3 }), parts = [box(4, 0.3, 4, 0, 0, 0, paint('sand'))];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) for (let z = 0; z < 2; z++) {
    if (y === 3 && x === 1 && z === 1) continue;
    const px = -0.78 + x * 1.56, pz = -0.78 + z * 1.56;
    parts.push(box(1.5, 1.14, 1.5, px, 0.3 + y * 1.2, pz, a), box(1.1, 0.6, 1.54, px, 0.57 + y * 1.2, pz, g), box(1.54, 0.6, 1.1, px, 0.57 + y * 1.2, pz, g));
  }
  parts.push(box(1.5, 1.14, 1.5, 2.1, 3.9, 1.7, paint('mango', { roughness: 0.35 })));
  return group(...parts);
}
function basket() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#C98B45' : '#A96C2C'; g.fillRect(x * 16, y * 16, 16, 16); g.fillStyle = 'rgba(60,30,5,.35)'; g.fillRect(x * 16, y * 16, 16, 2); g.fillRect(x * 16, y * 16, 2, 16); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = 1000; t.repeat.set(3, 1);
  const m = new T.MeshStandardMaterial({ map: t, roughness: 0.8, side: T.DoubleSide }), rim = paint('#8F5820', { roughness: 0.8 });
  const wall = new T.Mesh(new T.LatheGeometry([[0, 0.02], [1.45, 0.02], [1.75, 0.7], [1.95, 1.35]].map(p => new T.Vector2(p[0], p[1])), 40), m);
  const ring = new T.Mesh(new T.TorusGeometry(1.95, 0.13, 10, 44), rim); ring.rotation.x = Math.PI / 2; ring.position.y = 1.35;
  const handle = new T.Mesh(new T.TorusGeometry(1.93, 0.1, 10, 36, Math.PI), rim); handle.position.y = 1.35;
  return group(wall, ring, handle);
}
function egg(i) {
  const geo = new T.SphereGeometry(0.52, 28, 20), p = geo.attributes.position;
  for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setXYZ(k, p.getX(k) * (1 - y * 0.22), y * 1.28, p.getZ(k) * (1 - y * 0.22)); }
  geo.computeVertexNormals();
  return group(new T.Mesh(geo, new T.MeshStandardMaterial({ color: COLORS.gold, metalness: 0.75, roughness: 0.26 })));
}
function seesaw(coinGeo, coinMat) {
  const gold = coinMat.clone(); gold.color.set(COLORS.gold);
  const s = new T.Shape(); s.moveTo(0, 1.3); s.quadraticCurveTo(0.55, 1.05, 1, 1.02); s.quadraticCurveTo(1.05, -0.5, 0, -1.2); s.quadraticCurveTo(-1.05, -0.5, -1, 1.02); s.quadraticCurveTo(-0.55, 1.05, 0, 1.3);
  const shield = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 20 }), paint('leaf', { metalness: 0.25, roughness: 0.35 }));
  shield.position.set(-6.6, 1.65, -0.2);
  const plank = [box(16.4, 0.36, 2.6, 0, 0, 0, paint('ink')), shield];
  for (let i = 0; i < 6; i++) { const c = new T.Mesh(coinGeo, gold); c.position.set(6.6 + jitter(i) * 0.06, 0.36 + i * THICK, jitter(i + 9) * 0.06); c.rotation.y = i; plank.push(c); }
  return { plank: group(...plank), foot: group((() => { const f = new T.Mesh(new T.CylinderGeometry(0.12, 1.7, 3, 4), paint('sand')); f.position.y = 1.5; f.rotation.y = Math.PI / 4; return f; })()) };
}
const PROPS = {
  assets: () => ({ bank: bank(), capitol: capitol(), company: company() }),
  basket: () => { const o = {}; for (let i = 0; i < 4; i++) o['basket' + i] = basket(); for (let i = 0; i < 12; i++) o['egg' + i] = egg(i); return o; },
  seesaw
};

const jitter = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };

export function create(opts) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !opts.force });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 400);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 1.05;
  pm.dispose();
  const sun = new T.DirectionalLight('#FFF4E0', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const groundMat = new T.ShadowMaterial({ opacity: 0.2 });
  const ground = new T.Mesh(new T.PlaneGeometry(400, 400), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.005; ground.receiveShadow = true;
  scene.add(ground);

  let dirty = true;
  const face = coinFace(() => { dirty = true; });
  const coins = new T.InstancedMesh(coinGeometry(), new T.MeshStandardMaterial({ metalness: 0.78, roughness: 0.24, bumpMap: face, bumpScale: 3 }), MAX_COINS);
  coins.instanceMatrix.setUsage(T.DynamicDrawUsage);
  coins.castShadow = coins.receiveShadow = true;
  coins.frustumCulled = false;
  const palette = {};
  for (const k in COLORS) palette[k] = new T.Color(COLORS[k]);
  for (let i = 0; i < MAX_COINS; i++) coins.setColorAt(i, palette.gold);
  scene.add(coins);
  const fruit = mango(); fruit.visible = false; scene.add(fruit);
  const MAX_BOXES = 140;
  const bars = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0.03 }), MAX_BOXES);
  bars.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bars.castShadow = bars.receiveShadow = true; bars.frustumCulled = false; bars.count = 0;
  const inks = {};
  for (const k in PAINT) inks[k] = matte(k);
  for (let i = 0; i < MAX_BOXES; i++) bars.setColorAt(i, inks.pale);
  scene.add(bars);
  let boxes = [], ribbons = [], reveal = 1, things = {}, extras = new T.Group();
  scene.add(extras);

  let viz = null, view = null, slots = [], fruitP = 0, fruitAt = null, cam = null, intro = 1, orbit = { az: 0, el: 0 };
  let quality = 1, slow = 0, frames = 0, last = 0, W = 0, H = 0;
  const M = new T.Object3D(), V = new T.Vector3();

  /* Move the camera back until every stack fits the view, and centre what it sees. */
  function frame() {
    const f = viz.frame(opts.isTall()), pts = [], full = viz.model(viz.full);
    for (const s of full.stacks || []) {
      const n = s.runs.reduce((t, r) => t + r[1], 0) * THICK;
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) pts.push(new T.Vector3(s.x + dx, 0, s.z + dz), new T.Vector3(s.x + dx, n, s.z + dz));
    }
    for (const b of full.boxes || []) for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) pts.push(new T.Vector3(b.x + dx * b.w, b.y, b.z + dz * b.d), new T.Vector3(b.x + dx * b.w, b.y + b.h, b.z + dz * b.d));
    for (const p of f.also || []) pts.push(new T.Vector3(...p));
    const dir = new T.Vector3(Math.sin(f.az) * Math.cos(f.el), Math.sin(f.el), Math.cos(f.az) * Math.cos(f.el));
    const right = new T.Vector3(Math.cos(f.az), 0, -Math.sin(f.az)), up = dir.clone().cross(right);
    camera.fov = f.fov || 26;
    const tv = Math.tan(camera.fov * Math.PI / 360), th = tv * W / H;
    const pad = Object.assign({ l: 0.04, r: 0.04, t: 0.05, b: 0.1 }, f.pad);
    const target = pts.reduce((t, p) => t.add(p), new T.Vector3()).divideScalar(pts.length);
    let dist = 60;
    for (let k = 0; k < 24; k++) {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) {
        const q = p.clone().sub(target), z = dist - q.dot(dir), x = q.dot(right) / z / th, y = q.dot(up) / z / tv;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      const ax0 = -1 + 2 * pad.l, ax1 = 1 - 2 * pad.r, ay0 = -1 + 2 * pad.b, ay1 = 1 - 2 * pad.t;
      dist *= 1 + 0.7 * (Math.max((x1 - x0) / (ax1 - ax0), (y1 - y0) / (ay1 - ay0)) - 1);
      target.addScaledVector(right, ((x0 + x1) - (ax0 + ax1)) / 2 * dist * th).addScaledVector(up, ((y0 + y1) - (ay0 + ay1)) / 2 * dist * tv);
    }
    cam = { target, dist, az: f.az, el: f.el };
    let R = 0; const mid = new T.Vector3();
    for (const p of pts) mid.add(p); mid.divideScalar(pts.length);
    for (const p of pts) R = Math.max(R, p.distanceTo(mid));
    sun.target.position.copy(mid);
    sun.position.copy(mid).add(new T.Vector3(-0.55, 1.25, 0.7).normalize().multiplyScalar(R * 2.5));
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -R * 1.15; sc.right = sc.top = R * 1.15; sc.near = 0.5; sc.far = R * 5;
    sc.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }

  function place() {
    const e = 1 - Math.pow(1 - intro, 3);
    const az = cam.az + orbit.az - (1 - e) * 0.45, el = Math.max(0.06, cam.el + orbit.el + (1 - e) * 0.1), d = cam.dist * (1 + (1 - e) * 0.06);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(cam.target);
    camera.lookAt(cam.target);
    camera.near = Math.max(0.5, d * 0.2); camera.far = d * 4;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function resize() {
    if (!view) return;
    W = view.clientWidth; H = view.clientHeight;
    if (!W || !H) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75) * opts.scale() * quality;
    renderer.setPixelRatio(1);
    renderer.setSize(Math.max(2, Math.round(W * ratio)), Math.max(2, Math.round(H * ratio)), false);
    camera.aspect = W / H;
    frame(); dirty = true;
  }

  /* Every coin a slide can ever show gets a fixed slot; a state change switches slots on and off. */
  function build() {
    slots = [];
    (viz.model(viz.full).stacks || []).forEach((s, si) => {
      const n = s.runs.reduce((t, r) => t + r[1], 0);
      for (let i = 0; i < n && slots.length < MAX_COINS; i++) {
        const id = slots.length;
        slots.push({ si, i, x: s.x + jitter(id) * 0.035, z: s.z + jitter(id + 500) * 0.035, y: i * THICK, r: jitter(id + 900) * 0.5 + 0.35, on: false, p: 0, wait: 0 });
      }
    });
    coins.count = slots.length;
    boxes = (viz.model(viz.full).boxes || []).map(b => ({ now: [b.x, b.y, b.z, b.w, 0.001, b.d], goal: null, wait: 0 }));
    bars.count = boxes.length;
    // Clear the last slide's one-off shapes.
    extras.traverse(o => { if (o.geometry && o.geometry !== coins.geometry) o.geometry.dispose(); if (o.material && o.material !== coins.material) o.material.dispose(); });
    extras.clear(); ribbons = []; things = {}; reveal = 1;
    for (const r of viz.ribbons ? viz.ribbons() : []) { const m = ribbon(r); ribbons.push(m); extras.add(m); }
    if (viz.props) {
      const made = PROPS[viz.props](coins.geometry, coins.material);
      for (const k in made) { things[k] = { o: made[k], from: null, to: null, p: 1, wait: 0, hop: 0 }; extras.add(made[k]); }
    }
  }

  /* A slab whose top edge follows a line, drawn left to right so it can be revealed. */
  function ribbon(r) {
    const v = [], n = [], z0 = r.z + r.d / 2, z1 = r.z - r.d / 2;
    // A slab that hangs down is wound the other way, so its faces still point out.
    const tri = (a, b, c, m) => { if (r.down) { v.push(...a, ...c, ...b); m = [m[0], -m[1], m[2]]; } else v.push(...a, ...b, ...c); n.push(...m, ...m, ...m); };
    const quad = (a, b, c, d, m) => { tri(a, b, c, m); tri(a, c, d, m); };
    r.pts.forEach(([x, y], i) => {
      if (!i) { quad([x, 0, z1], [x, 0, z0], [x, y, z0], [x, y, z1], [-1, 0, 0]); return; }
      const [a, b] = r.pts[i - 1], l = Math.hypot(x - a, y - b) || 1, m = [-(y - b) / l, (x - a) / l, 0];
      quad([a, 0, z0], [x, 0, z0], [x, y, z0], [a, b, z0], [0, 0, 1]);
      quad([a, b, z0], [x, y, z0], [x, y, z1], [a, b, z1], m);
      quad([x, 0, z1], [a, 0, z1], [a, b, z1], [x, y, z1], [0, 0, -1]);
    });
    const [ex, ey] = r.pts[r.pts.length - 1];
    quad([ex, 0, z0], [ex, 0, z1], [ex, ey, z1], [ex, ey, z0], [1, 0, 0]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3));
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: matte(r.c), roughness: 0.42, metalness: 0.08, side: T.DoubleSide }));
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData = { n: v.length / 3, from: r.from || 0, to: r.to || 1 };
    return m;
  }

  function writeBox(i) {
    const b = boxes[i].now;
    M.position.set(b[0], b[1] + b[4] / 2, b[2]); M.rotation.set(0, 0, 0); M.scale.set(b[3], Math.max(0.001, b[4]), b[5]); M.updateMatrix();
    bars.setMatrixAt(i, M.matrix);
  }
  function pose(t) {
    if (!t.to) return;
    const e = t.p < 0.5 ? 2 * t.p * t.p : 1 - Math.pow(-2 * t.p + 2, 2) / 2, a = t.from || t.to, k = i => a[i] + (t.to[i] - a[i]) * e;
    t.o.position.set(k(0), k(1) + Math.sin(Math.PI * e) * t.hop, k(2));
    const s = k(3); t.o.visible = s > 0.002; t.o.scale.setScalar(Math.max(0.001, s));
    t.o.rotation.set(0, k(4), k(5));
  }

  function write(id) {
    const s = slots[id], e = 1 - Math.pow(1 - Math.min(1, s.p), 3), k = s.p <= 0 ? 0 : Math.min(1, 0.4 + s.p * 2);
    M.position.set(s.x, s.y + (1 - e) * 3.2, s.z);
    M.rotation.set((1 - e) * 0.9 * jitter(id + 77), s.r + (1 - e) * 2, 0);
    M.scale.setScalar(k);
    M.updateMatrix();
    coins.setMatrixAt(id, M.matrix);
  }

  function update(state, how) {
    const m = viz.model(state), at = [];
    (m.stacks || []).forEach((s, si) => { at[si] = []; for (const [c, n] of s.runs) for (let i = 0; i < n; i++) at[si].push(c); });
    let fresh = 0;
    slots.forEach((s, id) => {
      const c = at[s.si] && at[s.si][s.i], on = !!c;
      if (on) coins.setColorAt(id, palette[c]);
      if (on && !s.on && how === 'drop') { s.wait = viz.delay ? viz.delay(s.si, s.i) : fresh * 0.004; fresh++; }
      if (on !== s.on && how === 'instant') { s.p = on ? 1 : 0; s.wait = 0; write(id); }
      s.on = on;
    });
    if (how === 'instant') coins.instanceMatrix.needsUpdate = true;
    (m.boxes || []).forEach((b, i) => {
      const o = boxes[i], first = !o.goal;
      o.goal = [b.x, b.y, b.z, b.w, b.h, b.d];
      bars.setColorAt(i, inks[b.c]);
      if (how === 'instant') { o.now = o.goal.slice(); o.wait = 0; writeBox(i); }
      else if (first) { o.now[1] = b.up === false ? b.y + b.h : b.y; o.wait = 0.15 + i * (viz.pace || 0.02); writeBox(i); }
    });
    if (m.boxes) { bars.instanceMatrix.needsUpdate = true; bars.instanceColor.needsUpdate = true; }
    if (ribbons.length && how === 'instant') reveal = 1;
    if (viz.tint) ribbons.forEach((r, i) => r.material.color.copy(matte(viz.tint(i, state))));
    if (viz.place) {
      const to = viz.place(state); let k = 0;
      for (const n in to) {
        const t = things[n], g = to[n];
        if (t.to && how !== 'instant' && t.to.some((v, i) => Math.abs(v - g[i]) > 1e-4)) {
          t.from = [t.o.position.x, t.o.position.y, t.o.position.z, t.o.visible ? t.o.scale.x : 0, t.o.rotation.y, t.o.rotation.z];
          t.p = 0; t.wait = (k++) * 0.05; t.hop = viz.hop || 0;
        } else if (!t.to && how === 'drop') { t.from = [g[0], g[1] + 2.4, g[2], 0, g[4] - 0.9, g[5]]; t.p = 0; t.wait = 0.1 + (k++) * 0.09; t.hop = 0; }
        else if (how === 'instant') t.p = 1;
        t.to = g; pose(t);
      }
    }
    if (m.fruit) {
      fruitAt = m.fruit;
      if (how === 'instant') fruitP = 1;
    } else { fruitAt = null; fruitP = 0; }
    coins.instanceColor.needsUpdate = true;
    if (viz.plain) ground.visible = false; else ground.visible = true;
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }

  function show(v, el, state, how) {
    viz = v; view = el; orbit = { az: 0, el: 0 }; fruitP = 0;
    el.prepend(canvas);
    groundMat.opacity = v.dark ? 0.42 : 0.17;
    build();
    for (let i = 0; i < slots.length; i++) write(i);
    coins.instanceMatrix.needsUpdate = true;
    resize();
    intro = how === 'instant' ? 1 : 0;
    reveal = how === 'instant' || !ribbons.length ? 1 : 0;
    ground.position.y = (v.floor || 0) - 0.005;
    update(state, how);
  }

  function project(x, y, z) {
    V.set(x, y, z).project(camera);
    return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H];
  }

  function tick(ts) {
    const raw = ts - last, dt = Math.min(0.05, raw / 1000); last = ts;
    if (!viz || !W) return;
    let moving = false;
    if (intro < 1) { intro = Math.min(1, intro + dt / 1.6); dirty = true; }
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i], goal = s.on ? 1 : 0;
      if (s.p === goal) continue;
      moving = true;
      if (s.on && s.wait > 0) { s.wait -= dt; continue; }
      s.p = s.on ? Math.min(1, s.p + dt / 0.5) : Math.max(0, s.p - dt / 0.18);
      write(i);
    }
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (!b.goal) continue;
      let far = 0;
      for (let k = 0; k < 6; k++) far = Math.max(far, Math.abs(b.goal[k] - b.now[k]));
      if (!far) continue;
      moving = true;
      if (b.wait > 0) { b.wait -= dt; continue; }
      const q = 1 - Math.exp(-dt * 7);
      for (let k = 0; k < 6; k++) b.now[k] = far < 0.01 ? b.goal[k] : b.now[k] + (b.goal[k] - b.now[k]) * q;
      writeBox(i); bars.instanceMatrix.needsUpdate = true;
    }
    if (ribbons.length && (reveal < 1 || dirty)) {
      if (reveal < 1) { reveal = Math.min(1, reveal + dt / 2.4); moving = true; }
      const e = reveal < 0.5 ? 2 * reveal * reveal : 1 - Math.pow(-2 * reveal + 2, 2) / 2;
      for (const m of ribbons) { const u = m.userData, q = Math.max(0, Math.min(1, (e - u.from) / (u.to - u.from))); m.geometry.setDrawRange(0, Math.floor(u.n / 3 * q) * 3); }
    }
    for (const n in things) {
      const t = things[n];
      if (t.p >= 1) continue;
      moving = true;
      if (t.wait > 0) { t.wait -= dt; continue; }
      t.p = Math.min(1, t.p + dt / 0.75); pose(t);
    }
    if (fruitAt && fruitP < 1 && !moving) { fruitP = Math.min(1, fruitP + dt / 0.7); dirty = true; renderer.shadowMap.needsUpdate = true; }
    fruit.visible = !!fruitAt && fruitP > 0;
    if (fruit.visible) {
      const b = 1 + 2.2 * Math.pow(fruitP - 1, 3) + 1.2 * Math.pow(fruitP - 1, 2);
      fruit.scale.setScalar(Math.max(0.001, b) * fruitAt[3]);
      fruit.position.set(fruitAt[0], fruitAt[1] + 1.2 * fruitAt[3] * b, fruitAt[2]);
      fruit.rotation.set(0.06, -0.35, -0.12);
    }
    if (moving) { coins.instanceMatrix.needsUpdate = true; renderer.shadowMap.needsUpdate = true; dirty = true; }
    if (!dirty) { frames = 0; return; }
    dirty = false;
    place();
    renderer.render(scene, camera);
    opts.onRender(project);
    /* On a slow machine, draw fewer pixels; if that is not enough, hand over to the flat drawing. */
    if (raw < 1000 && ++frames > 6) {
      slow = slow * 0.9 + raw * 0.1;
      if (slow > 45 && frames > 30 && !opts.force) {
        frames = 0; slow = 0;
        if (quality > 0.55) { quality *= 0.72; if (quality < 0.8) renderer.shadowMap.enabled = false; coins.material.needsUpdate = groundMat.needsUpdate = true; resize(); }
        else opts.onTooSlow();
      }
    }
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); opts.onTooSlow(); });

  return {
    show, update, resize, tick, canvas,
    drag(dx, dy) { orbit.az = Math.max(-0.7, Math.min(0.7, orbit.az - dx * 0.005)); orbit.el = Math.max(-0.3, Math.min(0.6, orbit.el + dy * 0.004)); dirty = true; },
    rest() { viz = null; },
    destroy() { viz = null; canvas.remove(); renderer.dispose(); },
    settled() { return !viz || !W || !dirty && intro === 1 && slots.every(s => s.p === (s.on ? 1 : 0)) && (!fruitAt || fruitP === 1) && reveal === 1 && boxes.every(b => b.goal && b.goal.every((g, i) => g === b.now[i])) && Object.values(things).every(t => t.p >= 1); }
  };
}
