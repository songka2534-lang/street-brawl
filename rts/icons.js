/* Asni Wars — command-card icons rendered from the game's own 3D models (soldiers, buildings, weapons, props),
   so every button shows the real thing. Rendered once each on a small offscreen renderer, a couple per frame, then cached
   as image URLs. Keys: 'u:<unit>' · 'b:<building>' · 'a:<ability>:<hero>' · 'i:<item>' · 'x:<command>'. */
import { UNITS, BUILDINGS, ABILITIES } from './data.js?v=26';
import { KU, kuReady, kayReady, kayWeapon } from './kayunit.js?v=22';
import { model } from './assets.js?v=22';

const SIZE = 112;
const TINT = { n: '#3a4a2e', u: '#34475e', b: '#4a4636', a: '#3a2c52', i: '#523a2a', x: '#2f4a3a' };

export function createIcons(THREE, game) {
  let WORLD = null;
  let ren = null;
  try { ren = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); ren.setSize(SIZE, SIZE); ren.outputColorSpace = THREE.SRGBColorSpace; ren.debug.checkShaderErrors = false; } catch (e) { console.warn('icons', e); }
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#5a6a4a', 1.5));
  const key = new THREE.DirectionalLight('#fff2dc', 2.4); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight('#9cc8ff', 1.2); rim.position.set(-4, 3, -3); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, .05, 600);
  const cache = new Map(), queue = [], failed = new Set(), pending = new Set();
  let onReady = null;
  const base = game.P.base || { x: 0, z: 0 };   // render where our base is: the fog shader shows that spot lit

  /* ---------- small hand-built props for things with no model ---------- */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: .1 }, o));
  const glowM = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: .3 });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
  function arrow(color) {
    const g = new THREE.Group(), m = M(color, { roughness: .35 });
    g.add(mesh(new THREE.CylinderGeometry(.22, .22, 1.6, 12), m, 0, .8, 0)); g.add(mesh(new THREE.ConeGeometry(.55, .9, 16), m, 0, 2, 0));
    g.rotation.z = -.75; g.rotation.x = -.35; return g;
  }
  function stopSign() {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(1, 1, .22, 8).rotateX(Math.PI / 2), M('#c8322a', { roughness: .4 })));
    g.add(mesh(new THREE.BoxGeometry(1.2, .28, .1), M('#ffffff'), 0, 0, .14)); g.rotation.z = Math.PI / 8; g.rotation.y = .35; return g;
  }
  function loop(color) {
    const g = new THREE.Group(), m = M(color, { metalness: .4, roughness: .35 });
    for (const s of [0, Math.PI]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, .14, 8, 30, Math.PI * .8), m); t.rotation.z = s + .25; g.add(t);
      const c = mesh(new THREE.ConeGeometry(.32, .55, 12), m); const a = s + .25 + Math.PI * .8; c.position.set(Math.cos(a), Math.sin(a), 0); c.rotation.z = a; g.add(c); }
    g.rotation.x = -.5; return g;
  }
  function hammer() {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(.1, .12, 2.2, 8), M('#7a5634', { roughness: .8 }), 0, 1.1, 0));
    g.add(mesh(new THREE.BoxGeometry(1.1, .45, .45), M('#9aa2ac', { metalness: .7, roughness: .3 }), 0, 2.2, 0));
    g.rotation.z = -.6; return g;
  }
  function bell() {
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(.35 + .75 * Math.pow(t, 2.2), 1.4 - t * 1.4)); }
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M('#d8a84a', { metalness: .8, roughness: .3, side: THREE.DoubleSide })));
    g.add(mesh(new THREE.SphereGeometry(.2, 10, 8), M('#8a6a2a', { metalness: .7 }), .1, -.05, 0)); g.add(mesh(new THREE.TorusGeometry(.18, .06, 6, 12), M('#8a6a2a', { metalness: .7 }), 0, 1.5, 0)); return g;
  }
  function book(c) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.BoxGeometry(1.6, .32, 1.2), M(c, { roughness: .7 }))); g.add(mesh(new THREE.BoxGeometry(1.5, .22, 1.1), M('#f0e6c8', { roughness: .9 }), .04, 0, 0));
    g.add(mesh(new THREE.OctahedronGeometry(.28, 0), glowM('#ffd860'), 0, .55, 0)); g.rotation.set(.5, .5, 0); return g;
  }
  function cross() {
    const g = new THREE.Group(), m = M('#c8322a', { roughness: .4 });
    for (const r of [Math.PI / 4, -Math.PI / 4]) { const b = mesh(new THREE.BoxGeometry(2, .4, .4), m); b.rotation.z = r; g.add(b); } g.rotation.y = .4; return g;
  }
  function flask(c) {
    const g = new THREE.Group(), glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .35, roughness: .05 });
    g.add(mesh(new THREE.SphereGeometry(.85, 20, 14), glowM(c).clone(), 0, .8, 0)); g.children[0].material.emissiveIntensity = .5; g.children[0].scale.setScalar(.92);
    g.add(mesh(new THREE.SphereGeometry(.9, 20, 14), glass, 0, .8, 0)); g.add(mesh(new THREE.CylinderGeometry(.25, .3, .7, 12), glass, 0, 1.9, 0));
    g.add(mesh(new THREE.CylinderGeometry(.28, .25, .3, 10), M('#8a5a30', { roughness: .9 }), 0, 2.35, 0)); return g;
  }
  function scroll() {
    const g = new THREE.Group(), p = M('#e8d8a8', { roughness: .9 });
    g.add(mesh(new THREE.CylinderGeometry(.35, .35, 2, 14).rotateZ(Math.PI / 2), p)); g.add(mesh(new THREE.BoxGeometry(1.7, .04, 1.4), p, 0, -.3, .65));
    for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(.2, .2, .2, 10).rotateZ(Math.PI / 2), M('#8a5a30'), s * 1.1, 0, 0));
    g.add(mesh(new THREE.TorusGeometry(.25, .07, 6, 14), glowM('#ffe28a'), 0, -.25, .8)); g.rotation.set(.6, .3, 0); return g;
  }
  function ring(c, big) {
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(big ? 1 : .8, big ? .1 : .18, 10, 32), M('#d8b04a', { metalness: .9, roughness: .25 })));
    g.add(mesh(new THREE.OctahedronGeometry(big ? .45 : .35, 0), glowM(c), 0, big ? -1.05 : .85, 0)); g.rotation.set(.4, .5, 0); return g;
  }
  function boot() {
    const g = new THREE.Group(), l = M('#7a5634', { roughness: .8 });
    g.add(mesh(new THREE.CylinderGeometry(.5, .55, 1.6, 14), l, 0, 1.2, 0)); g.add(mesh(new THREE.BoxGeometry(1, .5, 1.7), l, 0, .25, .45));
    g.add(mesh(new THREE.TorusGeometry(.52, .08, 6, 16).rotateX(Math.PI / 2), M('#d8b04a', { metalness: .8 }), 0, 1.95, 0));
    for (const s of [-1, 1]) { const w = mesh(new THREE.ConeGeometry(.25, 1, 4), M('#ffffff'), s * .55, 1.6, -.2); w.rotation.z = -s * 1.1; g.add(w); } g.rotation.y = .9; return g;
  }
  function crown() {
    const g = new THREE.Group(), gm = M('#d8b04a', { metalness: .9, roughness: .25 });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 24, 1, true), Object.assign(gm.clone(), { side: THREE.DoubleSide })));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(new THREE.ConeGeometry(.22, .7, 6), gm, Math.cos(a), .6, Math.sin(a))); g.add(mesh(new THREE.OctahedronGeometry(.13, 0), glowM('#c9a2ff'), Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02)); }
    g.rotation.x = .35; return g;
  }
  function wall() {   // fortify: a stone wall corner
    const g = new THREE.Group(), st = M('#8a8f98', { roughness: .9 }), st2 = M('#a0a5ad', { roughness: .9 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const off = r % 2 ? .45 : 0; if (c * .92 + off > 3) continue; g.add(mesh(new THREE.BoxGeometry(.86, .46, .8), (r + c) % 2 ? st : st2, c * .92 + off - 1.4, r * .5 + .23, 0)); }
    for (let c = 0; c < 4; c += 2) g.add(mesh(new THREE.BoxGeometry(.6, .5, .8), st, c * .92 - 1.1, 2.25, 0));
    g.add(mesh(new THREE.OctahedronGeometry(.45, 0), glowM('#ffd860'), 1.5, 2.4, .5)); g.rotation.y = .5; return g;
  }
  const prop = (n, s) => model(THREE, 'props/' + n, s);
  const weap = (n, rz = -.75) => { const w = kayWeapon(n); if (!w) return null; const g = new THREE.Group(), c = w.clone(true); c.rotation.z = rz; g.add(c); return g; };
  function gather() { const g = new THREE.Group(); g.add(prop('resource_lumber', 2.4)); const n = mesh(new THREE.DodecahedronGeometry(.6, 0), M('#f2c14e', { metalness: .7, roughness: .3, emissive: '#7a5208', emissiveIntensity: .3 }), .9, .9, .8); g.add(n); return g; }

  /* the hero's own weapon with a glowing orb in the colour of the spell */
  const SPELL_COL = [[/fire|fball|frain|sun|meteor|phoenix|burn|immol|sear/, '#ff7a2a'], [/poison|skull|plague|drain|psn|death|soul|souls|hands|curse|circle/, '#7dff6a'], [/frost|ice|bliz|nova|chill/, '#8ad8ff'], [/holy|heal|light|resur|divine|avatar|tranq|lroar|lion/, '#ffe28a'], [/shadow|smoke|mark|meta|dark|wind|invis/, '#b070ff'], [/storm|chain|bolt|thunder|lchain|light|shock/, '#9ab8ff'], [/root|treant|thorn|wolf|wolves|nature/, '#6adf6a']];
  const HERO_W = { fighter: 'axe_2handed', tank: 'sword_2handed_color', mage: 'staff', skwar: 'Skeleton_Axe', skmage: 'Skeleton_Staff', skrogue: 'Skeleton_Blade' };
  function spell(id, hero) {
    const A = ABILITIES[id] || {}, s = (id + ' ' + (A.mech || '')).toLowerCase();
    let col = (SPELL_COL.find(([re]) => re.test(s)) || [])[1];
    if (!col) { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; col = `hsl(${h},80%,62%)`; }
    const hd = UNITS[hero] || {}, wn = HERO_W[hd.kay] || (hd.attack && hd.attack.range > 8 ? 'staff' : 'sword_1handed');
    const g = new THREE.Group(), w = weap(wn, -.6); if (w) { w.position.x = -.3; g.add(w); }
    let wh = 2; if (w) { w.updateMatrixWorld(true); const b0 = new THREE.Box3().setFromObject(w); wh = b0.max.y - b0.min.y; }
    const sz = wh * (A.ult || A.ult2 ? .26 : .2), shapes = [new THREE.IcosahedronGeometry(sz, 1), new THREE.OctahedronGeometry(sz, 0), new THREE.DodecahedronGeometry(sz, 0), new THREE.TorusKnotGeometry(sz * .6, sz * .22, 40, 8)];
    let h = 0; for (const ch of id) h += ch.charCodeAt(0);
    const o = new THREE.Mesh(shapes[h % shapes.length], glowM(new THREE.Color(col))); g.add(o);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(sz * 1.6, .05, 6, 36), glowM(new THREE.Color(col))); halo.rotation.x = 1.2; g.add(halo);
    if (w) { w.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(w); o.position.set(bb.max.x - sz * .3, bb.max.y - sz * .2, (bb.min.z + bb.max.z) / 2 + sz); halo.position.copy(o.position); }
    return g;
  }

  /* ---------- what each key shows: [object, framing] ---------- */
  function build(k) {
    const [t, a, b2] = k.split(':');
    if (t === 'n') {   // things on the map: 'n:tree:<round 0/1>:<leaf hex>' · 'n:mine:<x>:<z>'
      if (!WORLD) return 'wait';
      if (a === 'tree') { const G = WORLD.treeGeo, g = new THREE.Group(); g.add(new THREE.Mesh(G.trunkG, G.trunkMat)); g.add(new THREE.Mesh(b2 === '1' ? G.roundG : G.coneG, new THREE.MeshStandardMaterial({ color: +('0x' + k.split(':')[3]), roughness: .85, flatShading: true }))); g.traverse(o => { if (o.geometry) o.geometry.userData.shared = true; }); return [g, 'all']; }
      if (a === 'mine') { const x = +b2, z = +k.split(':')[3]; let best = null, bd = 1e9; for (const m of game.mines) { const d = Math.hypot(m.x - x, m.z - z); if (d < bd) { bd = d; best = m; } } if (!best || !best.mesh) return null; const c = best.mesh.clone(); c.position.set(0, 0, 0); c.rotation.y = -.6; c.traverse(o => { o.visible = true; if (o.geometry) o.geometry.userData.shared = true; }); return [c, 'bld']; }
      return null;
    }
    if (t !== 'u' && t !== 'b' && !kayWeapon('shield_badge_color')) return 'wait';   // weapons arrive with the hero models
    if (t === 'u') {
      const d = UNITS[a]; if (!d) return null;
      if (d.kay && !kayReady(d.kay)) return 'wait'; if (KU[a] && !kuReady(a)) return 'wait';
      const m = game.unitModel(a, 0); m.root.traverse(o => { if (o.geometry && o.geometry.type === 'TorusGeometry') o.visible = false; }); m.tick && m.tick(.1);
      return [m.root, m.chibi ? 'chibi' : m.person ? 'person' : 'all'];
    }
    if (t === 'b') {
      const d = BUILDINGS[a]; if (!d) return null;
      const bb = game._iconBuilding(a); return bb ? [bb, 'bld'] : null;
    }
    if (t === 'a') { if ((UNITS[b2] && UNITS[b2].kay && !kayReady(UNITS[b2].kay))) return 'wait'; return [spell(a, b2), 'all']; }
    if (t === 'i') { const o = { potion: () => flask('#e83a3a'), mpot: () => flask('#3a7ae8'), tp: scroll, claws: () => weap('dagger', -.9), ring: () => ring('#7ad8ff'), boots: boot, amulet: () => ring('#60e080', true), crown }[a]; return o ? [o(), 'all'] : null; }
    const X = {
      move: () => arrow('#6fd85a'), stop: stopSign, hold: () => weap('shield_badge_color', 0), attack: () => weap('sword_1handed', -.8), patrol: () => loop('#d8b04a'),
      gather, return: () => prop('sack', 2), repair: hammer, build: () => model(THREE, 'neutral/building_scaffolding', 3), rally: () => prop('flag_blue', 2.2),
      arms: bell, learn: () => book('#6a3a2a'), cancel: cross, back: () => { const g = arrow('#d8d0c0'); g.rotation.z = 2.2; return g; },
      weapon: () => weap('sword_2handed_color', -.8), armor: () => weap('shield_badge_color', 0), lumber: () => weap('axe_2handed', -.7), fort: wall, revive: () => book('#e8e0c8')
    }[a];
    if (!X) return null; const o = X(); return o ? [o, 'all'] : null;
  }

  function shoot(k) {
    let r; try { r = build(k); } catch (e) { console.warn('icon', k, e); failed.add(k); return; }
    if (r === 'wait') return 'wait';
    if (!r) { failed.add(k); return; }
    const [obj, mode] = r, holder = new THREE.Group(); holder.add(obj); holder.position.set(base.x, 0, base.z);
    if (mode !== 'bld') obj.rotation.y += .5; scene.add(holder); holder.updateMatrixWorld(true);
    const bb = new THREE.Box3(); obj.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); });
    if (bb.isEmpty()) { scene.remove(holder); failed.add(k); return; }
    const H = bb.max.y - bb.min.y, c = bb.getCenter(new THREE.Vector3()), W = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
    const span = mode === 'chibi' ? H * .62 : mode === 'person' ? H * .36 : Math.max(H, W) * (mode === 'bld' ? 1 : 1.12);
    const ty = mode === 'chibi' ? bb.max.y - H * .34 : mode === 'person' ? bb.max.y - H * .16 : c.y;
    const d = span / 2 / Math.tan(13 * Math.PI / 180) * 1.05, up = mode === 'bld' ? d * .45 : span * .06;
    cam.position.set(c.x + d * .2, ty + up, c.z + d); cam.lookAt(c.x, ty, c.z);
    ren.render(scene, cam); scene.remove(holder);
    holder.traverse(o => { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
    const cv = document.createElement('canvas'); cv.width = cv.height = SIZE; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(SIZE / 2, SIZE * .42, 6, SIZE / 2, SIZE / 2, SIZE * .72); gr.addColorStop(0, TINT[k[0]] || '#3a3f48'); gr.addColorStop(1, '#14171c');
    x.fillStyle = gr; x.fillRect(0, 0, SIZE, SIZE); x.drawImage(ren.domElement, 0, 0);
    pending.add(k); cv.toBlob(bl => { pending.delete(k); if (bl) { cache.set(k, URL.createObjectURL(bl)); onReady && onReady(); } else failed.add(k); }, 'image/png');
    return 'ok';
  }

  return {
    /* image URL for a key, or null while it is still being drawn */
    set world(w) { WORLD = w; },
    get(k) { if (!k || !ren || failed.has(k)) return null; const u = cache.get(k); if (u) return u; if (!pending.has(k) && !queue.includes(k)) queue.push(k); return null; },
    /* call every frame: draws up to n queued icons */
    pump(n = 2) { if (!queue.length) return; let drew = false; for (let i = 0; i < n && queue.length; i++) { const k = queue.shift(); const r = shoot(k); if (r === 'wait') { queue.push(k); break; } } },
    set onReady(f) { onReady = f; }
  };
}
