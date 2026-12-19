/* ฟาร์มสองเรา: the 3D world, built from simple shapes with soft warm light */
import * as THREE from 'three';
import { PLOTS, TREES, BUILD, FACTORIES } from './data.js';
import { iconCanvas } from './icons.js';

export const W = 64, D = 48; // ground size (x -32..32, z -24..24)
const M = {}; // material cache
export function mat(col, o = {}) {
  const k = col + JSON.stringify(o); if (M[k]) return M[k];
  return (M[k] = new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: .85, metalness: 0 }, o)));
}
const G = {
  box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 18, 12), sphLo: new THREE.IcosahedronGeometry(1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14), cone: new THREE.ConeGeometry(1, 1, 8), cap: new THREE.CapsuleGeometry(.5, 1, 6, 12),
  tor: new THREE.TorusGeometry(1, .12, 8, 24)
};
function mesh(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, parent) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true;
  if (parent) parent.add(o); return o;
}
const rnd = (() => { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export function glowTex(inner = 'rgba(255,240,180,1)', mid = 'rgba(255,210,110,.35)') {
  return canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(.35, mid); g.addColorStop(1, 'rgba(255,200,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
}
export function starTex() {
  return canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.2, 'rgba(255,250,210,.6)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fffef0'; x.beginPath(); x.moveTo(32, 2); x.quadraticCurveTo(34, 30, 62, 32); x.quadraticCurveTo(34, 34, 32, 62); x.quadraticCurveTo(30, 34, 2, 32); x.quadraticCurveTo(30, 30, 32, 2); x.fill();
  });
}

/* where the ground is dirt (paths, yards and fields) */
const DIRT_RECTS = [[-11, -23, 30, 8.5], [-5.5, -5.5, 15, 10.5], [-29, -23, -9, -7.5], [17, -10, 26, 13.5]];
const DIRT_PATHS = [[[-9, -12], [-5, -8], [-4, -4]], [[10, -8], [18, -6], [22, -6]], [[18, -4], [19, 4], [19, 12], [13, 14]], [[2, 9], [-2, 13], [-6, 14]], [[-9, -4], [-15, 2], [-20, 6]], [[13, 9], [13, 13]]];
function paintDirt(x, s, edge) {
  const tx = v => (v + 32) * s, tz = v => (v + 24) * s;
  x.fillStyle = x.strokeStyle = edge;
  for (const [a, b, c, d] of DIRT_RECTS) { x.beginPath(); x.roundRect(tx(a), tz(b), (c - a) * s, (d - b) * s, 2.2 * s); x.fill(); }
  x.lineWidth = 2.6 * s; x.lineCap = x.lineJoin = 'round';
  for (const p of DIRT_PATHS) { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(tx(a), tz(b)) : x.moveTo(tx(a), tz(b))); x.stroke(); }
}
let dirtMask = null;
export function isDirt(px, pz) {
  if (!dirtMask) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const x = cv.getContext('2d'); paintDirt(x, 4, '#fff'); dirtMask = x.getImageData(0, 0, 256, 192).data; }
  const i = (Math.floor((pz + 24) * 4) * 256 + Math.floor((px + 32) * 4)) * 4; return dirtMask[i + 3] > 40;
}
function groundTex() {
  return canvasTex(2048, 1536, (x, w, h) => {
    const s = 32; x.fillStyle = '#86c25a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const r = 6 + rnd() * 40; x.fillStyle = rnd() < .5 ? 'rgba(170,220,110,.12)' : 'rgba(70,130,50,.1)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, r, 0, 7); x.fill(); }
    x.save(); x.filter = 'blur(10px)'; paintDirt(x, s, '#c99c64'); x.restore();
    x.save(); x.filter = 'blur(3px)'; x.translate(0, 0); paintDirt(x, s * 1, '#d8b07a'); x.restore();
    // grass strands and dirt pebbles
    for (let i = 0; i < 26000; i++) {
      const a = rnd() * w, b = rnd() * h, dirt = isDirt(a / s - 32, b / s - 24);
      if (dirt) { if (rnd() < .45) { x.fillStyle = ['#b98a55', '#e8c995', '#a97c4a', '#f0d6a8'][i % 4]; x.beginPath(); x.ellipse(a, b, 1.5 + rnd() * 3, 1 + rnd() * 2, rnd() * 3, 0, 7); x.fill(); } }
      else { x.strokeStyle = ['#5f9e43', '#9fd56f', '#74b44f', '#b6e48a'][i % 4]; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (rnd() - .5) * 5, b - 5 - rnd() * 6); x.stroke(); }
    }
  });
}
function soilTex() {
  return canvasTex(128, 128, (x) => {
    x.fillStyle = '#8e5a33'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 4; i++) { const y = 14 + i * 32; x.fillStyle = '#7a4a28'; x.fillRect(4, y + 10, 120, 8); x.fillStyle = '#a06a40'; x.fillRect(4, y + 4, 120, 6); }
    for (let i = 0; i < 260; i++) { x.fillStyle = rnd() < .5 ? '#6e4224' : '#b07a4c'; x.fillRect(rnd() * 128, rnd() * 128, 2, 2); }
  });
}
function plankTex(base, line) {
  return canvasTex(256, 256, (x) => { x.fillStyle = base; x.fillRect(0, 0, 256, 256); x.strokeStyle = line; x.lineWidth = 3; for (let y = 0; y < 256; y += 32) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(rnd() * 256, rnd() * 256, 30, 2); } }, [2, 1]);
}
function shingleTex(base, dark) {
  return canvasTex(256, 256, (x) => { x.fillStyle = base; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { x.fillStyle = (r + c) % 3 ? dark : base; x.beginPath(); x.roundRect(c * 32 - (r % 2) * 16, r * 32, 30, 30, [0, 0, 10, 10]); x.fill(); x.strokeStyle = 'rgba(0,0,0,.15)'; x.stroke(); } }, [2, 2]);
}
function stripeTex(a, b) { return canvasTex(128, 32, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 16, 0, 16, 32); } }); }

/* ---------- builders ---------- */
const colliders = [];
const addBox = (x, z, hw, hd) => colliders.push({ b: 1, x, z, hw, hd });
const addCirc = (x, z, r) => colliders.push({ b: 0, x, z, r });
export function collide(p, rad = .35) {
  for (const c of colliders) {
    if (c.b) {
      const dx = p.x - c.x, dz = p.z - c.z, ox = c.hw + rad - Math.abs(dx), oz = c.hd + rad - Math.abs(dz);
      if (ox > 0 && oz > 0) { if (ox < oz) p.x += Math.sign(dx || 1) * ox; else p.z += Math.sign(dz || 1) * oz; }
    } else { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + rad; if (d < m && d > 1e-4) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } }
  }
  p.x = Math.max(-30, Math.min(30, p.x)); p.z = Math.max(-22, Math.min(21, p.z));
}

function fence(scene, pts, gapAt = []) {
  const post = mat(0x8a5a33), rail = mat(0xa8774a), cap = mat(0xc08d5c);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / 1.3)), ang = Math.atan2(z2 - z1, x2 - x1);
    for (let k = 0; k <= n; k++) { const x = x1 + (x2 - x1) * k / n, z = z1 + (z2 - z1) * k / n; if (gapAt.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 1.1)) continue; mesh(G.box, post, x, .38, z, .16, .76, .16, scene); mesh(G.box, cap, x, .78, z, .2, .06, .2, scene); }
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n, x = x1 + (x2 - x1) * (a + b) / 2, z = z1 + (z2 - z1) * (a + b) / 2;
      if (gapAt.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 1.1)) continue;
      for (const y of [.36, .62]) { const r = mesh(G.box, rail, x, y, z, L / n, .08, .07, scene); r.rotation.y = -ang; }
      const hw = Math.abs(Math.cos(ang)) * L / n / 2 + .08, hd = Math.abs(Math.sin(ang)) * L / n / 2 + .08; addBox(x, z, hw, hd);
    }
  }
}

function gableRoof(w, d, h, m, over = .5) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 - over, 0); sh.lineTo(0, h); sh.lineTo(w / 2 + over, 0); sh.lineTo(-w / 2 - over, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d + over * 2, bevelEnabled: false }); g.translate(0, 0, -(d + over * 2) / 2);
  const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o;
}
function windowBox(g, x, y, z, w = 1, h = .8, glow) {
  mesh(G.box, mat(0xffffff), x, y, z, w + .16, h + .16, .08, g);
  const glass = glow ? new THREE.MeshStandardMaterial({ color: 0x9fd0f0, emissive: 0xffc870, emissiveIntensity: 0 }) : mat(0x86bde8, { roughness: .2 });
  const p = mesh(G.box, glass, x, y, z + .03, w, h, .06, g); mesh(G.box, mat(0xffffff), x, y, z + .07, .06, h, .03, g); mesh(G.box, mat(0xffffff), x, y, z + .07, w, .06, .03, g);
  return p;
}

function barn(scene) {
  const g = new THREE.Group(), [bx, bz] = BUILD.barn; g.position.set(bx, 0, bz);
  const wall = new THREE.MeshStandardMaterial({ map: plankTex('#f3d58c', '#d9b466'), roughness: .9 });
  mesh(G.box, wall, 0, 2, 0, 8, 4, 5, g);
  const trim = mat(0x8a5a33); for (const x of [-4, 4]) mesh(G.box, trim, x, 2, 2.5, .3, 4.1, .3, g); mesh(G.box, trim, 0, 4, 2.52, 8.3, .3, .3, g);
  mesh(G.box, mat(0x9b5f33), 0, 1.4, 2.52, 2.4, 2.8, .1, g);
  for (const s of [1, -1]) { const b = mesh(G.box, mat(0x7a4526), 0, 1.4, 2.6, 3.4, .22, .06, g); b.rotation.z = s * Math.atan2(2.8, 2.4); }
  const fr = mat(0xfff3dc); mesh(G.box, fr, 0, 2.86, 2.6, 2.7, .16, .1, g); for (const x of [-1.27, 1.27]) mesh(G.box, fr, x, 1.4, 2.6, .16, 2.9, .1, g);
  windowBox(g, -2.6, 2.2, 2.55, 1.2, 1); windowBox(g, 2.6, 2.2, 2.55, 1.2, 1);
  const roof = gableRoof(8, 5, 2.6, new THREE.MeshStandardMaterial({ map: shingleTex('#c9573f', '#b84a35'), roughness: .8 }), .6); roof.position.y = 4; g.add(roof);
  const gab = new THREE.Shape(); gab.moveTo(-4, 0); gab.lineTo(0, 2.6); gab.lineTo(4, 0);
  const gw = new THREE.Mesh(new THREE.ShapeGeometry(gab), mat(0xf3d58c)); gw.position.set(0, 4, 2.51); g.add(gw);
  mesh(G.cyl, fr, 0, 5.1, 2.56, .55, .08, .55, g).rotation.x = Math.PI / 2; mesh(G.cyl, mat(0x8a5a33), 0, 5.1, 2.6, .42, .08, .42, g).rotation.x = Math.PI / 2;
  // hay bales and sacks around it
  for (const [x, z] of [[-5.2, 1.5], [-5.4, -.4], [5.3, 2]]) { const h = mesh(G.cyl, mat(0xe9c060), x, .55, z, .55, 1.2, .55, g); h.rotation.z = Math.PI / 2; mesh(G.cyl, mat(0xd6a84a), x, .55, z, .4, 1.22, .4, g).rotation.z = Math.PI / 2; }
  scene.add(g); addBox(bx, bz, 4.4, 2.7);
  return g;
}

function house(scene) {
  const g = new THREE.Group(), [hx, hz] = BUILD.house; g.position.set(hx, 0, hz);
  mesh(G.box, mat(0xf4efe6), 0, 1.75, 0, 9, 3.5, 5, g); mesh(G.box, mat(0xb8a890), 0, .2, 0, 9.2, .4, 5.2, g);
  const roof = gableRoof(5, 9, 2.4, new THREE.MeshStandardMaterial({ map: shingleTex('#5b7390', '#4a5f78'), roughness: .75 }), .5); roof.position.y = 3.5; roof.rotation.y = Math.PI / 2; g.add(roof);
  mesh(G.box, mat(0x9a8f84), 3, 5, -1, .7, 1.8, .7, g);
  mesh(G.box, mat(0x8a6a50), 0, 1.2, 2.53, 1.2, 2.2, .1, g); mesh(G.sph, mat(0xf2d27a, { metalness: .5, roughness: .3 }), .4, 1.2, 2.6, .07, .07, .07, g);
  const lit = [];
  for (const x of [-2.8, 2.8]) {
    lit.push(windowBox(g, x, 1.9, 2.52, 1.4, 1, true));
    mesh(G.box, mat(0xa8774a), x, 1.25, 2.75, 1.5, .3, .4, g);
    for (let i = 0; i < 5; i++) mesh(G.sph, mat([0xff8fbf, 0xffe36b, 0xff6b8f, 0xc9b8ff, 0xffffff][i]), x - .55 + i * .28, 1.48, 2.78, .13, .13, .13, g);
  }
  // porch steps and potted plants
  mesh(G.box, mat(0xc9b8a0), 0, .12, 3, 2, .24, 1, g);
  for (const x of [-1.4, 1.4]) { mesh(G.cyl, mat(0xc0703f), x, .3, 3.1, .28, .6, .28, g); mesh(G.sphLo, mat(0x4e9e4a, { flatShading: true }), x, .85, 3.1, .45, .45, .45, g); }
  scene.add(g); addBox(hx, hz, 4.7, 2.7); return lit;
}

function shop(scene) {
  const g = new THREE.Group(), [x0, z0] = BUILD.shop; g.position.set(x0, 0, z0);
  const wood = mat(0xa8774a);
  mesh(G.box, wood, 0, .55, 0, 3.6, 1.1, 1.2, g); mesh(G.box, mat(0xc08d5c), 0, 1.13, 0, 3.8, .1, 1.4, g);
  for (const x of [-1.75, 1.75]) for (const z of [-.6, .6]) mesh(G.box, mat(0x8a5a33), x, 1.4, z, .14, 2.8, .14, g);
  const aw = mesh(G.box, new THREE.MeshStandardMaterial({ map: stripeTex('#e8584a', '#fff3dc') }), 0, 2.85, .2, 4.2, .12, 2, g); aw.rotation.x = .28;
  for (let i = 0; i < 4; i++) { const cx = -1.2 + i * .8; mesh(G.box, mat(0xc08d5c), cx, 1.3, 0, .62, .3, .62, g); for (let k = 0; k < 5; k++) mesh(G.sph, mat([0xe8483a, 0xff8f3a, 0xffd54d, 0x8fd463][i]), cx + (k % 3 - 1) * .17, 1.5, (k > 2 ? .1 : -.1), .14, .14, .14, g); }
  const sign = mesh(G.box, mat(0xfff3dc), 0, 3.35, .5, 1.6, .5, .08, g);
  scene.add(g); addBox(x0, z0, 1.9, .8); return g;
}

function board(scene) {
  const g = new THREE.Group(), [x0, z0] = BUILD.board; g.position.set(x0, 0, z0);
  for (const x of [-1.3, 1.3]) mesh(G.box, mat(0x8a5a33), x, 1.2, 0, .18, 2.4, .18, g);
  mesh(G.box, mat(0xb98454), 0, 1.6, 0, 2.8, 1.5, .14, g);
  for (let i = 0; i < 6; i++) { const p = mesh(G.box, mat([0xfff8e7, 0xffe9a8, 0xffd9e2][i % 3]), -.9 + (i % 3) * .9, 1.95 - Math.floor(i / 3) * .7, .09, .65, .5, .02, g); p.rotation.z = (rnd() - .5) * .2; mesh(G.sph, mat(0xe8483a), p.position.x, p.position.y + .2, .12, .05, .05, .05, g); }
  const roof = gableRoof(3, .8, .5, mat(0xc9573f), .2); roof.position.y = 2.4; g.add(roof);
  // the delivery truck parked beside the board
  const t = new THREE.Group(); t.position.set(4.2, 0, .6); g.add(t);
  mesh(G.box, mat(0xe8584a), -1.2, .95, 0, 1.4, 1.3, 1.7, t); windowBox(t, -1.2, 1.25, .86, .9, .5);
  mesh(G.box, mat(0xb98454), .8, .75, 0, 2.8, .25, 1.8, t); mesh(G.box, mat(0xd8b07a), .8, 1.1, .85, 2.8, .5, .08, t); mesh(G.box, mat(0xd8b07a), .8, 1.1, -.85, 2.8, .5, .08, t);
  for (const [x, z] of [[.3, .3], [1.2, -.3], [.9, .4]]) mesh(G.box, mat(0xc08d5c), x, 1.15, z, .6, .55, .55, t);
  for (const x of [-1.2, 1.4]) for (const z of [-.9, .9]) { const w = mesh(G.cyl, mat(0x333333), x, .35, z, .35, .2, .35, t); w.rotation.x = Math.PI / 2; mesh(G.cyl, mat(0xdddddd), x, .35, z * 1.06, .15, .05, .15, t).rotation.x = Math.PI / 2; }
  scene.add(g); addBox(x0, z0, 1.5, .3); addBox(x0 + 4.4, z0 + .6, 2.6, 1);
  return g;
}

function factory(scene, id) {
  const f = FACTORIES[id], [x0, z0] = BUILD[id], g = new THREE.Group(); g.position.set(x0, 0, z0);
  mesh(G.box, new THREE.MeshStandardMaterial({ map: plankTex('#fbf3e2', '#e6d6b8'), roughness: .9 }), 0, 1.4, 0, 4.6, 2.8, 3.6, g);
  mesh(G.box, mat(0x8a5a33), 0, .1, 0, 4.8, .2, 3.8, g);
  const roof = gableRoof(3.6, 4.6, 1.8, mat(f.roof), .4); roof.position.y = 2.8; roof.rotation.y = Math.PI / 2; g.add(roof);
  mesh(G.box, mat(0x9b5f33), 0, 1, 1.82, 1.2, 2, .1, g);
  const win = windowBox(g, -1.5, 1.6, 1.82, .9, .8, true), win2 = windowBox(g, 1.5, 1.6, 1.82, .9, .8, true);
  mesh(G.cyl, mat(0x9a8f84), 1.4, 4.3, -.6, .3, 1.6, .3, g);
  const sm = new THREE.Group(); sm.position.set(1.4, 5.2, -.6); g.add(sm);
  for (let i = 0; i < 4; i++) { const s = mesh(G.sph, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7, roughness: 1 }), 0, i * .5, 0, .3, .3, .3, sm); s.castShadow = false; }
  const sign = new THREE.Mesh(new THREE.CircleGeometry(.55, 24), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, x => { x.fillStyle = '#fff8e7'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.drawImage(iconCanvas({ mill: 'cfeed', bakery: 'bread', dairy: 'cheese', juice: 'ojuice' }[id], 96), 16, 16); }) }));
  sign.position.set(0, 2.45, 1.86); g.add(sign);
  scene.add(g); addBox(x0, z0, 2.5, 2);
  return { g, smoke: sm, wins: [win, win2] };
}

function orangeTree(scene, x, z, i) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rnd() * 6;
  mesh(G.cyl, mat(0x7a5130), 0, .9, 0, .22, 1.8, .22, g);
  const leaf = [mat(0x3f8f3e, { flatShading: true }), mat(0x4a9a42, { flatShading: true }), mat(0x5cb24c, { flatShading: true })];
  for (const [a, b, c, s] of [[0, 2.4, 0, 1.3], [.8, 2.1, .3, .9], [-.8, 2.1, -.2, .95], [.2, 3.1, -.3, .85], [-.3, 2.2, .8, .85], [.2, 2.2, -.8, .85]]) mesh(G.sphLo, leaf[Math.floor(rnd() * 3)], a, b, c, s, s * .9, s, g);
  const fruit = new THREE.Group(); g.add(fruit);
  for (let k = 0; k < 12; k++) { const a = rnd() * 6.28, h = 1.8 + rnd() * 1.4, r = 1.05 + rnd() * .35; mesh(G.sph, mat(0xff962e, { roughness: .5 }), Math.cos(a) * r, h, Math.sin(a) * r, .17, .17, .17, fruit); }
  scene.add(g); addCirc(x, z, .5);
  return { g, fruit, x, z, i };
}
function roundTree(scene, x, z, s = 1, pine) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  mesh(G.cyl, mat(0x7a5130), 0, .8, 0, .22, 1.6, .22, g);
  if (pine) for (let i = 0; i < 3; i++) mesh(G.cone, mat(i % 2 ? 0x2f7a46 : 0x3b8a50, { flatShading: true }), 0, 2 + i * .9, 0, 1.5 - i * .35, 1.6, 1.5 - i * .35, g);
  else for (const [a, b, c, k] of [[0, 2.4, 0, 1.4], [.7, 2, .4, 1], [-.7, 2.1, -.3, 1], [0, 3.1, 0, .9]]) mesh(G.sphLo, mat([0x4e9e4a, 0x5fb455, 0x3f8f3e][Math.floor(rnd() * 3)], { flatShading: true }), a, b, c, k, k * .9, k, g);
  scene.add(g); addCirc(x, z, .45 * s);
}

function pond(scene) {
  const [x0, z0] = BUILD.pond, g = new THREE.Group(); g.position.set(x0, 0, z0);
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshStandardMaterial({ color: 0x6cc7e8, roughness: .08, metalness: .2, emissive: 0x1a5a7a, emissiveIntensity: .25 }));
  water.rotation.x = -Math.PI / 2; water.position.y = .03; water.scale.set(1.3, 1, 1); water.receiveShadow = true; g.add(water);
  const rim = new THREE.Mesh(new THREE.CircleGeometry(3.5, 40), mat(0x9fb0a8)); rim.rotation.x = -Math.PI / 2; rim.position.y = .02; rim.scale.set(1.3, 1, 1); g.add(rim);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; mesh(G.sphLo, mat([0xc9c2b4, 0xb0a898, 0xd6d0c4][i % 3], { flatShading: true }), Math.cos(a) * 4.3, .12, Math.sin(a) * 3.4, .35 + rnd() * .25, .22, .35, g); }
  for (const [a, b] of [[-1.5, .5], [1.2, -.8], [.3, 1.2]]) { const p = mesh(new THREE.CircleGeometry(.45, 16, .4, 5.6), mat(0x5fae45), a, .06, b, 1, 1, 1, g); p.rotation.x = -Math.PI / 2; }
  mesh(G.sph, mat(0xff9fc6), -1.4, .14, .4, .14, .1, .14, g);
  for (let i = 0; i < 14; i++) { const a = 2.4 + rnd() * 1.4; mesh(G.cyl, mat(0x5f9e43), Math.cos(a) * 4 + rnd() * .5, .5, Math.sin(a) * 3.2, .04, 1, .04, g); }
  scene.add(g); colliders.push({ b: 0, x: x0, z: z0, r: 3.6 }); return water;
}

function lamp(scene, x, z) {
  mesh(G.cyl, mat(0x4a3a30), x, 1.2, z, .07, 2.4, .07, scene); mesh(G.box, mat(0x4a3a30), x, 2.45, z, .36, .1, .36, scene);
  const bulb = mesh(G.box, new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffc870, emissiveIntensity: .3 }), x, 2.25, z, .26, .34, .26, scene);
  addCirc(x, z, .15); return bulb;
}

/* ---------- crops: 3 growth stages ---------- */
const CM = {
  leaf: mat(0x5fae45), leaf2: mat(0x86d46c), dark: mat(0x3f8a3a), gold: mat(0xf2c043, { roughness: .6 }), stalk: mat(0xc9952c),
  orange: mat(0xff8a2e, { roughness: .5 }), red: mat(0xe8483a, { roughness: .35 }), yellow: mat(0xffd54d, { roughness: .5 }),
  cab: mat(0x8fd463), cabIn: mat(0xc4ef96), straw: mat(0xe8364f, { roughness: .35 }), pump: mat(0xf08a2a, { roughness: .55 }), stem: mat(0x6b4a2a)
};
function plantMesh(crop, st) {
  const g = new THREE.Group(); const m = (geo, mm, x, y, z, a, b, c) => mesh(geo, mm, x, y, z, a, b, c, g);
  if (st === 0) { for (const s of [-1, 1]) { const l = m(G.sph, CM.leaf2, s * .09, .1, 0, .1, .03, .06); l.rotation.z = s * .5; } m(G.cyl, CM.leaf, 0, .05, 0, .015, .1, .015); return g; }
  const big = st === 2;
  switch (crop) {
    case 'wheat': for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, r = .14, x = Math.cos(a) * r, z = Math.sin(a) * r, h = big ? .75 : .45; const s = m(G.cyl, big ? CM.stalk : CM.leaf, x, h / 2, z, .018, h, .018); s.rotation.z = x * .6; s.rotation.x = -z * .6; if (big) m(G.sph, CM.gold, x * 1.5, h + .05, z * 1.5, .05, .13, .05); } break;
    case 'carrot': for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; const c = m(G.cone, CM.leaf, Math.cos(a) * .06, big ? .28 : .18, Math.sin(a) * .06, .06, big ? .4 : .26, .06); c.rotation.z = Math.cos(a) * .4; c.rotation.x = -Math.sin(a) * .4; } if (big) m(G.sph, CM.orange, 0, .04, 0, .13, .1, .13); break;
    case 'corn': { const h = big ? 1.15 : .6; m(G.cyl, CM.leaf, 0, h / 2, 0, .04, h, .04); for (let i = 0; i < 4; i++) { const l = m(G.cone, CM.dark, 0, h * (.3 + i * .15), 0, .05, .55, .02); l.rotation.z = (i % 2 ? 1 : -1) * 1; l.rotation.y = i; } if (big) { m(G.cap, CM.yellow, .1, h * .62, 0, .12, .2, .12).rotation.z = -.3; m(G.cap, CM.yellow, -.1, h * .5, .05, .11, .18, .11).rotation.z = .3; } break; }
    case 'tomato': m(G.cyl, CM.stem, 0, .4, 0, .02, .8, .02); m(G.sphLo, CM.dark, 0, .4, 0, .26, big ? .34 : .22, .26); if (big) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; m(G.sph, CM.red, Math.cos(a) * .22, .3 + (i % 2) * .2, Math.sin(a) * .22, .08, .08, .08); } break;
    case 'cabbage': { const s = big ? 1 : .6; m(G.sph, CM.leaf, 0, .12 * s, 0, .3 * s, .18 * s, .3 * s); m(G.sph, CM.cab, 0, .2 * s, 0, .22 * s, .2 * s, .22 * s); if (big) m(G.sph, CM.cabIn, 0, .3, 0, .13, .12, .13); break; }
    case 'strawberry': for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; m(G.sph, CM.leaf, Math.cos(a) * .14, .1, Math.sin(a) * .14, .13, .04, .1).rotation.y = a; } if (big) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .6; const b = m(G.cone, CM.straw, Math.cos(a) * .2, .08, Math.sin(a) * .2, .06, .12, .06); b.rotation.x = Math.PI; } break;
    case 'pumpkin': for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28; m(G.sph, CM.dark, Math.cos(a) * .25, .05, Math.sin(a) * .25, .16, .03, .14); } if (big) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; m(G.sph, CM.pump, Math.cos(a) * .1, .2, Math.sin(a) * .1, .2, .2, .2); } m(G.cyl, CM.stem, 0, .42, 0, .03, .12, .03); } else m(G.sph, CM.leaf2, 0, .12, 0, .12, .1, .12); break;
  }
  return g;
}

export function buildPlot(scene, i, soilMat, wetMat) {
  const [x, z] = PLOTS[i], g = new THREE.Group(); g.position.set(x, 0, z);
  const soil = mesh(G.box, soilMat, 0, .09, 0, 2.2, .18, 2.2, g); soil.castShadow = false;
  const lip = mesh(G.box, mat(0x6e4526), 0, .04, 0, 2.36, .08, 2.36, g); lip.castShadow = false;
  const plants = new THREE.Group(); g.add(plants);
  scene.add(g); return { g, soil, plants, x, z, key: '', soilMat, wetMat };
}
export function setPlot(v, crop, st, wet) {
  const k = crop ? crop + st : '';
  v.soil.material = wet ? v.wetMat : v.soilMat;
  if (v.key === k) return; v.key = k; v.plants.clear();
  if (!crop) return;
  for (const [a, b] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) { const p = plantMesh(crop, st); p.position.set(a, .18, b); p.rotation.y = rnd() * 6; v.plants.add(p); }
}

/* ---------- animals ---------- */
export function cowMesh() {
  const g = new THREE.Group(), w = mat(0xfbf8f2), blk = mat(0x2e2a2a), pink = mat(0xf7b8b0);
  const body = new THREE.Group(); g.add(body);
  mesh(G.cap, w, 0, .85, 0, .7, .8, .7, body).rotation.z = Math.PI / 2;
  for (const [x, y, z, s] of [[.3, 1.15, .2, .28], [-.35, .95, -.33, .25], [.1, .8, .35, .2]]) mesh(G.sph, blk, x, y, z, s, s * .6, s, body);
  const head = new THREE.Group(); head.position.set(-.95, 1.15, 0); g.add(head);
  mesh(G.box, w, 0, 0, 0, .5, .5, .45, head); mesh(G.box, pink, -.28, -.1, 0, .14, .28, .4, head);
  for (const s of [-1, 1]) { mesh(G.sph, mat(0x222222), -.24, .08, s * .15, .045, .045, .045, head); mesh(G.cone, mat(0xe9d9a8), .05, .33, s * .15, .05, .18, .05, head); mesh(G.box, w, .05, .18, s * .3, .08, .12, .22, head); }
  const legs = []; for (const [x, z] of [[-.4, -.22], [-.4, .22], [.4, -.22], [.4, .22]]) { const l = new THREE.Group(); l.position.set(x, .55, z); g.add(l); mesh(G.box, w, 0, -.25, 0, .16, .5, .16, l); mesh(G.box, mat(0x4a3a30), 0, -.47, 0, .17, .08, .17, l); legs.push(l); }
  mesh(G.cyl, w, .9, .9, 0, .03, .5, .03, g).rotation.z = -.6;
  g.scale.setScalar(.85); return { g, head, legs, body };
}
export function chickenMesh() {
  const g = new THREE.Group(), w = mat(0xfffdf7);
  const body = new THREE.Group(); g.add(body);
  mesh(G.sph, w, 0, .3, 0, .22, .2, .2, body); mesh(G.cone, w, .2, .38, 0, .1, .2, .14, body).rotation.z = -1;
  const head = new THREE.Group(); head.position.set(-.18, .5, 0); g.add(head);
  mesh(G.sph, w, 0, 0, 0, .12, .12, .12, head); mesh(G.box, mat(0xe8483a), 0, .12, 0, .1, .08, .04, head); mesh(G.cone, mat(0xf6b33a), -.13, -.01, 0, .04, .09, .04, head).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) mesh(G.sph, mat(0x222222), -.07, .03, s * .08, .022, .022, .022, head);
  const legs = []; for (const z of [-.07, .07]) { const l = new THREE.Group(); l.position.set(0, .14, z); g.add(l); mesh(G.cyl, mat(0xf6b33a), 0, -.07, 0, .018, .14, .018, l); legs.push(l); }
  return { g, head, legs, body };
}

/* ---------- people ---------- */
export const LOOKS = [
  { n: 'ชาวนาหมวกฟาง', shirt: 0x7cc4f0, pants: 0x8a5a33, hair: 0x3a2a20, hat: true },
  { n: 'สาวดอกไม้', shirt: 0xff9fb8, pants: 0x6b7fc4, hair: 0x6b3a2a, hat: false }
];
export function personMesh(look) {
  const L = LOOKS[look] || LOOKS[0], g = new THREE.Group(), skin = mat(0xffd9b8);
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(0, .5, s * .13); g.add(l); mesh(G.cap, mat(L.pants), 0, -.22, 0, .17, .3, .17, l); mesh(G.box, mat(0x5a3a28), .04, -.46, 0, .24, .1, .17, l); legs.push(l); }
  const body = mesh(G.cap, mat(L.shirt), 0, .82, 0, .48, .32, .42, g);
  if (!L.hat) mesh(G.cone, mat(L.shirt), 0, .62, 0, .36, .42, .36, g);
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(0, 1.02, s * .3); g.add(a); mesh(G.cap, mat(L.shirt), 0, -.16, 0, .14, .2, .14, a); mesh(G.sph, skin, 0, -.36, 0, .08, .08, .08, a); arms.push(a); }
  const head = new THREE.Group(); head.position.y = 1.45; g.add(head);
  mesh(G.sph, skin, 0, 0, 0, .36, .34, .34, head);
  mesh(G.sph, mat(L.hair), .05, .1, 0, .37, .3, .35, head);
  for (const s of [-1, 1]) { mesh(G.sph, mat(0x3a2a20), -.31, -.02, s * .12, .05, .06, .04, head); mesh(G.sph, mat(0xffaaa0), -.28, -.11, s * .2, .06, .04, .05, head); }
  if (L.hat) { mesh(G.cyl, mat(0xe9c46a), 0, .2, 0, .62, .05, .62, head); mesh(G.cyl, mat(0xf2d27a), 0, .34, 0, .3, .26, .3, head); mesh(G.cyl, mat(0xd9573f), 0, .27, 0, .31, .07, .31, head); }
  else { mesh(G.cap, mat(L.hair), .22, -.25, 0, .26, .35, .4, head); mesh(G.sph, mat(0xff8fb3), 0, .3, .28, .09, .09, .09, head); mesh(G.sph, mat(0xffe36b), 0, .3, .28, .04, .04, .04, head).position.x = -.06; }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, legs, arms, head, body };
}

/* ---------- the whole farm ---------- */
export function buildWorld(scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(240, 200), mat(0x7cb855, { roughness: 1 })); outer.rotation.x = -Math.PI / 2; outer.position.y = -.02; outer.receiveShadow = true; scene.add(outer);

  // grass tufts and wildflowers (instanced)
  const tuftGeo = new THREE.ConeGeometry(.05, .32, 3); tuftGeo.translate(0, .16, 0);
  const N = 4200, tufts = new THREE.InstancedMesh(tuftGeo, new THREE.MeshStandardMaterial({ roughness: 1 }), N), d = new THREE.Object3D(), col = new THREE.Color();
  let n = 0; for (let i = 0; i < N * 3 && n < N; i++) {
    const x = (rnd() - .5) * 62, z = (rnd() - .5) * 46; if (isDirt(x, z)) continue;
    d.position.set(x, 0, z); d.rotation.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5); d.scale.setScalar(.6 + rnd() * .9); d.updateMatrix(); tufts.setMatrixAt(n, d.matrix);
    tufts.setColorAt(n, col.setHSL(.26 + rnd() * .05, .5, .36 + rnd() * .16)); n++;
  }
  tufts.count = n; tufts.receiveShadow = true; scene.add(tufts);
  const FN = 420, flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshStandardMaterial({ roughness: .6 }), FN); n = 0;
  const fc = [0xffffff, 0xffe36b, 0xff9fc6, 0xc9b8ff, 0xffb38a];
  for (let i = 0; i < FN * 4 && n < FN; i++) { const x = (rnd() - .5) * 62, z = (rnd() - .5) * 46; if (isDirt(x, z)) continue; d.position.set(x, .2, z); d.rotation.set(0, 0, 0); d.scale.setScalar(.7 + rnd() * .6); d.updateMatrix(); flowers.setMatrixAt(n, d.matrix); flowers.setColorAt(n, col.set(fc[n % 5])); n++; }
  flowers.count = n; scene.add(flowers);

  const barnG = barn(scene), houseLit = house(scene), shopG = shop(scene), boardG = board(scene);
  const facts = {}; for (const id in FACTORIES) facts[id] = factory(scene, id);
  // barnyard fence with a gate gap facing the farm, and the field fence
  fence(scene, [[-28.5, -7.5], [-9, -7.5], [-9, -22.5]], [[-11.5, -7.5]]);
  fence(scene, [[-28.5, -7.5], [-28.5, -22.5]]);
  fence(scene, [[-5.2, -5.5], [-5.2, 9.6], [12.8, 9.6], [12.8, -5.5]], [[-5.2, 1], [12.8, 1], [4, 9.6]]);
  const trees = TREES.map(([x, z], i) => orangeTree(scene, x, z, i));
  // frame the farm with woods
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, x = Math.cos(a) * 34 + (rnd() - .5) * 4, z = Math.sin(a) * 26 + (rnd() - .5) * 4; roundTree(scene, Math.max(-36, Math.min(36, x)), Math.max(-28, Math.min(27, z)), 1.1 + rnd() * .6, rnd() < .4); }
  for (const [x, z] of [[-29, 18], [-29, 8], [28, 19], [29, -14], [-12, 19], [26, -20]]) roundTree(scene, x, z, .9 + rnd() * .3, rnd() < .5);
  for (let i = 0; i < 26; i++) { const x = (rnd() - .5) * 60, z = (rnd() - .5) * 44; if (isDirt(x, z) || Math.hypot(x - BUILD.pond[0], z - BUILD.pond[1]) < 6) continue; mesh(G.sphLo, mat(0x5fae45, { flatShading: true }), x, .3, z, .5 + rnd() * .3, .4, .5, scene); }
  const water = pond(scene);
  const lamps = [[-7, -9], [8, -9], [16, -3], [16, 8], [-2, 11], [-12, -4], [2, -11]].map(([x, z]) => lamp(scene, x, z));
  // stepping stones and a few crates/barrels
  for (const [x, z] of [[-10.6, -6], [-9.6, -5], [-8.4, -4.2], [3, 10.5], [3.6, 11.6]]) mesh(G.cyl, mat(0xd6d0c4), x, .03, z, .45, .06, .35, scene);
  for (const [x, z] of [[-1.5, -12.5], [-.6, -12.2], [11.5, -12]]) { mesh(G.box, mat(0xc08d5c), x, .3, z, .6, .6, .6, scene); addCirc(x, z, .4); }
  for (const [x, z] of [[18, 5], [18.4, 6]]) { mesh(G.cyl, mat(0x9b6a3e), x, .45, z, .32, .9, .32, scene); addCirc(x, z, .35); }
  return { facts, trees, water, lamps, houseLit, barnG, shopG, boardG, colliders };
}

export function soilMats() {
  const t = soilTex(); const a = new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); const b = new THREE.MeshStandardMaterial({ map: t, roughness: .6, color: 0x8a7a70 }); return [a, b];
}
export { G, mesh };
