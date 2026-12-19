/* ฟาร์มสองเรา: game state, rules, 3D update loop, HUD and online co-op */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ITEMS, CROPS, RECIPES, FACTORIES, ANIMALS, TREE_T, TREE_Y, SEASONS, DAY_MS, xpNeed, unlocksAt, PLOTS, START_PLOTS, TREES, BUILD } from './data.js';
import { buildWorld, buildPlot, setPlot, soilMats, collide, cowMesh, chickenMesh, personMesh, glowTex, starTex, LOOKS } from './world.js';
import { iconCanvas, iconURL, iconImg } from './icons.js';

const $ = s => document.querySelector(s);
const fmtT = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s} วิ`; };
const SAVE = 'farm2rao_save_v1', PREF = 'farm2rao_pref_v1';
let off = 0; const now = () => Date.now() + off;
const pref = Object.assign({ name: '', look: 0, seed: 'wheat', snd: true }, JSON.parse(localStorage.getItem(PREF) || '{}'));
const savePref = () => localStorage.setItem(PREF, JSON.stringify(pref));

/* =================== state and rules (the host runs these) =================== */
const WHO = ['ป้าแดง', 'ลุงมี', 'น้องฟ้า', 'ร้านเค้กหวาน', 'ตลาดเช้า', 'ครูใจดี', 'พี่ไปรษณีย์', 'ยายบุญ', 'ร้านกาแฟ', 'คุณหมอ'];
function newFarm() {
  const t = Date.now(), S = {
    v: 1, id: Math.random().toString(36).slice(2, 10), created: t, t, coins: 60, gems: 10, lvl: 1, xp: 0, cap: 50, open: START_PLOTS,
    plots: PLOTS.map(() => ({ c: null, p: 0, w: false })), trees: TREES.map((_, i) => ({ t: t - TREE_T * 1000 + i * 30000 })),
    animals: [{ k: 'chicken', f: 0 }, { k: 'chicken', f: 0 }, { k: 'chicken', f: 0 }, { k: 'cow', f: 0 }],
    fac: { mill: { q: [], d: [] }, bakery: { q: [], d: [] }, dairy: { q: [], d: [] }, juice: { q: [], d: [] } },
    inv: { wheat: 4, cfeed: 3 }, orders: []
  };
  for (let i = 0; i < 4; i++) S.plots[i] = { c: 'wheat', p: t - 57000, w: false };
  for (let i = 0; i < 6; i++) S.orders.push(genOrder(S));
  return S;
}
const fresh = s => !s || (s.lvl === 1 && s.xp < 4 && s.coins <= 70);
function readyAt(pl) { const c = CROPS[pl.c]; return pl.p + c.t * 1000 * (pl.w ? .7 : 1); }
const invCount = S => Object.values(S.inv).reduce((a, b) => a + b, 0);
function pool(S) {
  const o = []; for (const k in CROPS) if (CROPS[k].l <= S.lvl) o.push(k);
  o.push('orange', 'egg'); if (S.lvl >= 2) o.push('milk');
  for (const k in RECIPES) if (RECIPES[k].l <= S.lvl && FACTORIES[RECIPES[k].f].l <= S.lvl && k !== 'cfeed' && k !== 'wfeed') o.push(k);
  return o;
}
function genOrder(S) {
  const p = pool(S), n = 1 + Math.floor(Math.random() * Math.min(3, 1 + Math.floor(S.lvl / 2))), items = {};
  while (Object.keys(items).length < n) { const k = p[Math.floor(Math.random() * p.length)]; const pr = ITEMS[k].p; items[k] = Math.max(1, Math.min(8, Math.round((8 + S.lvl * 3) / (pr / 6 + 1) * (.6 + Math.random() * .6)))); }
  let c = 0, x = 0; for (const k in items) { c += ITEMS[k].p * items[k]; x += ITEMS[k].xp * items[k]; }
  return { items, coins: Math.round(c * 1.35 + 5), xp: Math.round(x * 1.2 + 2), who: WHO[Math.floor(Math.random() * WHO.length)] };
}
function addXp(S, n, fx) {
  S.xp += n; fx.push({ k: 'xp', n });
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; S.gems += 2; fx.push({ k: 'lvl', l: S.lvl }); }
}
function give(S, item, n) { S.inv[item] = (S.inv[item] || 0) + n; }
function has(S, req) { for (const k in req) if ((S.inv[k] || 0) < req[k]) return false; return true; }
function take(S, req) { for (const k in req) { S.inv[k] -= req[k]; if (!S.inv[k]) delete S.inv[k]; } }
function tickState(S) {
  const t = now(); let ch = false;
  for (const id in S.fac) { const F = S.fac[id]; while (F.q.length && F.q[0].e <= t) { F.d.push(F.q.shift().r); ch = true; } }
  S.orders.forEach((o, i) => { if (o.wait && o.wait <= t) { S.orders[i] = genOrder(S); ch = true; } });
  return ch;
}
/* apply an action; returns { ok, fx, msg } */
function apply(S, a) {
  const t = now(), fx = [], R = (ok, msg) => ({ ok, fx, msg }); tickState(S);
  switch (a.a) {
    case 'plant': {
      const pl = S.plots[a.i], c = CROPS[a.c]; if (!pl || a.i >= S.open || pl.c || !c) return R(false);
      if (c.l > S.lvl) return R(false, `ปลดล็อก${ITEMS[a.c].n}ที่เลเวล ${c.l}`);
      if (S.coins < c.c) return R(false, 'เหรียญไม่พอ');
      S.coins -= c.c; S.plots[a.i] = { c: a.c, p: t, w: false }; fx.push({ k: 'plant', i: a.i, by: a.by }); return R(true);
    }
    case 'water': { const pl = S.plots[a.i]; if (!pl || !pl.c || pl.w || readyAt(pl) <= t) return R(false); pl.w = true; fx.push({ k: 'water', i: a.i, by: a.by }); return R(true); }
    case 'harvest': {
      const pl = S.plots[a.i]; if (!pl || !pl.c || readyAt(pl) > t) return R(false); const c = CROPS[pl.c];
      if (invCount(S) + c.y > S.cap) return R(false, 'โรงนาเต็มแล้ว ขายของหรือขยายโรงนาก่อนนะ');
      give(S, pl.c, c.y); fx.push({ k: 'pop', at: PLOTS[a.i], item: pl.c, n: c.y, by: a.by }); addXp(S, ITEMS[pl.c].xp, fx);
      if (Math.random() < .04) { S.gems++; fx.push({ k: 'gem' }); }
      S.plots[a.i] = { c: null, p: 0, w: false }; return R(true);
    }
    case 'tree': {
      const tr = S.trees[a.i]; if (!tr || t - tr.t < TREE_T * 1000) return R(false);
      if (invCount(S) + TREE_Y > S.cap) return R(false, 'โรงนาเต็มแล้ว');
      tr.t = t; give(S, 'orange', TREE_Y); fx.push({ k: 'pop', at: TREES[a.i], item: 'orange', n: TREE_Y, by: a.by }); addXp(S, 2, fx); return R(true);
    }
    case 'feed': {
      const an = S.animals[a.i]; if (!an || an.f) return R(false); const A = ANIMALS[an.k];
      if (A.l > S.lvl) return R(false, `ให้อาหาร${A.n}ได้ที่เลเวล ${A.l}`);
      if (!S.inv[A.feed]) return R(false, `ต้องมี${ITEMS[A.feed].n} ทำได้ที่${FACTORIES.mill.n}`);
      take(S, { [A.feed]: 1 }); an.f = t; fx.push({ k: 'feed', i: a.i, by: a.by }); return R(true);
    }
    case 'collectA': {
      const an = S.animals[a.i]; if (!an || !an.f) return R(false); const A = ANIMALS[an.k]; if (t - an.f < A.t * 1000) return R(false);
      if (invCount(S) + 1 > S.cap) return R(false, 'โรงนาเต็มแล้ว');
      an.f = 0; give(S, A.out, 1); fx.push({ k: 'pop', at: a.at, item: A.out, n: 1, by: a.by }); addXp(S, ITEMS[A.out].xp, fx); return R(true);
    }
    case 'make': {
      const r = RECIPES[a.r], F = S.fac[r && r.f]; if (!r || !F) return R(false);
      if (r.l > S.lvl || FACTORIES[r.f].l > S.lvl) return R(false, 'ยังไม่ปลดล็อก');
      if (F.q.length >= 3) return R(false, 'คิวเต็ม (3 อย่าง)'); if (!has(S, r.in)) return R(false, 'วัตถุดิบไม่พอ');
      take(S, r.in); const last = F.q.length ? F.q[F.q.length - 1].e : t; F.q.push({ r: a.r, e: last + r.t * 1000 }); fx.push({ k: 'snd', s: 'plant' }); return R(true);
    }
    case 'collectF': {
      const F = S.fac[a.f]; if (!F || !F.d.length) return R(false); let got = 0;
      while (F.d.length) { const k = F.d[0], n = RECIPES[k].out; if (invCount(S) + n > S.cap) break; F.d.shift(); give(S, k, n); got++; fx.push({ k: 'pop', at: BUILD[a.f], item: k, n, by: a.by }); addXp(S, ITEMS[k].xp, fx); }
      return got ? R(true) : R(false, 'โรงนาเต็มแล้ว');
    }
    case 'rush': {
      const F = S.fac[a.f]; if (!F || !F.q.length) return R(false); const rem = F.q[0].e - t, g = Math.max(1, Math.ceil(rem / 60000));
      if (S.gems < g) return R(false, 'เพชรไม่พอ'); S.gems -= g; for (const q of F.q) q.e -= rem; tickState(S); fx.push({ k: 'snd', s: 'coin' }); return R(true);
    }
    case 'deliver': {
      const o = S.orders[a.o]; if (!o || o.wait || !has(S, o.items)) return R(false, 'ของยังไม่ครบ');
      take(S, o.items); S.coins += o.coins; fx.push({ k: 'coin', n: o.coins }); addXp(S, o.xp, fx); S.orders[a.o] = { wait: t + 8000 }; return R(true);
    }
    case 'trash': { if (!S.orders[a.o] || S.orders[a.o].wait) return R(false); S.orders[a.o] = { wait: t + 20000 }; return R(true); }
    case 'sell': { const n = Math.min(a.n, S.inv[a.item] || 0); if (!n) return R(false); take(S, { [a.item]: n }); const c = ITEMS[a.item].p * n; S.coins += c; fx.push({ k: 'coin', n: c }); return R(true); }
    case 'buy': {
      const c = shopCost(S, a.w); if (c == null) return R(false); if (S.coins < c) return R(false, 'เหรียญไม่พอ'); S.coins -= c;
      if (a.w === 'plots') S.open = Math.min(PLOTS.length, S.open + 6); else if (a.w === 'barn') S.cap += 25; else S.animals.push({ k: a.w, f: 0 });
      fx.push({ k: 'snd', s: 'coin' }); return R(true);
    }
  }
  return R(false);
}
function shopCost(S, w) {
  if (w === 'plots') return S.open >= PLOTS.length ? null : 120 * ((S.open - START_PLOTS) / 6 + 1);
  if (w === 'barn') return 100 + 60 * ((S.cap - 50) / 25);
  const A = ANIMALS[w]; if (!A || A.l > S.lvl || S.animals.filter(x => x.k === w).length >= A.max) return null; return A.cost;
}

/* =================== 3D =================== */
const cv = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
let PR = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(PR);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffe9c8); scene.fog = new THREE.Fog(0xffe9c8, 38, 75);
const camera = new THREE.PerspectiveCamera(38, 1, .5, 200);
const hemi = new THREE.HemisphereLight(0xfff1d6, 0x7cae5a, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b0, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 256), .45, .55, .82); composer.addPass(bloom); composer.addPass(new OutputPass());
let useFx = true;
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < 1.2 ? 52 : 38; camera.updateProjectionMatrix();
  document.documentElement.style.setProperty('--vh', h + 'px');
}
addEventListener('resize', resize); resize();

const world = buildWorld(scene);
const [soilA, soilWet] = soilMats();
const plotV = PLOTS.map((_, i) => buildPlot(scene, i, soilA, soilWet));
const GLOW = glowTex(), STAR = starTex();
const glowMat = () => new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(1.6, 1.3, .7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const starMat = () => new THREE.SpriteMaterial({ map: STAR, color: new THREE.Color(2.2, 2, 1.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
plotV.forEach(v => {
  v.glow = new THREE.Sprite(glowMat()); v.glow.scale.set(3.4, 3.4, 1); v.glow.position.set(v.x, .5, v.z); scene.add(v.glow);
  v.stars = [0, 1].map(k => { const s = new THREE.Sprite(starMat()); s.scale.setScalar(.5); scene.add(s); s.ph = Math.random() * 6; return s; });
});
const lampGlow = world.lamps.map(l => { const s = new THREE.Sprite(glowMat()); s.position.copy(l.position); s.scale.set(3.2, 3.2, 1); scene.add(s); return s; });
world.trees.forEach(tr => { tr.glow = new THREE.Sprite(glowMat()); tr.glow.scale.set(5, 5, 1); tr.glow.position.set(tr.x, 2.4, tr.z); scene.add(tr.glow); });
// bubbles (item icon in a white circle) shown above animals and factories when something is ready
const bubTex = {};
function bubbleTex(item) {
  if (bubTex[item]) return bubTex[item];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = 'rgba(60,30,0,.25)'; x.beginPath(); x.arc(64, 68, 56, 0, 7); x.fill(); x.fillStyle = '#ffc94d'; x.beginPath(); x.arc(64, 62, 56, 0, 7); x.fill(); x.fillStyle = '#7a4526'; x.beginPath(); x.arc(64, 62, 48, 0, 7); x.fill(); x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(64, 62, 45, 0, 7); x.fill();
  x.drawImage(iconCanvas(item, 84), 22, 20); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (bubTex[item] = t);
}
function setBub(b, item) { const tx = bubbleTex(item); if (b.material.map !== tx) { b.material.map = tx; b.material.needsUpdate = true; } }
function bubble() { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false, toneMapped: false })); s.scale.setScalar(1.3); s.renderOrder = 10; s.visible = false; scene.add(s); return s; }
const facV = {}; for (const id in world.facts) { facV[id] = world.facts[id]; facV[id].bub = bubble(); facV[id].lock = null; }

// floating light motes (fireflies at night)
const MOTES = 320, mg = new THREE.BufferGeometry(), mp = new Float32Array(MOTES * 3), mph = [];
for (let i = 0; i < MOTES; i++) { mp[i * 3] = (Math.random() - .5) * 60; mp[i * 3 + 1] = Math.random() * 5; mp[i * 3 + 2] = (Math.random() - .5) * 44; mph.push(Math.random() * 6); }
mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
const motesMat = new THREE.PointsMaterial({ map: STAR, size: .28, color: new THREE.Color(1.8, 1.7, 1.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const motes = new THREE.Points(mg, motesMat); scene.add(motes);

/* animals: wander inside the barnyard */
const YARD = { x0: -27.6, x1: -10, z0: -14.6, z1: -8.6 };
const animV = [];
function syncAnimals() {
  while (animV.length < S.animals.length) {
    const a = S.animals[animV.length], m = a.k === 'cow' ? cowMesh() : chickenMesh(), base = a.k === 'cow' ? [-14, -11.5] : [-24, -11];
    m.g.position.set(base[0] + (Math.random() - .5) * 4, 0, base[1] + (Math.random() - .5) * 3); scene.add(m.g);
    animV.push({ m, k: a.k, tx: m.g.position.x, tz: m.g.position.z, wait: Math.random() * 3, ph: Math.random() * 6, bub: bubble() });
  }
}

/* people */
const me = { look: pref.look, name: pref.name || 'ฉัน', m: personMesh(pref.look), x: 3, z: -6.5, r: Math.PI / 2, mv: 0, ph: 0, act: 0 };
me.m.g.position.set(me.x, 0, me.z); scene.add(me.m.g);
let mate = null; // the partner's avatar: { look, name, m, x, z, tx, tz, r, mv }
function setMate(info) {
  if (!info) { if (mate) scene.remove(mate.m.g); mate = null; return; }
  if (!mate || mate.look !== info.look) { if (mate) scene.remove(mate.m.g); mate = { look: info.look, m: personMesh(info.look), x: info.x, z: info.z, tx: info.x, tz: info.z, r: 0, mv: 0, ph: 0, act: 0 }; scene.add(mate.m.g); }
  mate.name = info.name || 'แฟน';
}
function animPerson(p, dt, moving) {
  p.ph += dt * (moving ? 11 : 2); const s = moving ? Math.sin(p.ph) * .7 : 0, m = p.m;
  m.legs[0].rotation.z = s; m.legs[1].rotation.z = -s; m.arms[0].rotation.z = -s * .8; m.arms[1].rotation.z = s * .8;
  if (p.act > 0) { p.act -= dt; m.arms[0].rotation.z = m.arms[1].rotation.z = -1.4 + Math.sin(p.act * 20) * .3; }
  m.g.position.y = moving ? Math.abs(Math.sin(p.ph)) * .08 : Math.sin(p.ph) * .015;
  m.head.rotation.z = moving ? 0 : Math.sin(p.ph * .5) * .05;
}

/* =================== game state, save and network =================== */
let S = (() => { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.v === 1) return s; } catch (e) { } return newFarm(); })();
let role = 'solo', net = null; // solo | host | guest
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { } };
let dirty = true;
let sendQ = 0;
function pushState() { if (role !== 'host' || !net || sendQ) return; sendQ = setTimeout(() => { sendQ = 0; if (role === 'host' && net) net.bcast({ t: 'S', S, now: Date.now() }); }, 90); }
function changed() { S.t = Date.now(); dirty = true; save(); pushState(); }
let beat = 0; setInterval(() => { if (role === 'guest') return; if (tickState(S)) changed(); else if (++beat % 4 === 0) pushState(); }, 1000);
function act(a) {
  a.by = role === 'guest' ? 'g' : 'h';
  if (role === 'guest') { net.send({ t: 'A', a }); return; }
  const r = apply(S, a); if (r.msg) toast(r.msg); if (r.ok) { changed(); playFx(r.fx, true); if (role === 'host') net.bcast({ t: 'E', fx: r.fx }); }
}
function hostData(pid, m) {
  if (m.t === 'hi') {
    const sv = m.save; if (sv && sv.v === 1 && ((sv.id === S.id && sv.t > S.t) || (fresh(S) && !fresh(sv)))) { S = sv; resetAnimals(); }
    setMate(m.p); net.send(pid, { t: 'S', S, now: Date.now() }); toast(`${mate.name} เข้ามาในฟาร์มแล้ว`); snd('lvl'); updatePartnerUI(); return;
  }
  if (m.t === 'P' && mate) { Object.assign(mate, { tx: m.x, tz: m.z, r: m.r, mv: m.mv }); if (m.look !== mate.look || m.name !== mate.name) setMate(m); if (m.act) mate.act = .35; return; }
  if (m.t === 'A') { const r = apply(S, m.a); if (r.msg) net.send(pid, { t: 'M', msg: r.msg }); if (r.ok) { changed(); playFx(r.fx, false); net.bcast({ t: 'E', fx: r.fx }); } }
}
function guestData(m) {
  if (m.t === 'S') { const first = !S || S.id !== m.S.id; S = m.S; off = m.now - Date.now(); save(); if (first) resetAnimals(); dirty = true; return; }
  if (m.t === 'P') { if (!mate) setMate(m); Object.assign(mate, { tx: m.x, tz: m.z, r: m.r, mv: m.mv }); if (m.look !== mate.look || m.name !== mate.name) setMate(m); if (m.act) mate.act = .35; return; }
  if (m.t === 'E') playFx(m.fx, m.fx.some(f => f.by === 'g'));
  if (m.t === 'M') toast(m.msg);
}
function resetAnimals() { for (const a of animV) { scene.remove(a.m.g); scene.remove(a.bub); } animV.length = 0; syncAnimals(); for (const v of plotV) v.key = '#'; dirty = true; }
syncAnimals();

/* =================== sound =================== */
let AC = null;
function snd(k) {
  if (!pref.snd) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const t = AC.currentTime, notes = { plant: [520], water: [300, 340], harvest: [660, 880], coin: [988, 1318], lvl: [523, 659, 784, 1046], pop: [740], err: [220] }[k] || [600];
  notes.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = k === 'water' ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .08); g.gain.linearRampToValueAtTime(.12, t + i * .08 + .01); g.gain.exponentialRampToValueAtTime(.001, t + i * .08 + .25); o.connect(g).connect(AC.destination); o.start(t + i * .08); o.stop(t + i * .08 + .3); });
}

/* =================== effects =================== */
const floats = [];
function floatAt(x, y, z, html) { const el = document.createElement('div'); el.className = 'flt'; el.innerHTML = html; $('#labels').appendChild(el); floats.push({ el, p: new THREE.Vector3(x, y, z), t: 0 }); }
const bursts = [];
function burst(x, z, color, n = 10) {
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, .6, z); s.scale.setScalar(.35); scene.add(s); bursts.push({ s, v: new THREE.Vector3((Math.random() - .5) * 3, 2 + Math.random() * 2, (Math.random() - .5) * 3), t: 0 }); }
}
function playFx(fx, mine) {
  for (const f of fx) {
    if (f.k === 'plant') { snd('plant'); const [x, z] = PLOTS[f.i]; burst(x, z, new THREE.Color(1.4, 1.2, .8), 5); }
    else if (f.k === 'water') { snd('water'); const [x, z] = PLOTS[f.i]; burst(x, z, new THREE.Color(.8, 1.4, 2.2), 12); }
    else if (f.k === 'feed') { snd('pop'); }
    else if (f.k === 'pop') { snd('harvest'); const [x, z] = f.at; burst(x, z, new THREE.Color(2, 1.7, 1), 14); floatAt(x, 1.6, z, `+${f.n} ${iconImg(f.item, 26)}`); }
    else if (f.k === 'xp') { /* shown by the XP bar */ }
    else if (f.k === 'coin') { snd('coin'); floatHud(`+${f.n}`, 'coin'); }
    else if (f.k === 'gem') { floatHud('+1', 'gem'); }
    else if (f.k === 'lvl') { snd('lvl'); levelUp(f.l); }
    else if (f.k === 'snd') snd(f.s);
  }
  if (mine) me.act = .35;
  dirty = true;
}
function floatHud(txt, kind) { const el = document.createElement('div'); el.className = 'hudflt ' + kind; el.textContent = txt; $('#hud').appendChild(el); setTimeout(() => el.remove(), 1200); }
let toastT = 0; function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2400); }

/* =================== interactions =================== */
function targets() {
  const o = [], t = now();
  for (let i = 0; i < S.open; i++) o.push({ k: 'plot', i, x: PLOTS[i][0], z: PLOTS[i][1], r: 1.7 });
  TREES.forEach(([x, z], i) => o.push({ k: 'tree', i, x, z: z + 1, r: 2 }));
  animV.forEach((a, i) => o.push({ k: 'animal', i, x: a.m.g.position.x, z: a.m.g.position.z, r: a.k === 'cow' ? 2.2 : 1.6 }));
  o.push({ k: 'barn', x: BUILD.barn[0], z: BUILD.barn[1] + 3.6, r: 2.6 }, { k: 'shop', x: BUILD.shop[0], z: BUILD.shop[1] + 1.6, r: 2.4 }, { k: 'board', x: BUILD.board[0], z: BUILD.board[1] + 1.2, r: 2.4 });
  for (const id in FACTORIES) o.push({ k: 'fac', f: id, x: BUILD[id][0], z: BUILD[id][1] + 2.8, r: 2.6 });
  return o;
}
/* what a target would do now: { label, run(), ok } */
function verb(tg) {
  const t = now();
  if (tg.k === 'plot') {
    const pl = S.plots[tg.i];
    if (!pl.c) { const c = CROPS[pref.seed]; return { label: `ปลูก${ITEMS[pref.seed].n}`, sub: `${c.c} เหรียญ`, ok: c.l <= S.lvl && S.coins >= c.c, run: () => act({ a: 'plant', i: tg.i, c: pref.seed }), kind: 'plant' }; }
    const r = readyAt(pl); if (r <= t) return { label: `เก็บ${ITEMS[pl.c].n}`, ok: true, run: () => act({ a: 'harvest', i: tg.i }), kind: 'harvest' };
    if (!pl.w) return { label: 'รดน้ำ', sub: 'โตเร็วขึ้น', ok: true, run: () => act({ a: 'water', i: tg.i }), kind: 'water' };
    return { label: `${ITEMS[pl.c].n} อีก ${fmtT(r - t)}`, ok: false, kind: 'wait' };
  }
  if (tg.k === 'tree') { const r = S.trees[tg.i].t + TREE_T * 1000; return r <= t ? { label: 'เก็บส้ม', ok: true, run: () => act({ a: 'tree', i: tg.i }), kind: 'harvest' } : { label: `ส้มสุกอีก ${fmtT(r - t)}`, ok: false, kind: 'wait' }; }
  if (tg.k === 'animal') {
    const an = S.animals[tg.i]; if (!an) return null; const A = ANIMALS[an.k];
    if (!an.f) return { label: `ให้อาหาร${A.n}`, sub: `${ITEMS[A.feed].n} มี ${S.inv[A.feed] || 0}`, ok: true, run: () => act({ a: 'feed', i: tg.i }), kind: 'feed' };
    const r = an.f + A.t * 1000; return r <= t ? { label: `เก็บ${ITEMS[A.out].n}`, ok: true, run: () => act({ a: 'collectA', i: tg.i, at: [tg.x, tg.z] }), kind: 'harvest' } : { label: `${A.n}อิ่มแล้ว อีก ${fmtT(r - t)}`, ok: false, kind: 'wait' };
  }
  if (tg.k === 'barn') return { label: 'เปิดโรงนา', ok: true, run: () => openPanel('barn'), kind: 'open' };
  if (tg.k === 'shop') return { label: 'ร้านค้า', ok: true, run: () => openPanel('shop'), kind: 'open' };
  if (tg.k === 'board') return { label: 'กระดานออเดอร์', ok: true, run: () => openPanel('orders'), kind: 'open' };
  if (tg.k === 'fac') {
    const F = FACTORIES[tg.f]; if (F.l > S.lvl) return { label: `${F.n} ปลดล็อกเลเวล ${F.l}`, ok: false, kind: 'wait' };
    if (S.fac[tg.f].d.length) return { label: `เก็บของจาก${F.n}`, ok: true, run: () => { act({ a: 'collectF', f: tg.f }); }, kind: 'harvest', alt: () => openPanel('fac', tg.f) };
    return { label: F.n, ok: true, run: () => openPanel('fac', tg.f), kind: 'open' };
  }
}
let near = null, nearV = null;
function findNear() {
  let best = null, bd = 1e9;
  for (const tg of targets()) { const d = Math.hypot(tg.x - me.x, tg.z - me.z); if (d < tg.r && d < bd) { bd = d; best = tg; } }
  near = best; nearV = best && verb(best);
}
let holdTimer = 0, holdKind = null;
function primary(fromHold) {
  findNear(); if (!nearV) return;
  if (fromHold && holdKind && nearV.kind !== holdKind) return;
  if (!nearV.ok) { if (!fromHold) { toast(nearV.label); snd('err'); } return; }
  if (!fromHold) holdKind = nearV.kind === 'open' ? null : nearV.kind;
  nearV.run(); netPos(true);
}

/* =================== input =================== */
const keys = {}; addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.code] = 1; if ((e.code === 'Space' || e.code === 'KeyE') && !e.repeat) primary(false); if (e.code === 'Escape') closePanel(); });
addEventListener('keyup', e => { keys[e.code] = 0; });
const joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }; const jb = $('#joy'), jk = $('#joyk');
jb.addEventListener('pointerdown', e => { joy.id = e.pointerId; jb.setPointerCapture(e.pointerId); const r = jb.getBoundingClientRect(); joy.ox = r.left + r.width / 2; joy.oy = r.top + r.height / 2; moveJoy(e); walkTo = null; });
jb.addEventListener('pointermove', e => { if (e.pointerId === joy.id) moveJoy(e); });
const endJoy = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; jk.style.transform = ''; };
jb.addEventListener('pointerup', endJoy); jb.addEventListener('pointercancel', endJoy);
function moveJoy(e) { let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), m = 42; if (d > m) { dx *= m / d; dy *= m / d; } joy.x = dx / m; joy.y = dy / m; jk.style.transform = `translate(${dx}px,${dy}px)`; }
const ab = $('#act');
ab.addEventListener('pointerdown', e => { e.preventDefault(); primary(false); clearInterval(holdTimer); holdTimer = setInterval(() => primary(true), 220); });
const stopHold = () => { clearInterval(holdTimer); holdKind = null; };
ab.addEventListener('pointerup', stopHold); ab.addEventListener('pointercancel', stopHold); ab.addEventListener('pointerleave', stopHold);
// tap the world: walk there, or walk to the thing and use it
let walkTo = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), gplane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
const touches = new Map(); let pinch0 = 0, zoom = 1, zoom0 = 1, tapStart = null;
cv.addEventListener('pointerdown', e => { touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; tapStart = null; } else tapStart = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointermove', e => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2 && pinch0) { const [a, b] = [...touches.values()]; zoom = Math.max(.6, Math.min(1.5, zoom0 * pinch0 / Math.hypot(a[0] - b[0], a[1] - b[1]))); } });
cv.addEventListener('pointerup', e => {
  touches.delete(e.pointerId); if (touches.size < 2) pinch0 = 0;
  if (!tapStart || !started || panelOpen) return; const [sx, sy, st] = tapStart; tapStart = null;
  if (Math.hypot(e.clientX - sx, e.clientY - sy) > 12 || performance.now() - st > 500) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (!ray.ray.intersectPlane(gplane, hit)) return;
  let best = null, bd = 1.6; for (const tg of targets()) { const tx = tg.k === 'tree' ? TREES[tg.i][0] : tg.x, tz = tg.k === 'tree' ? TREES[tg.i][1] : tg.k === 'barn' || tg.k === 'shop' || tg.k === 'board' || tg.k === 'fac' ? tg.z - 1.6 : tg.z; const d = Math.hypot(tx - hit.x, tz - hit.z) - (tg.k === 'plot' ? .5 : tg.k === 'fac' || tg.k === 'barn' ? 1.5 : 0); if (d < bd) { bd = d; best = tg; } }
  if (best) { const d = Math.hypot(best.x - me.x, best.z - me.z); if (d < best.r) { const v = verb(best); if (v && v.ok) { v.run(); netPos(true); } else if (v) toast(v.label); } else walkTo = { x: best.x, z: best.z, tg: best }; }
  else walkTo = { x: hit.x, z: hit.z };
});
cv.addEventListener('pointercancel', e => touches.delete(e.pointerId));
cv.addEventListener('wheel', e => { zoom = Math.max(.6, Math.min(1.5, zoom * (e.deltaY > 0 ? 1.08 : .93))); }, { passive: true });

/* =================== HUD and panels =================== */
function hotbar() {
  const el = $('#seeds'); el.innerHTML = Object.keys(CROPS).map(k => { const c = CROPS[k], lock = c.l > S.lvl; return `<button class="slot${pref.seed === k ? ' sel' : ''}${lock ? ' lock' : ''}" data-seed="${k}" aria-label="เมล็ด${ITEMS[k].n}${lock ? ' ปลดล็อกเลเวล ' + c.l : ''}">${iconImg(k, 30)}<small>${lock ? 'Lv' + c.l : c.c}</small></button>`; }).join('');
}
$('#seeds').addEventListener('click', e => { const b = e.target.closest('[data-seed]'); if (!b) return; const k = b.dataset.seed; if (CROPS[k].l > S.lvl) { toast(`ปลดล็อก${ITEMS[k].n}ที่เลเวล ${CROPS[k].l}`); return; } pref.seed = k; savePref(); hotbar(); snd('pop'); });
let hudKey = '';
function hud() {
  const t = now(), day = Math.floor((t - S.created) / DAY_MS), hr = (7.5 + (t - S.created) / DAY_MS * 24) % 24;
  $('#lvl').textContent = S.lvl; $('#xpb').style.width = Math.min(100, S.xp / xpNeed(S.lvl) * 100) + '%'; $('#xpt').textContent = `${S.xp}/${xpNeed(S.lvl)} XP`;
  $('#coins').textContent = S.coins.toLocaleString(); $('#gems').textContent = S.gems;
  $('#clock').textContent = `${SEASONS[Math.floor(day / 7) % 4]} · วันที่ ${day % 7 + 1} · ${String(Math.floor(hr)).padStart(2, '0')}:${String(Math.floor(hr % 1 * 60)).padStart(2, '0')}`;
  const k = S.lvl + pref.seed; if (k !== hudKey) { hudKey = k; hotbar(); }
  $('#barnN').textContent = `${invCount(S)}/${S.cap}`;
  const ready = S.orders.some(o => !o.wait && has(S, o.items)); $('#ordBtn').classList.toggle('dot', ready);
}
function updatePartnerUI() {
  const p = $('#mate'); const on = !!(net && (role === 'guest' || mate));
  p.innerHTML = role === 'solo' ? `<span class="hrt"></span>เล่นกับแฟน` : role === 'host' && !mate ? `<span class="hrt"></span>ห้อง ${net.code} · รอแฟน…` : `<span class="hrt"></span>${(mate && mate.name) || 'แฟน'} ออนไลน์<i class="dotg"></i>`;
  p.classList.toggle('live', on);
}
let panelOpen = null, panelArg = null;
function openPanel(k, arg) { panelOpen = k; panelArg = arg; $('#panel').classList.add('on'); renderPanel(); snd('pop'); }
function closePanel() { panelOpen = null; $('#panel').classList.remove('on'); }
$('#panel').addEventListener('click', e => {
  if (e.target.id === 'panel' || e.target.closest('[data-close]')) return closePanel();
  const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const d = b.dataset;
  switch (d.do) {
    case 'sell': act({ a: 'sell', item: d.item, n: +d.n }); break;
    case 'buy': act({ a: 'buy', w: d.w }); break;
    case 'make': act({ a: 'make', r: d.r }); break;
    case 'collectF': act({ a: 'collectF', f: d.f }); break;
    case 'rush': act({ a: 'rush', f: d.f }); break;
    case 'deliver': act({ a: 'deliver', o: +d.o }); break;
    case 'trash': act({ a: 'trash', o: +d.o }); break;
    case 'host': startHost(); break;
    case 'join': startJoin($('#jcode').value); break;
    case 'share': share(); break;
    case 'leave': leaveRoom(); break;
    case 'snd': pref.snd = !pref.snd; savePref(); break;
  }
  setTimeout(renderPanel, role === 'guest' ? 250 : 0);
});
const reqHtml = (req, S) => Object.entries(req).map(([k, n]) => { const h = S.inv[k] || 0; return `<span class="req${h >= n ? '' : ' miss'}">${iconImg(k, 22)}${h}/${n}</span>`; }).join('');
function renderPanel() {
  if (!panelOpen) return; const t = now(), p = $('#pbody'); let h = '', title = '';
  if (panelOpen === 'barn') {
    title = `โรงนา · ${invCount(S)}/${S.cap}`;
    const ks = Object.keys(S.inv).filter(k => S.inv[k] > 0);
    h = ks.length ? `<div class="grid">${ks.map(k => `<div class="card">${iconImg(k, 44)}<b>${ITEMS[k].n}</b><span>มี ${S.inv[k]} · ราคา ${ITEMS[k].p}</span><div class="row"><button data-do="sell" data-item="${k}" data-n="1">ขาย 1</button><button data-do="sell" data-item="${k}" data-n="${S.inv[k]}">ขายหมด</button></div></div>`).join('')}</div>` : '<p class="muted">โรงนายังว่าง ไปเก็บผักกันก่อน</p>';
  } else if (panelOpen === 'shop') {
    title = 'ร้านค้า';
    const it = (w, name, desc, icon) => { const c = shopCost(S, w); return `<div class="card">${icon}<b>${name}</b><span>${desc}</span><button data-do="buy" data-w="${w}" ${c == null || S.coins < c ? 'disabled' : ''}>${c == null ? 'ซื้อไม่ได้' : c + ' เหรียญ'}</button></div>`; };
    h = `<div class="grid">${it('plots', 'ขยายแปลงผัก', `เพิ่มอีก 6 แปลง (มี ${S.open}/${PLOTS.length})`, iconImg('cabbage', 44))}${it('barn', 'ขยายโรงนา', `เก็บของได้เพิ่ม 25 (ตอนนี้ ${S.cap})`, iconImg('wheat', 44))}${it('chicken', 'ซื้อไก่', `ออกไข่ทุก 2 นาที เมื่อให้อาหาร (สูงสุด ${ANIMALS.chicken.max})`, iconImg('egg', 44))}${it('cow', 'ซื้อวัว', ANIMALS.cow.l > S.lvl ? `ปลดล็อกเลเวล ${ANIMALS.cow.l}` : `ให้นมทุก 4 นาที (สูงสุด ${ANIMALS.cow.max})`, iconImg('milk', 44))}</div>
    <h3>เมล็ดพันธุ์</h3><div class="grid sm">${Object.keys(CROPS).map(k => { const c = CROPS[k]; return `<div class="card sm${c.l > S.lvl ? ' lock' : ''}">${iconImg(k, 36)}<b>${ITEMS[k].n}</b><span>${c.l > S.lvl ? 'เลเวล ' + c.l : `${c.c} เหรียญ · ${fmtT(c.t * 1000)} · ได้ ${c.y}`}</span></div>`; }).join('')}</div>`;
  } else if (panelOpen === 'orders') {
    title = 'กระดานออเดอร์';
    h = `<div class="grid">${S.orders.map((o, i) => o.wait ? `<div class="card wait"><b>รถกำลังมา…</b><span>${fmtT(o.wait - t)}</span></div>` : `<div class="card"><span>${o.who}</span><div class="reqs">${reqHtml(o.items, S)}</div><div class="row"><span class="pill c">${o.coins}</span><span class="pill x">${o.xp} XP</span></div><div class="row"><button data-do="deliver" data-o="${i}" ${has(S, o.items) ? '' : 'disabled'}>ส่งของ</button><button class="ghost" data-do="trash" data-o="${i}" aria-label="ทิ้งออเดอร์">ทิ้ง</button></div></div>`).join('')}</div>`;
  } else if (panelOpen === 'fac') {
    const id = panelArg, F = FACTORIES[id], st = S.fac[id]; title = F.n;
    const qh = st.q.map((q, i) => `<span class="q">${iconImg(q.r, 30)}<small>${i === 0 ? fmtT(q.e - t) : 'รอคิว'}</small></span>`).join('') || '<span class="muted">ว่าง</span>';
    const g = st.q.length ? Math.max(1, Math.ceil((st.q[0].e - t) / 60000)) : 0;
    h = `<div class="qrow"><b>กำลังทำ</b>${qh}${st.q.length ? `<button class="ghost" data-do="rush" data-f="${id}" ${S.gems < g ? 'disabled' : ''}>เร่ง ${g} เพชร</button>` : ''}</div>
    ${st.d.length ? `<div class="qrow done"><b>เสร็จแล้ว</b>${st.d.map(k => iconImg(k, 30)).join('')}<button data-do="collectF" data-f="${id}">เก็บทั้งหมด</button></div>` : ''}
    <div class="grid">${Object.keys(RECIPES).filter(k => RECIPES[k].f === id).map(k => { const r = RECIPES[k], lock = r.l > S.lvl; return `<div class="card${lock ? ' lock' : ''}">${iconImg(k, 44)}<b>${ITEMS[k].n}${r.out > 1 ? ' ×' + r.out : ''}</b>${lock ? `<span>ปลดล็อกเลเวล ${r.l}</span>` : `<div class="reqs">${reqHtml(r.in, S)}</div><span>${fmtT(r.t * 1000)}</span><button data-do="make" data-r="${k}" ${has(S, r.in) && st.q.length < 3 ? '' : 'disabled'}>ทำ</button>`}</div>`; }).join('')}</div>`;
  } else if (panelOpen === 'mate') {
    title = 'เล่นกับแฟน';
    if (role === 'solo') h = `<p class="muted">สร้างห้องแล้วส่งรหัสให้แฟน หรือใส่รหัสห้องของแฟน ฟาร์มจะใช้ร่วมกันและเซฟในเครื่องทั้งสองคน</p><div class="row big"><button data-do="host">สร้างห้อง</button></div><div class="row big"><input id="jcode" maxlength="5" placeholder="รหัสห้อง 5 ตัว" autocapitalize="characters" autocomplete="off"><button class="ghost" data-do="join">เข้าห้อง</button></div><p id="jerr" class="err"></p>`;
    else if (role === 'host') h = `<p>รหัสห้อง</p><div class="code">${net.code.split('').map(c => `<span>${c}</span>`).join('')}</div><div class="row big"><button data-do="share">ส่งลิงก์ให้แฟน</button><button class="ghost" data-do="leave">ปิดห้อง</button></div><p class="muted">${mate ? mate.name + ' อยู่ในฟาร์มแล้ว' : 'รอแฟนเข้าห้อง… อย่าปิดแอปนะ'}</p>`;
    else h = `<p>อยู่ในฟาร์มของแฟน · ฟาร์มนี้ถูกเซฟในเครื่องคุณด้วย</p><div class="row big"><button class="ghost" data-do="leave">ออกจากห้อง</button></div>`;
    h += `<div class="row"><button class="ghost" data-do="snd">เสียง: ${pref.snd ? 'เปิด' : 'ปิด'}</button></div>`;
  }
  $('#ptitle').textContent = title; const keep = $('#jcode') && $('#jcode').value, ae = document.activeElement && document.activeElement.id; if (p._h !== h) { p.innerHTML = h; p._h = h; }
  if (keep && $('#jcode')) $('#jcode').value = keep; if (ae === 'jcode' && $('#jcode')) $('#jcode').focus();
}
$('#barnBtn').onclick = () => openPanel('barn'); $('#ordBtn').onclick = () => openPanel('orders'); $('#shopBtn').onclick = () => openPanel('shop'); $('#mate').onclick = () => openPanel('mate');
function levelUp(l) {
  const u = unlocksAt(l); $('#lvlup').innerHTML = `<div class="lvcard"><div class="lvbig">${l}</div><h2>เลเวลอัป!</h2><p>${u.length ? 'ปลดล็อก: ' + u.join(' · ') : 'ได้ 2 เพชร'}</p><button data-close>เยี่ยมเลย</button></div>`; $('#lvlup').classList.add('on');
}
$('#lvlup').addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.id === 'lvlup') $('#lvlup').classList.remove('on'); });

/* =================== online =================== */
let NET = null; const loadNet = async () => NET || (NET = await import('./net.js'));
async function startHost() {
  try { const N = await loadNet(); let code = N.newCode(); net = await N.host(code, { onData: hostData, onLeave: () => { toast(`${mate ? mate.name : 'แฟน'} ออกจากฟาร์มแล้ว`); setMate(null); updatePartnerUI(); renderPanel(); } }); role = 'host'; updatePartnerUI(); renderPanel(); }
  catch (e) { toast('สร้างห้องไม่ได้ ลองใหม่อีกครั้ง'); }
}
async function startJoin(code) {
  code = (code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) { const e = $('#jerr'); if (e) e.textContent = 'รหัสห้องมี 5 ตัว'; return; }
  const e = $('#jerr'); if (e) e.textContent = 'กำลังเชื่อมต่อ…';
  try {
    const N = await loadNet(); const c = await N.join(code, { onData: guestData, onClose: () => { toast('หลุดจากห้องแล้ว ฟาร์มถูกเซฟไว้ในเครื่องนี้ เล่นต่อได้'); role = 'solo'; net = null; off = 0; setMate(null); updatePartnerUI(); } });
    net = c; role = 'guest'; net.send({ t: 'hi', save: fresh(S) ? null : S, p: posMsg() }); updatePartnerUI(); closePanel(); toast('เข้าฟาร์มของแฟนแล้ว');
  } catch (er) { const e2 = $('#jerr'); if (e2) e2.textContent = er && er.type === 'peer-unavailable' ? 'ไม่พบห้องนี้ ตรวจรหัสอีกครั้ง' : 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'; }
}
function leaveRoom() { try { net && net.close(); } catch (e) { } net = null; role = 'solo'; off = 0; setMate(null); updatePartnerUI(); renderPanel(); }
function share() {
  const url = location.origin + location.pathname + '?room=' + net.code, text = 'มาปลูกผักด้วยกันใน ฟาร์มสองเรา รหัสห้อง ' + net.code;
  if (navigator.share) navigator.share({ title: 'ฟาร์มสองเรา', text, url }).catch(() => { }); else navigator.clipboard && navigator.clipboard.writeText(text + ' ' + url).then(() => toast('คัดลอกลิงก์แล้ว'));
}
const posMsg = (a) => ({ t: 'P', x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: +me.r.toFixed(2), mv: me.mv, look: me.look, name: me.name, act: a ? 1 : 0 });
let posT = 0;
function netPos(a) { if (!net) return; const m = posMsg(a); if (role === 'host') net.bcast(m); else net.send(m); }

/* =================== day and night =================== */
const KEYS = [ // hour, sun color, sun power, sky, ground, hemi power, background, night
  [0, 0x9fbcff, .6, 0x5a6aa8, 0x34465a, .85, 0x1e2850, 1], [4.5, 0x9fbcff, .6, 0x5a6aa8, 0x34465a, .85, 0x222a55, 1], [6, 0xffb07a, 1.3, 0xffc9a8, 0x7a9a5a, .9, 0xf6c7a8, .25],
  [8, 0xffe0b0, 2.4, 0xfff1d6, 0x7cae5a, 1.1, 0xffe9c8, 0], [13, 0xfff6e6, 2.7, 0xeaf6ff, 0x86b860, 1.15, 0xdff0ff, 0], [17, 0xffc98a, 2.2, 0xfff0d6, 0x7cae5a, 1.05, 0xffe2b8, 0],
  [18.5, 0xff8a4a, 1.5, 0xffb88a, 0x6a8a50, .9, 0xffb98a, .2], [20, 0x9a8ae0, .65, 0x7070b0, 0x3a4a5a, .85, 0x2e3568, .85], [24, 0x9fbcff, .6, 0x5a6aa8, 0x34465a, .85, 0x1e2850, 1]];
const cA = new THREE.Color(), cB = new THREE.Color();
let night = 0;
function daylight(hr) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= hr) i++; const a = KEYS[i], b = KEYS[i + 1], f = (hr - a[0]) / (b[0] - a[0] || 1);
  const mix = (ia, ib) => cA.set(ia).lerp(cB.set(ib), f);
  sun.color.copy(mix(a[1], b[1])); sun.intensity = a[2] + (b[2] - a[2]) * f;
  hemi.color.copy(mix(a[3], b[3])); hemi.groundColor.copy(mix(a[4], b[4])); hemi.intensity = a[5] + (b[5] - a[5]) * f;
  scene.background.copy(mix(a[6], b[6])); scene.fog.color.copy(scene.background); night = a[7] + (b[7] - a[7]) * f;
  const lampOn = Math.max(night, 0) * 4 + .3; for (const l of world.lamps) l.material.emissiveIntensity = lampOn;
  lampGlow.forEach(s => { s.visible = night > .05; s.material.opacity = night * .9; });
  for (const w of world.houseLit) w.material.emissiveIntensity = night * 2.5;
  motesMat.color.setRGB(1.8 - night * .6, 1.7 + night * .4, 1.2 - night * .5); motesMat.size = .26 + night * .14;
  bloom.strength = .42 + night * .45;
}

/* =================== main loop =================== */
let started = false, last = performance.now(), fpsT = 0, fpsN = 0, camT = new THREE.Vector3(), camInit = false;
const V = new THREE.Vector3();
function frame(tm) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (tm - last) / 1000); last = tm; const t = now(), T = tm / 1000;
  // movement
  if (started && !panelOpen) {
    let mx = joy.x + ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0), mz = joy.y + ((keys.KeyS || keys.ArrowDown) ? 1 : 0) - ((keys.KeyW || keys.ArrowUp) ? 1 : 0);
    if (mx || mz) walkTo = null;
    if (walkTo) { const dx = walkTo.x - me.x, dz = walkTo.z - me.z, d = Math.hypot(dx, dz); const reach = walkTo.tg ? walkTo.tg.r * .7 : .2; if (d < reach) { if (walkTo.tg) { const v = verb(walkTo.tg); if (v && v.ok) v.run(); else if (v) toast(v.label); } walkTo = null; } else { mx = dx / d; mz = dz / d; } }
    const m = Math.min(1, Math.hypot(mx, mz)); me.mv = m > .1 ? 1 : 0;
    if (m > .1) { const sp = 5.2 * m, a = Math.atan2(mz, mx); const p = { x: me.x + Math.cos(a) * sp * dt, z: me.z + Math.sin(a) * sp * dt }; collide(p); if (walkTo && Math.hypot(p.x - me.x, p.z - me.z) < sp * dt * .2) walkTo = null; me.x = p.x; me.z = p.z; const tr = -a; let dr = tr - me.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); me.r += dr * Math.min(1, dt * 12); }
  }
  me.m.g.position.x = me.x; me.m.g.position.z = me.z; me.m.g.rotation.y = me.r + Math.PI; animPerson(me, dt, me.mv);
  if (mate) { mate.x += (mate.tx - mate.x) * Math.min(1, dt * 10); mate.z += (mate.tz - mate.z) * Math.min(1, dt * 10); mate.m.g.position.set(mate.x, mate.m.g.position.y, mate.z); let dr = mate.r - (mate.m.g.rotation.y - Math.PI); dr = Math.atan2(Math.sin(dr), Math.cos(dr)); mate.m.g.rotation.y += dr * Math.min(1, dt * 10); animPerson(mate, dt, mate.mv); }
  posT -= dt; if (posT <= 0 && net) { posT = .1; netPos(false); }
  // plots
  syncAnimals();
  plotV.forEach((v, i) => {
    const pl = S.plots[i], open = i < S.open; v.g.visible = open;
    let st = 0, ready = false; if (open && pl.c) { const r = readyAt(pl), f = 1 - (r - t) / (r - pl.p); ready = r <= t; st = ready ? 2 : f > .5 ? 1 : 0; }
    if (open) setPlot(v, pl.c, st, pl.c && pl.w && !ready);
    v.glow.visible = ready; v.stars.forEach((s, k) => { s.visible = ready; if (ready) { const a = T * 1.3 + s.ph; s.position.set(v.x + Math.cos(a) * .9, .8 + Math.sin(T * 2 + k) * .3, v.z + Math.sin(a) * .9); s.material.opacity = .5 + Math.sin(T * 4 + s.ph) * .5; } });
    if (ready) { v.glow.material.opacity = .55 + Math.sin(T * 2.5 + i) * .25; v.plants.position.y = Math.abs(Math.sin(T * 3 + i)) * .04; } else v.plants.position.y = 0;
  });
  world.trees.forEach((tr, i) => { const ok = t - S.trees[i].t >= TREE_T * 1000; tr.fruit.visible = ok; tr.glow.visible = ok; if (ok) tr.glow.material.opacity = .35 + Math.sin(T * 2 + i) * .15; });
  // animals
  animV.forEach((a, i) => {
    const st = S.animals[i]; if (!st) return; const g = a.m.g, A = ANIMALS[a.k];
    a.wait -= dt; const dx = a.tx - g.position.x, dz = a.tz - g.position.z, d = Math.hypot(dx, dz), sp = a.k === 'cow' ? .8 : 1.4;
    if (a.wait <= 0 && d > .1) { g.position.x += dx / d * sp * dt; g.position.z += dz / d * sp * dt; const ty = Math.atan2(dz, -dx); let dr = ty - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); g.rotation.y += dr * Math.min(1, dt * 5); a.ph += dt * 10; a.m.legs.forEach((l, k) => l.rotation.z = Math.sin(a.ph + k * Math.PI) * .4); a.m.head.rotation.z = 0; }
    else { if (a.wait <= 0) { a.wait = 2 + Math.random() * 5; a.tx = YARD.x0 + Math.random() * (YARD.x1 - YARD.x0); a.tz = YARD.z0 + Math.random() * (YARD.z1 - YARD.z0); } a.m.legs.forEach(l => l.rotation.z *= .9); a.m.head.rotation.z = Math.sin(T * (a.k === 'cow' ? 1 : 6) + a.ph) * (a.k === 'cow' ? .15 : .3) - (a.k === 'chicken' ? .2 : 0); }
    const ready = st.f && t - st.f >= A.t * 1000;
    a.bub.visible = !!ready; if (ready) { setBub(a.bub, A.out); a.bub.position.set(g.position.x, (a.k === 'cow' ? 2.2 : 1.2) + Math.sin(T * 3 + i) * .1, g.position.z); }
  });
  // factories
  for (const id in facV) {
    const F = S.fac[id], v = facV[id], working = F.q.length > 0, lock = FACTORIES[id].l > S.lvl;
    v.smoke.visible = working; if (working) v.smoke.children.forEach((s, k) => { const f = (T * .4 + k / 4) % 1; s.position.set(Math.sin(f * 6 + k) * .2, f * 2.2, 0); s.scale.setScalar(.25 + f * .5); s.material.opacity = .75 * (1 - f); });
    v.wins.forEach(w => w.material.emissiveIntensity = (working ? 1.4 : 0) + night * 2);
    v.bub.visible = F.d.length > 0; if (F.d.length) { setBub(v.bub, F.d[0]); v.bub.position.set(BUILD[id][0], 4.9 + Math.sin(T * 3) * .12, BUILD[id][1] + 1.2); }
    v.g.children[0].material.color.setScalar(lock ? .72 : 1);
  }
  // motes
  const pa = mg.attributes.position; for (let i = 0; i < MOTES; i++) { let y = pa.array[i * 3 + 1] + dt * (.15 + (i % 5) * .05); if (y > 5) y = 0; pa.array[i * 3 + 1] = y; pa.array[i * 3] += Math.sin(T + mph[i]) * dt * .2; } pa.needsUpdate = true;
  for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.t += dt; b.v.y -= dt * 6; b.s.position.addScaledVector(b.v, dt); b.s.material.opacity = 1 - b.t / .8; if (b.t > .8) { scene.remove(b.s); bursts.splice(i, 1); } }
  // camera follow
  const hr = (7.5 + (t - S.created) / DAY_MS * 24) % 24; daylight(hr);
  const tgt = started ? V.set(me.x, 0, me.z) : V.set(Math.sin(T * .08) * 6 + 2, 0, Math.cos(T * .08) * 3);
  if (!camInit) { camT.copy(tgt); camInit = true; } camT.lerp(tgt, Math.min(1, dt * 4));
  const z = started ? zoom : 1.25; const cd = innerHeight < 500 ? 1.3 : 1; camera.position.set(camT.x, camT.y + 16.5 * z * cd, camT.z + 13 * z * cd); camera.lookAt(camT.x, camT.y + .6, camT.z);
  sun.position.set(camT.x - 14, 26, camT.z + 8); sun.target.position.set(camT.x, 0, camT.z);
  world.water.material.emissiveIntensity = .2 + Math.sin(T * 1.5) * .05;
  // labels
  if (started) { findNear(); labels(); hud(); }
  if (panelOpen && (fpsN % 20 === 0)) renderPanel();
  if (useFx) composer.render(); else renderer.render(scene, camera);
  // keep it smooth on phones
  fpsT += dt; fpsN++; if (fpsT > 3) { const fps = fpsN / fpsT; if (fps < 28 && useFx) { useFx = false; } else if (fps < 28 && PR > 1) { PR = 1; renderer.setPixelRatio(PR); resize(); } fpsT = 0; fpsN = 0; }
  dirty = false;
}
const lbMe = $('#lbMe'), lbMate = $('#lbMate'), lbAct = $('#lbAct');
function place(el, x, y, z) { V.set(x, y, z).project(camera); el.style.transform = `translate(${(V.x * .5 + .5) * innerWidth}px,${(-V.y * .5 + .5) * innerHeight}px) translate(-50%,-100%)`; }
function labels() {
  lbMe.textContent = me.name; place(lbMe, me.x, 2.45, me.z);
  lbMate.style.display = mate ? '' : 'none'; if (mate) { lbMate.textContent = mate.name; place(lbMate, mate.x, 2.45, mate.z); }
  if (nearV && near) {
    lbAct.style.display = ''; lbAct.className = 'tip ' + (nearV.ok ? 'ok' : 'no'); lbAct.innerHTML = nearV.label + (nearV.sub ? `<small>${nearV.sub}</small>` : '');
    const y = near.k === 'plot' ? 1.3 : near.k === 'animal' ? 2 : near.k === 'tree' ? 3.8 : 3.4, z = near.k === 'barn' || near.k === 'shop' || near.k === 'board' || near.k === 'fac' ? near.z - 1.5 : near.k === 'tree' ? near.z - 1 : near.z; place(lbAct, near.x, y, z);
    $('#actL').textContent = nearV.kind === 'harvest' ? 'เก็บ' : nearV.kind === 'water' ? 'รดน้ำ' : nearV.kind === 'plant' ? 'ปลูก' : nearV.kind === 'feed' ? 'ให้อาหาร' : nearV.kind === 'open' ? 'เปิด' : 'รอ';
    $('#act').classList.toggle('dim', !nearV.ok);
  } else { lbAct.style.display = 'none'; $('#actL').textContent = 'ทำ'; $('#act').classList.add('dim'); }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += .016; f.p.y += .02; place(f.el, f.p.x, f.p.y, f.p.z); f.el.style.opacity = Math.min(1, 2.4 - f.t * 2); if (f.t > 1.2) { f.el.remove(); floats.splice(i, 1); } }
}

/* =================== title screen =================== */
function title() {
  const qRoom = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  $('#nm').value = pref.name; const pick = () => document.querySelectorAll('[data-look]').forEach(b => b.classList.toggle('sel', +b.dataset.look === pref.look)); pick();
  document.querySelectorAll('[data-look]').forEach(b => b.onclick = () => { pref.look = +b.dataset.look; savePref(); pick(); });
  $('#tsub').textContent = fresh(S) ? 'ปลูก เก็บ แปรรูป ส่งออเดอร์ ไปด้วยกัน' : `ฟาร์มของคุณ · เลเวล ${S.lvl} · ${S.coins.toLocaleString()} เหรียญ`;
  if (qRoom) { $('#tjoin').hidden = false; $('#tcode').textContent = qRoom; }
  const go = async (join) => {
    pref.name = ($('#nm').value || '').trim().slice(0, 12) || 'ฉัน'; savePref(); me.name = pref.name;
    if (me.look !== pref.look) { scene.remove(me.m.g); me.look = pref.look; me.m = personMesh(me.look); scene.add(me.m.g); }
    $('#title').classList.add('off'); document.body.classList.add('ingame'); started = true; $('#hud').classList.add('on'); updatePartnerUI(); hotbar(); snd('pop');
    if (join) { openPanel('mate'); $('#jcode').value = qRoom; startJoin(qRoom); }
    else if (fresh(S)) setTimeout(() => toast('เดินไปที่แปลงข้าวสาลีที่วิบวับ แล้วกดเก็บ'), 900);
  };
  $('#play').onclick = () => go(false); $('#tjoinB').onclick = () => go(true);
}
title(); hotbar(); requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', save);
window.__farm = { get S() { return S; }, me, act, apply, openPanel, set zoom(v) { zoom = v; }, set off(v) { off = v; } };
