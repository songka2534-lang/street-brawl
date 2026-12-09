/* Asni Wars — step 1: the map. RTS camera, minimap, fog of war, day/night, a test scout and the HUD. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BASES, RACES, PLAYER_RACE, heightAt, clamp, lerp, smooth } from './layout.js?v=3';
import { createFow } from './fow.js?v=3';
import { buildWorld } from './world.js?v=3';

const $ = s => document.querySelector(s);
const touchUI = matchMedia('(pointer:coarse)').matches;
const mobile = touchUI && Math.min(innerWidth, innerHeight) < 820;
const progress = (t, p) => { $('#ldt').textContent = t; $('#ldb').style.width = Math.round(p) + '%'; return new Promise(r => setTimeout(r, 0)); };

/* ---------- renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !mobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#stage').appendChild(renderer.domElement);
const cvs = renderer.domElement;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fc8e8');
scene.fog = new THREE.Fog('#9fc8e8', 400, 900);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 1, 2000);

const hemi = new THREE.HemisphereLight('#bfe3ff', '#5b6b3a', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d6', 2.6);
sun.castShadow = !mobile;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -.0006; sun.shadow.normalBias = .6;
scene.add(sun, sun.target);

const fow = createFow(THREE);

/* ---------- camera rig (Warcraft-style: fixed angle, pan + zoom) ---------- */
const PITCH = 56 * Math.PI / 180;
const own = BASES.find(b => b.race === PLAYER_RACE);
const cam = { x: own.x + 20, z: own.z + 30, dist: 125, want: 125, min: 40, max: 560 };
function placeCamera() {
  cam.x = clamp(cam.x, -290, 290); cam.z = clamp(cam.z, -290, 300);
  camera.position.set(cam.x, cam.dist * Math.sin(PITCH), cam.z + cam.dist * Math.cos(PITCH));
  camera.lookAt(cam.x, 0, cam.z);
}
placeCamera();

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function groundAt(cx, cy, out = new THREE.Vector3()) {
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(ground, out);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- build the world ---------- */
await progress('กำลังเตรียมแผนที่…', 8);
const world = await buildWorld(THREE, { scene, mobile, fow, mergeGeometries, progress });

/* ---------- test scout: a hawk that flies over trees and water ---------- */
const scout = new THREE.Group();
{
  const white = fow.patch(new THREE.MeshStandardMaterial({ color: '#e9eef7', flatShading: true })), blue = fow.patch(new THREE.MeshStandardMaterial({ color: RACES[PLAYER_RACE].color, flatShading: true }));
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), white); body.scale.set(1, .8, 2.2); scout.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.75, 8, 6), white); head.position.set(0, .4, 2); scout.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 5), new THREE.MeshStandardMaterial({ color: '#f2c14e' })); beak.rotation.x = Math.PI / 2; beak.position.set(0, .3, 2.9); scout.add(beak);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.4, .15, 1.4), blue); tail.position.set(0, 0, -2.4); scout.add(tail);
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * .8, .2, 0); const w = new THREE.Mesh(new THREE.BoxGeometry(3.6, .14, 1.5), blue); w.position.x = s * 1.8; p.add(w); scout.add(p); scout.userData[s < 0 ? 'wl' : 'wr'] = p; }
  scout.traverse(o => { o.castShadow = true; });
  scout.scale.setScalar(1.5);
  scene.add(scout);
}
const selRing = new THREE.Mesh(new THREE.RingGeometry(3.4, 4.2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#9be27a', transparent: true, opacity: .9, depthTest: false }));
selRing.renderOrder = 5; scene.add(selRing);
const markRing = new THREE.Mesh(new THREE.RingGeometry(2, 2.8, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#9be27a', transparent: true, depthTest: false }));
markRing.renderOrder = 5; markRing.visible = false; scene.add(markRing);
const hiRing = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: .85, depthTest: false }));
hiRing.renderOrder = 5; hiRing.visible = false; scene.add(hiRing);

const S = { x: own.x + 30, z: own.z + 30, tx: null, tz: null, speed: 26, vision: 42, sel: true, mark: 0 };
function orderScout(x, z) {
  S.tx = clamp(x, -292, 292); S.tz = clamp(z, -292, 292);
  markRing.position.set(S.tx, heightAt(S.tx, S.tz) + .2, S.tz); markRing.visible = true; S.mark = .8;
}

/* ---------- info panel ---------- */
function showInfo(o) {
  $('#infoTitle').textContent = o.title; $('#infoSub').textContent = o.sub || '';
  $('#infoLines').innerHTML = ''; for (const l of o.lines || []) { const li = document.createElement('li'); li.textContent = l; $('#infoLines').appendChild(li); }
  const p = $('#por'); p.style.background = o.color || '#2a2f3a'; p.style.borderColor = o.border || '#d9a441'; p.textContent = o.tag || '';
}
const COLORS = { mine: '#f2c14e', camp: '#e08a3f', tower: '#9a948a', boss: '#b48cff' };
function showDefault() {
  hiRing.visible = false;
  showInfo({ title: 'แผนที่ Asni Wars', sub: 'ขั้นที่ 1 · สำรวจแผนที่', color: '#27301f', lines: touchUI
    ? ['แตะพื้นเพื่อสั่งเหยี่ยวบินไป', 'แตะเหมือง แคมป์ หอ หรือบอส เพื่อดูข้อมูล', 'ลาก 1 นิ้วเลื่อนกล้อง · 2 นิ้วซูม']
    : ['คลิกขวาที่พื้นเพื่อสั่งเหยี่ยวบินไป', 'คลิกซ้ายที่เหมือง แคมป์ หอ หรือบอส เพื่อดูข้อมูล', 'เลื่อนกล้อง: เมาส์ชนขอบจอ / ลูกศร · ซูม: ลูกกลิ้ง'] });
}
function showScout() {
  hiRing.visible = false;
  showInfo({ title: 'เหยี่ยวสอดแนม', sub: 'หน่วยทดสอบ · มนุษย์', color: '#e9eef7', border: '#9be27a', tag: 'บินได้', lines: [`การมองเห็น ${S.vision} · ความเร็ว ${S.speed}`, 'บินข้ามป่าและแม่น้ำได้', touchUI ? 'แตะพื้นเพื่อสั่งบิน' : 'คลิกขวาที่พื้นเพื่อสั่งบิน'] });
}
function showLandmark(l) {
  S.sel = l.type === 'scout';
  const c = l.race ? RACES[l.race].color : COLORS[l.type];
  showInfo({ title: l.name, sub: l.sub, color: c, lines: fow.isExplored(l.x, l.z) ? l.lines : ['ยังไม่เคยสำรวจพื้นที่นี้'] });
  hiRing.scale.setScalar(l.r); hiRing.position.set(l.x, heightAt(l.x, l.z) + .3, l.z); hiRing.visible = true;
}
function select(sc) { S.sel = sc; selRing.visible = sc; if (sc) showScout(); else showDefault(); }
showScout();

/* what is at a ground point? scout first, then the nearest landmark */
function pickAt(cx, cy) {
  const sp = scoutScreen(); if (Math.hypot(sp.x - cx, sp.y - cy) < 34) return 'scout';
  const g = groundAt(cx, cy); if (!g) return null;
  let best = null, bd = 1e9;
  for (const l of world.landmarks) { const d = Math.hypot(g.x - l.x, g.z - l.z); if (d < l.r && d < bd) { bd = d; best = l; } }
  return best;
}
const V3 = new THREE.Vector3();
function scoutScreen() { V3.copy(scout.position).project(camera); return { x: (V3.x + 1) / 2 * innerWidth, y: (1 - V3.y) / 2 * innerHeight, z: V3.z }; }

/* ---------- pointer input ---------- */
const P = new Map(); let drag = null, dragSelect = false;
const box = $('#box');
cvs.addEventListener('contextmenu', e => e.preventDefault());
cvs.addEventListener('pointerdown', e => {
  cvs.setPointerCapture(e.pointerId);
  P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), b: e.button, type: e.pointerType });
  if (e.pointerType === 'mouse') {
    if (e.button === 2) { if (S.sel) { const g = groundAt(e.clientX, e.clientY); if (g) orderScout(g.x, g.z); } else toast('เลือกเหยี่ยวก่อน แล้วค่อยคลิกขวาสั่งบิน'); }
    else if (e.button === 1) { e.preventDefault(); drag = { mode: 'pan', g: groundAt(e.clientX, e.clientY) }; }
    else if (e.button === 0) drag = { mode: 'click' };
  } else {
    if (P.size === 1) drag = { mode: 'tap' };
    else if (P.size === 2) { const [a, b] = [...P.values()]; drag = { mode: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), g: groundAt((a.x + b.x) / 2, (a.y + b.y) / 2), dist: cam.want }; box.style.display = 'none'; }
  }
});
cvs.addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true;
  const p = P.get(e.pointerId); if (!p || !drag) return;
  p.x = e.clientX; p.y = e.clientY;
  const moved = Math.hypot(p.x - p.x0, p.y - p.y0);
  if (drag.mode === 'click' && moved > 6) drag.mode = 'box';
  if (drag.mode === 'tap' && moved > 9) { drag = dragSelect ? { mode: 'box' } : { mode: 'pan', g: groundAt(p.x0, p.y0) }; }
  if (drag.mode === 'box') { const x = Math.min(p.x0, p.x), y = Math.min(p.y0, p.y); Object.assign(box.style, { display: 'block', left: x + 'px', top: y + 'px', width: Math.abs(p.x - p.x0) + 'px', height: Math.abs(p.y - p.y0) + 'px' }); }
  if (drag.mode === 'pan' && drag.g) { const g = groundAt(p.x, p.y); if (g) { cam.x += drag.g.x - g.x; cam.z += drag.g.z - g.z; placeCamera(); } }
  if (drag.mode === 'pinch' && P.size === 2) {
    const [a, b] = [...P.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    cam.want = cam.dist = clamp(drag.dist * drag.d / Math.max(20, d), cam.min, cam.max); placeCamera();
    const g = groundAt((a.x + b.x) / 2, (a.y + b.y) / 2); if (g && drag.g) { cam.x += drag.g.x - g.x; cam.z += drag.g.z - g.z; placeCamera(); }
  }
});
function endPointer(e) {
  const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId);
  if (!drag) return;
  if (drag.mode === 'box' && p) {
    box.style.display = 'none';
    const x0 = Math.min(p.x0, p.x), x1 = Math.max(p.x0, p.x), y0 = Math.min(p.y0, p.y), y1 = Math.max(p.y0, p.y);
    const sp = scoutScreen(); select(sp.x >= x0 - 10 && sp.x <= x1 + 10 && sp.y >= y0 - 10 && sp.y <= y1 + 10 && sp.z < 1);
  } else if (drag.mode === 'click') {
    const hit = pickAt(p.x, p.y);
    if (hit === 'scout') select(true); else if (hit) { select(false); showLandmark(hit); } else select(false);
  } else if (drag.mode === 'tap' && performance.now() - p.t < 450) {
    const hit = pickAt(p.x, p.y);
    if (hit === 'scout') select(true);
    else if (hit && hit.type !== 'base') { showLandmark(hit); S.sel = true; selRing.visible = true; }
    else { const g = groundAt(p.x, p.y); if (g) { if (!S.sel) select(true); orderScout(g.x, g.z); } }
  }
  if (P.size === 0) drag = null;
  else if (drag.mode === 'pinch') { const [a] = [...P.values()]; drag = { mode: 'pan', g: groundAt(a.x, a.y) }; }
}
cvs.addEventListener('pointerup', endPointer);
cvs.addEventListener('pointercancel', e => { P.delete(e.pointerId); box.style.display = 'none'; if (!P.size) drag = null; });
cvs.addEventListener('wheel', e => { e.preventDefault(); cam.want = clamp(cam.want * Math.exp(e.deltaY * .0012), cam.min, cam.max); }, { passive: false });

/* edge scrolling + arrow keys */
const mouse = { x: innerWidth / 2, y: innerHeight / 2, in: false };
document.addEventListener('mouseleave', () => { mouse.in = false; });
document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true; });
window.addEventListener('blur', () => { mouse.in = false; keys.clear(); });
const keys = new Set();
const ACT = {
  home() { cam.x = own.x + 20; cam.z = own.z + 30; cam.want = 125; placeCamera(); },
  scout() { cam.x = S.x; cam.z = S.z; placeCamera(); select(true); },
  stop() { S.tx = S.tz = null; },
  fog() { fow.setOn(!fow.on); syncToggles(); toast(fow.on ? 'เปิดหมอกบังวิสัยทัศน์' : 'ปิดหมอก: เห็นทั้งแผนที่'); },
  labels() { $('#labels').classList.toggle('off'); syncToggles(); },
  time() { if (clock.h >= 6 && clock.h < 18.5) { clock.h = 18.6; toast('ข้ามไปช่วงค่ำ'); } else { if (clock.h >= 18.5) clock.day++; clock.h = 5.9; toast('ข้ามไปเช้าวันใหม่'); } },
  overview() { cam.x = 0; cam.z = 70; cam.want = cam.want > 400 ? 125 : 540; },
  zin() { cam.want = clamp(cam.want / 1.35, cam.min, cam.max); },
  zout() { cam.want = clamp(cam.want * 1.35, cam.min, cam.max); },
  help() { $('#help').showModal(); },
  full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => toast('เบราว์เซอร์นี้เปิดเต็มจอไม่ได้')); },
  drag() { dragSelect = !dragSelect; syncToggles(); toast(dragSelect ? 'ลากนิ้วเพื่อตีกรอบเลือก' : 'ลากนิ้วเพื่อเลื่อนกล้อง'); }
};
function syncToggles() {
  const lab = !$('#labels').classList.contains('off');
  for (const el of document.querySelectorAll('[data-act="fog"],#tbFog')) el.setAttribute('aria-pressed', fow.on);
  for (const el of document.querySelectorAll('[data-act="labels"],#tbLabels')) el.setAttribute('aria-pressed', lab);
  document.querySelector('[data-act="drag"]').setAttribute('aria-pressed', dragSelect);
}
for (const b of document.querySelectorAll('[data-act]')) b.addEventListener('click', () => ACT[b.dataset.act]());
$('#tbLabels').onclick = ACT.labels; $('#tbFog').onclick = ACT.fog; $('#tbHelp').onclick = ACT.help;
if (!document.documentElement.requestFullscreen) document.querySelector('[data-act="full"]').remove();
const HOT = { h: 'home', ' ': 'scout', s: 'stop', f: 'fog', l: 'labels', n: 'time', z: 'overview', '+': 'zin', '=': 'zin', '-': 'zout', F1: 'help' };
window.addEventListener('keydown', e => {
  if ($('#help').open) return;
  if (e.key.startsWith('Arrow')) { keys.add(e.key); e.preventDefault(); return; }
  const a = HOT[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (a && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); ACT[a](); }
});
window.addEventListener('keyup', e => keys.delete(e.key));

/* ---------- minimap ---------- */
const mm = $('#mm'), mctx = mm.getContext('2d');
const mmBg = document.createElement('canvas'); mmBg.width = mmBg.height = 300;
{
  const b = mmBg.getContext('2d'), gc = world.groundCanvas, s = gc.width / 680;
  b.drawImage(gc, 40 * s, 40 * s, 600 * s, 600 * s, 0, 0, 300, 300);
  const W = 300, m = v => (v + 300) / 600 * W;
  for (const l of world.landmarks) {
    const x = m(l.x), y = m(l.z); b.lineWidth = 1.5; b.strokeStyle = '#1a1408';
    if (l.type === 'mine') { b.fillStyle = '#f2c14e'; b.save(); b.translate(x, y); b.rotate(Math.PI / 4); b.fillRect(-4, -4, 8, 8); b.strokeRect(-4, -4, 8, 8); b.restore(); }
    else if (l.type === 'camp') { b.fillStyle = '#e08a3f'; b.beginPath(); b.arc(x, y, 3.5, 0, 7); b.fill(); b.stroke(); }
    else if (l.type === 'tower') { b.fillStyle = '#e8e4d8'; b.fillRect(x - 3.5, y - 3.5, 7, 7); b.strokeRect(x - 3.5, y - 3.5, 7, 7); }
    else if (l.type === 'boss') { b.strokeStyle = '#d9a441'; b.lineWidth = 2.5; b.fillStyle = '#3b2a1a'; b.beginPath(); b.arc(x, y, 9, 0, 7); b.fill(); b.stroke(); }
    else if (l.type === 'base') { b.fillStyle = RACES[l.race].color; b.fillRect(x - 13, y - 13, 26, 26); b.strokeStyle = 'rgba(255,255,255,.7)'; b.strokeRect(x - 13, y - 13, 26, 26); }
  }
}
function sizeMinimap() { const r = mm.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); mm.width = Math.round(r.width * d); mm.height = Math.round(r.height * d); }
sizeMinimap();
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]], CV = new THREE.Vector3();
function drawMinimap() {
  const W = mm.width, H = mm.height, m = v => (v + 300) / 600, c = mctx;
  c.clearRect(0, 0, W, H); c.drawImage(mmBg, 0, 0, W, H);
  fow.drawMinimap(c, W, H);
  c.fillStyle = '#9be27a'; c.beginPath(); c.arc(m(S.x) * W, m(S.z) * H, Math.max(3, W / 60), 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, W / 120); c.beginPath();
  corners.forEach(([u, v], i) => { const g = groundAt(u * innerWidth, v * (innerHeight - (innerWidth > 1000 && innerHeight > 560 ? 200 : 0)), CV); if (!g) return; const x = m(clamp(g.x, -300, 300)) * W, y = m(clamp(g.z, -300, 300)) * H; i ? c.lineTo(x, y) : c.moveTo(x, y); });
  c.closePath(); c.stroke();
}
function mmWorld(e) { const r = mm.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 600 - 300, z: ((e.clientY - r.top) / r.height) * 600 - 300 }; }
let mmDrag = false;
mm.addEventListener('contextmenu', e => e.preventDefault());
mm.addEventListener('pointerdown', e => {
  const w = mmWorld(e);
  if (e.button === 2) { if (S.sel) orderScout(w.x, w.z); return; }
  mmDrag = true; mm.setPointerCapture(e.pointerId); cam.x = w.x; cam.z = w.z - cam.dist * .12; placeCamera();
});
mm.addEventListener('pointermove', e => { if (!mmDrag) return; const w = mmWorld(e); cam.x = w.x; cam.z = w.z - cam.dist * .12; placeCamera(); });
mm.addEventListener('pointerup', () => { mmDrag = false; });

/* ---------- labels ---------- */
const LB = world.landmarks.map(l => {
  const el = document.createElement('div'); el.className = 'lb ' + l.type; el.textContent = l.type === 'mine' ? 'เหมืองทอง' : l.type === 'camp' ? 'แคมป์ ระดับ ' + l.sub.match(/\d/)[0] : l.type === 'base' ? l.name : l.type === 'boss' ? 'บอส: อสูรอัสนี' : l.name;
  if (l.type === 'base') el.style.borderColor = RACES[l.race].color;
  $('#labels').appendChild(el);
  const lift = { mine: 9, camp: 7, tower: 22, boss: 16, base: 20 }[l.type];
  return { l, el, p: new THREE.Vector3(l.x, heightAt(l.x, l.z) + lift, l.z), shown: true };
});
function updateLabels() {
  if ($('#labels').classList.contains('off')) return;
  for (const o of LB) {
    const far = cam.dist > (o.l.type === 'base' || o.l.type === 'boss' ? 400 : 190);
    let ok = !far && fow.isExplored(o.l.x, o.l.z);
    if (ok) { CV.copy(o.p).project(camera); ok = CV.z < 1 && Math.abs(CV.x) < 1.1 && Math.abs(CV.y) < 1.1; }
    if (ok) { o.el.style.transform = `translate(${(CV.x + 1) / 2 * innerWidth}px,${(1 - CV.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
    if (ok !== o.shown) { o.el.style.display = ok ? '' : 'none'; o.shown = ok; }
  }
}

/* ---------- day / night ---------- */
const clock = { h: 8, day: 1 };
const C1 = new THREE.Color(), C2 = new THREE.Color(), SUN = new THREE.Vector3();
const COL = { daySky: new THREE.Color('#9fc8e8'), nightSky: new THREE.Color('#0c1528'), sunDay: new THREE.Color('#fff1d6'), sunWarm: new THREE.Color('#ffb070'), moon: new THREE.Color('#8fa8ff'), hemiDay: new THREE.Color('#bfe3ff'), hemiNight: new THREE.Color('#2a3c6e'), gDay: new THREE.Color('#5b6b3a'), gNight: new THREE.Color('#141824') };
function updateLight(dt) {
  clock.h += dt / 20; if (clock.h >= 24) { clock.h -= 24; clock.day++; }
  const h = clock.h, day = smooth(5.5, 7, h) * (1 - smooth(17.5, 19, h));
  const t = clamp((h - 6) / 12, 0, 1), el = Math.sin(Math.PI * t);
  if (day > .02) SUN.set(-Math.cos(Math.PI * t) * .9, Math.max(.3, el), .5).normalize(); else SUN.set(.4, .85, .35).normalize();
  const warm = clamp(day * (1 - el) * 1.6, 0, 1);
  sun.color.copy(COL.moon).lerp(C1.copy(COL.sunDay).lerp(COL.sunWarm, warm), day);
  sun.intensity = lerp(.8, 2.6, day);
  hemi.color.copy(COL.hemiNight).lerp(COL.hemiDay, day); hemi.groundColor.copy(COL.gNight).lerp(COL.gDay, day); hemi.intensity = lerp(.75, 1.1, day);
  scene.background.copy(COL.nightSky).lerp(COL.daySky, day); scene.fog.color.copy(scene.background);
  world.waterMat.uniforms.uLight.value = lerp(.5, 1, day);
  const hh = Math.floor(h), mmn = Math.floor((h - hh) * 60);
  const txt = `${day > .5 ? 'กลางวัน' : 'กลางคืน'} ${String(hh).padStart(2, '0')}:${String(mmn).padStart(2, '0')}`;
  if (txt !== updateLight.last) { $('#clockTxt').textContent = txt; updateLight.last = txt; }
}

/* ---------- resize ---------- */
function onResize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); sizeMinimap(); placeCamera(); }
addEventListener('resize', onResize);

/* ---------- main loop ---------- */
let last = performance.now(), T = 0, fowT = 0, mmT = 0, shadowSize = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
  // camera pan from keys / screen edges
  let px = 0, pz = 0;
  if (keys.has('ArrowLeft')) px--; if (keys.has('ArrowRight')) px++; if (keys.has('ArrowUp')) pz--; if (keys.has('ArrowDown')) pz++;
  if (mouse.in && !touchUI && !drag && !mmDrag && document.hasFocus() && !$('#help').open) { const E = 10; if (mouse.x < E) px--; if (mouse.x > innerWidth - E) px++; if (mouse.y < E) pz--; if (mouse.y > innerHeight - E) pz++; }
  if (px || pz) { const sp = cam.dist * 1.25 * dt; cam.x += px * sp; cam.z += pz * sp; }
  cam.dist += (cam.want - cam.dist) * Math.min(1, dt * 10);
  scene.fog.near = cam.dist * 1.8; scene.fog.far = cam.dist * 3.6 + 200;
  placeCamera();

  // scout flight
  if (S.tx !== null) {
    const dx = S.tx - S.x, dz = S.tz - S.z, d = Math.hypot(dx, dz);
    if (d < .6) S.tx = S.tz = null; else { const st = Math.min(d, S.speed * dt); S.x += dx / d * st; S.z += dz / d * st; scout.rotation.y = Math.atan2(dx, dz); }
  }
  const gy = Math.max(heightAt(S.x, S.z), 0);
  scout.position.set(S.x, gy + 12 + Math.sin(T * 2.2) * .5, S.z);
  const flap = S.tx !== null ? Math.sin(T * 12) * .55 : Math.sin(T * 3) * .15 + .1;
  scout.userData.wl.rotation.z = flap; scout.userData.wr.rotation.z = -flap;
  selRing.position.set(S.x, gy + .25, S.z); selRing.visible = S.sel;
  if (S.mark > 0) { S.mark -= dt; markRing.scale.setScalar(1 + (1 - S.mark / .8) * 1.4); markRing.material.opacity = Math.max(0, S.mark / .8); if (S.mark <= 0) markRing.visible = false; }
  if (hiRing.visible) hiRing.material.opacity = .6 + Math.sin(T * 4) * .25;

  // fog of war + minimap
  fowT -= dt; if (fowT <= 0) { fowT = .12; fow.update([{ x: own.x, z: own.z, r: 78 }, { x: S.x, z: S.z, r: S.vision }]); }
  mmT -= dt; if (mmT <= 0) { mmT = .1; drawMinimap(); }

  updateLight(dt);
  // shadows follow the camera
  if (sun.castShadow) {
    const sz = Math.ceil((cam.dist * 1.15 + 30) / 20) * 20;
    if (sz !== shadowSize) { shadowSize = sz; Object.assign(sun.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 1, far: 700 }); sun.shadow.camera.updateProjectionMatrix(); }
    sun.target.position.set(cam.x, 0, cam.z - cam.dist * .15); sun.position.copy(sun.target.position).addScaledVector(SUN, 300);
  } else { sun.position.copy(SUN).multiplyScalar(300); }

  world.tick(T);
  renderer.render(scene, camera);
  updateLabels();
  requestAnimationFrame(frame);
}

await progress('พร้อมแล้ว', 100);
fow.update([{ x: own.x, z: own.z, r: 78 }, { x: S.x, z: S.z, r: S.vision }]);
syncToggles();
requestAnimationFrame(t => { last = t; frame(t); });
setTimeout(() => { $('#load').classList.add('done'); toast(touchUI ? 'แตะพื้นเพื่อสั่งเหยี่ยวบินสำรวจ' : 'คลิกขวาที่พื้นเพื่อสั่งเหยี่ยวบินสำรวจ'); }, 250);
