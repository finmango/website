/* Millionaire Mindset deck: the 3D stage.
   One WebGL canvas moves from slide to slide. It draws stacks of coins described by a "viz"
   (see js/millionaire-deck.js) and only renders while something is moving, so a slide that is
   sitting still costs nothing. js/vendor/three-deck.min.js is a trimmed three.js bundle
   (0.188, built with esbuild); rebuild steps are in docs/MILLIONAIRE-DECK.md. */
import * as T from './vendor/three-deck.min.js?v=1';

export const THICK = 0.24;
const MAX_COINS = 900;
const COLORS = { gold: '#FFC233', pale: '#FFDA8A', mango: '#FF8A0A', leaf: '#6FB817', silver: '#F1EEE6' };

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

  let viz = null, view = null, slots = [], fruitP = 0, fruitAt = null, cam = null, intro = 1, orbit = { az: 0, el: 0 };
  let quality = 1, slow = 0, frames = 0, last = 0, W = 0, H = 0;
  const M = new T.Object3D(), V = new T.Vector3();

  /* Move the camera back until every stack fits the view, and centre what it sees. */
  function frame() {
    const f = viz.frame(opts.isTall()), pts = [];
    for (const s of viz.model(viz.full).stacks) {
      const n = s.runs.reduce((t, r) => t + r[1], 0) * THICK;
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) pts.push(new T.Vector3(s.x + dx, 0, s.z + dz), new T.Vector3(s.x + dx, n, s.z + dz));
    }
    for (const p of f.also || []) pts.push(new T.Vector3(...p));
    const dir = new T.Vector3(Math.sin(f.az) * Math.cos(f.el), Math.sin(f.el), Math.cos(f.az) * Math.cos(f.el));
    const right = new T.Vector3(Math.cos(f.az), 0, -Math.sin(f.az)), up = dir.clone().cross(right);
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
    viz.model(viz.full).stacks.forEach((s, si) => {
      const n = s.runs.reduce((t, r) => t + r[1], 0);
      for (let i = 0; i < n && slots.length < MAX_COINS; i++) {
        const id = slots.length;
        slots.push({ si, i, x: s.x + jitter(id) * 0.035, z: s.z + jitter(id + 500) * 0.035, y: i * THICK, r: jitter(id + 900) * 0.5 + 0.35, on: false, p: 0, wait: 0 });
      }
    });
    coins.count = slots.length;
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
    m.stacks.forEach((s, si) => { at[si] = []; for (const [c, n] of s.runs) for (let i = 0; i < n; i++) at[si].push(c); });
    let fresh = 0;
    slots.forEach((s, id) => {
      const c = at[s.si] && at[s.si][s.i], on = !!c;
      if (on) coins.setColorAt(id, palette[c]);
      if (on && !s.on && how === 'drop') { s.wait = viz.delay ? viz.delay(s.si, s.i) : fresh * 0.004; fresh++; }
      if (on !== s.on && how === 'instant') { s.p = on ? 1 : 0; s.wait = 0; write(id); }
      s.on = on;
    });
    if (how === 'instant') coins.instanceMatrix.needsUpdate = true;
    if (m.fruit) {
      fruitAt = m.fruit;
      if (how === 'instant') fruitP = 1;
    } else { fruitAt = null; fruitP = 0; }
    coins.instanceColor.needsUpdate = true;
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
    settled() { return !viz || !W || !dirty && intro === 1 && slots.every(s => s.p === (s.on ? 1 : 0)) && (!fruitAt || fruitP === 1); }
  };
}
