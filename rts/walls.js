/* Wall and gate models (Dec 2026): one merged, vertex-coloured mesh per segment, cached by race / tier / length.
   A segment runs along local X from -len/2 to +len/2, stands on y = 0 and is about 1.6 thick.
   Shapes follow the race, colours follow the wall tier (0 wood, 1 stone, 2 iron):
   - human: palisade -> stone wall with merlons -> dark stone with a team-colour band
   - orc:   leaning spiked logs -> logs on a stone footing with iron bands -> black iron plates and spikes
   - demon: bone fence -> jagged obsidian with bone spikes -> obsidian with glowing red seams
   - elf:   woven roots and leaves -> moonstone with vines -> pale silver with glowing teal runes */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cache = new Map();
let MAT = null, GLOW = {};

const PAL = {
  human: [{ a: '#9a6a3c', b: '#6e4a28', c: '#c8a070' }, { a: '#a8a294', b: '#7d776b', c: '#c9c3b4' }, { a: '#5d6470', b: '#3e434c', c: '#d8b04a' }],
  orc: [{ a: '#6e4a2a', b: '#4e321c', c: '#d8cfb8' }, { a: '#6e4a2a', b: '#77706a', c: '#3a3a3e' }, { a: '#2e2c2c', b: '#5a2a1c', c: '#9a8a7a' }],
  demon: [{ a: '#e4dcc8', b: '#8a7a68', c: '#c8bca4' }, { a: '#2c2430', b: '#4a3a52', c: '#e4dcc8' }, { a: '#1e1820', b: '#3a2430', c: '#e4dcc8' }],
  elf: [{ a: '#6a4a2e', b: '#3e6a3a', c: '#7fbf5a' }, { a: '#b4aac8', b: '#8a80a0', c: '#4e8a4a' }, { a: '#dfe4ea', b: '#a8b0bc', c: '#c9d8e8' }]
};

function colorize(THREE, g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
  return g;
}

function parts(THREE, race, tier, len, gate, hex) {
  const P = PAL[race][tier], out = [], glow = [];
  const put = (geo, col, x, y, z, rx = 0, ry = 0, rz = 0, g = false) => { geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x, y, z); (g ? glow : out).push(g ? geo : colorize(THREE, geo, col)); };
  const H = race === 'human' ? (tier ? 3.4 : 3.1) : race === 'orc' ? 3.3 : race === 'demon' ? 3.2 : 3.0;
  const span = gate ? [[-len / 2, -len / 2 + .7], [len / 2 - .7, len / 2]] : [[-len / 2, len / 2]];
  for (const [a0, a1] of span) {
    const L = a1 - a0, cx = (a0 + a1) / 2;
    if (race === 'human') {
      if (tier === 0) { const n = Math.max(2, Math.round(L / .55)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n, h = H - .2 + (i % 2) * .25; put(new THREE.CylinderGeometry(.26, .3, h, 6), i % 2 ? P.a : P.b, x, h / 2, 0); put(new THREE.ConeGeometry(.27, .5, 6), P.c, x, h + .25, 0); }
        put(new THREE.BoxGeometry(L, .22, .2), P.b, cx, H * .55, .3); }
      else { put(new THREE.BoxGeometry(L, H, 1.5), P.a, cx, H / 2, 0); put(new THREE.BoxGeometry(L, .3, 1.7), P.b, cx, .15, 0);
        const n = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i < n; i++) put(new THREE.BoxGeometry(L / n * .55, .7, 1.6), P.a, a0 + (i + .5) * L / n, H + .35, 0);
        if (tier === 2) { put(new THREE.BoxGeometry(L, .35, 1.56), hex, cx, H * .62, 0); put(new THREE.BoxGeometry(L, .12, 1.6), P.c, cx, H * .62 + .24, 0); } }
    } else if (race === 'orc') {
      if (tier < 2) { if (tier === 1) put(new THREE.BoxGeometry(L, 1.1, 1.8), P.b, cx, .55, 0);
        const n = Math.max(2, Math.round(L / .6)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n, h = H + (i % 3) * .3 - .2, lean = (i % 2 ? .12 : -.06); put(new THREE.CylinderGeometry(.26, .32, h, 5), P.a, x, h / 2, 0, lean, 0, 0); put(new THREE.ConeGeometry(.28, .8, 5), P.c, x, h + .35, lean * h * .5, lean); }
        if (tier === 1) for (const y of [1.6, 2.6]) put(new THREE.BoxGeometry(L, .16, .75), P.c, cx, y, 0); else put(new THREE.BoxGeometry(L, .2, .2), P.b, cx, H * .6, .35); }
      else { put(new THREE.BoxGeometry(L, H, 1.3), P.a, cx, H / 2, 0); put(new THREE.BoxGeometry(L, .5, 1.6), P.b, cx, .25, 0);
        const n = Math.max(1, Math.round(L / .9)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n; put(new THREE.ConeGeometry(.22, 1, 4), P.c, x, H + .5, 0); put(new THREE.ConeGeometry(.16, .8, 4), P.c, x, H * .55, .9, Math.PI / 2); put(new THREE.BoxGeometry(.12, H * .9, .1), P.b, a0 + i * L / n, H * .45, .68); } }
    } else if (race === 'demon') {
      if (tier === 0) { const n = Math.max(2, Math.round(L / .7)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n, h = H - .3 + (i % 2) * .4; put(new THREE.CylinderGeometry(.13, .2, h, 5), P.a, x, h / 2, 0, 0, 0, (i % 2 ? .18 : -.18)); put(new THREE.SphereGeometry(.22, 5, 4), P.c, x + (i % 2 ? -.18 : .18) * h * .5, h, 0); }
        put(new THREE.CylinderGeometry(.1, .1, L, 5), P.b, cx, H * .45, 0, 0, 0, Math.PI / 2); put(new THREE.CylinderGeometry(.1, .1, L, 5), P.b, cx, H * .8, 0, 0, 0, Math.PI / 2); }
      else { const n = Math.max(1, Math.round(L / 1.2)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n, h = H + (i % 2 ? .5 : -.1); put(new THREE.BoxGeometry(L / n * 1.02, h, 1.5), i % 2 ? P.a : P.b, x, h / 2, 0); put(new THREE.ConeGeometry(.5, 1, 4), P.a, x, h + .45, 0, 0, Math.PI / 4); put(new THREE.ConeGeometry(.12, .9, 5), P.c, x, h * .7, .95, Math.PI / 2.4); }
        if (tier === 2) put(new THREE.BoxGeometry(L, .18, 1.56), '#ff4020', cx, H * .4, 0, 0, 0, 0, true); }
    } else {
      if (tier === 0) { const n = Math.max(1, Math.round(L / 1.3)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n, r = L / n * .55; put(new THREE.TorusGeometry(r, .22, 5, 10, Math.PI), P.a, x, .2, 0); put(new THREE.TorusGeometry(r * .7, .16, 5, 8, Math.PI), P.a, x, .2, .25, 0, .4); put(new THREE.IcosahedronGeometry(.42, 0), P.c, x, r + .45, 0); put(new THREE.IcosahedronGeometry(.32, 0), P.b, x + r * .6, r * .7, .3); }
        put(new THREE.CylinderGeometry(.18, .22, L, 5), P.a, cx, H * .45, 0, 0, 0, Math.PI / 2); put(new THREE.CylinderGeometry(.12, .16, L, 5), P.b, cx, H * .8, -.1, 0, 0, Math.PI / 2); }
      else { put(new THREE.BoxGeometry(L, H * .9, 1.3), P.a, cx, H * .45, 0); const n = Math.max(1, Math.round(L / 1.25)); for (let i = 0; i < n; i++) { const x = a0 + (i + .5) * L / n; put(new THREE.ConeGeometry(.45, 1.1, 5), P.b, x, H * .9 + .5, 0); put(new THREE.TorusGeometry(.5, .07, 4, 10, Math.PI * 1.3), P.c, x, H * .5, .68, 0, 0, Math.PI * .2); }
        put(new THREE.BoxGeometry(L, .3, 1.5), P.b, cx, .15, 0);
        if (tier === 2) put(new THREE.BoxGeometry(L, .14, 1.36), '#5ff0ff', cx, H * .7, 0, 0, 0, 0, true); }
    }
  }
  return { out, glow, H };
}

function post(THREE, race, tier, H, x, out, hex) {
  const P = PAL[race][tier], put = (geo, col, y) => { geo.translate(x, y, 0); out.push(colorize(THREE, geo, col)); };
  if (race === 'human') { if (tier === 0) { put(new THREE.CylinderGeometry(.42, .48, H + .8, 7), P.b, (H + .8) / 2); put(new THREE.ConeGeometry(.46, .7, 7), P.c, H + 1.15); } else { put(new THREE.BoxGeometry(1.9, H + 1, 1.9), P.b, (H + 1) / 2); put(new THREE.BoxGeometry(2.1, .5, 2.1), P.a, H + 1.25); } }
  else if (race === 'orc') { put(new THREE.CylinderGeometry(.5, .6, H + 1.2, 6), tier === 2 ? P.b : P.a, (H + 1.2) / 2); put(new THREE.ConeGeometry(.55, 1.2, 6), P.c, H + 1.8); }
  else if (race === 'demon') { put(new THREE.CylinderGeometry(.35, .7, H + 1.4, 5), tier ? P.b : P.a, (H + 1.4) / 2); put(new THREE.ConeGeometry(.35, 1.2, 5), P.c, H + 2); }
  else { put(new THREE.CylinderGeometry(.42, .62, H + 1, 6), tier ? P.b : P.a, (H + 1) / 2); put(new THREE.IcosahedronGeometry(.55, 0), tier ? P.c : '#7fbf5a', H + 1.3); }
}

/* the merged body of one segment; posts at the start, and at the end too when it is the last of its line */
export function wallMesh(THREE, { race = 'human', tier = 0, len = 4, gate = false, endPost = false, hex = '#4f8fe6', patch = m => m, ghost = null }) {
  const key = [race, tier, Math.round(len * 10), gate ? 1 : 0, endPost ? 1 : 0, hex].join('|');
  let C = cache.get(key);
  if (!C) {
    const { out, glow, H } = parts(THREE, race, tier, len, gate, hex);
    post(THREE, race, tier, H, -len / 2, out, hex); if (endPost || gate) post(THREE, race, tier, H, len / 2, out, hex);
    C = { geo: mergeGeometries(out), glow: glow.length ? mergeGeometries(glow.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; })) : null, H };
    C.geo.userData.shared = true; if (C.glow) C.glow.userData.shared = true;
    cache.set(key, C);
  }
  if (!MAT) MAT = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, flatShading: true }));
  const g = new THREE.Group();
  const m = new THREE.Mesh(C.geo, ghost || MAT); m.castShadow = !ghost; m.receiveShadow = !ghost; g.add(m);
  if (C.glow) { const gc = C.glow; const col = race === 'demon' ? '#ff4020' : '#5ff0ff'; GLOW[col] = GLOW[col] || patch(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.6 })); g.add(new THREE.Mesh(gc, ghost || GLOW[col])); }
  if (gate) {
    const dm = ghost || patch(new THREE.MeshStandardMaterial({ color: tier === 2 ? '#4a4e58' : race === 'demon' ? '#3a2430' : race === 'elf' && tier ? '#a8b0bc' : '#7a5230', roughness: .8, flatShading: true, metalness: tier === 2 ? .5 : 0 }));
    const door = new THREE.Group(); door.name = 'door';
    const w = len - 1.4, leaf = new THREE.BoxGeometry(w / 2, C.H * .92, .35);
    for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * w / 2, 0, 0); const d = new THREE.Mesh(leaf, dm); d.position.set(-s * w / 4, C.H * .46, 0); d.castShadow = !ghost; piv.add(d); piv.userData.side = s; door.add(piv); }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(len, .5, 1.6), ghost || patch(new THREE.MeshStandardMaterial({ color: PAL[race][tier].b, roughness: .85, flatShading: true }))); lintel.position.y = C.H + .3; lintel.castShadow = !ghost; g.add(lintel);
    g.add(door); g.userData.door = door;
  }
  g.userData.height = C.H + 1;
  return g;
}

/* open (1) or shut (0) the gate leaves */
export function setDoor(g, k) { const d = g.userData.door; if (!d) return; for (const p of d.children) p.rotation.y = p.userData.side * k * 1.45; }
