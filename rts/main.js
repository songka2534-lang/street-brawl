/* Asni Wars — step 2 round 1: economy. RTS camera, minimap, fog of war, day/night, selection, orders, building. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BASES, RACES, PLAYER_RACE, heightAt, waterMask, cliffMask, forestDensity, clamp, lerp, smooth, SIZE, HALF, WORLD, WHALF, MAP_KEY, MAP_TYPE } from './layout.js?v=28';
import { createFow } from './fow.js?v=22';
import { buildWorld } from './world.js?v=33';
import { createGrid } from './grid.js?v=28';
import { loadAssets, ghost as makeGhost } from './assets.js?v=22';
import { loadPeople } from './people.js?v=22';
import { loadKay, makeKayHero, kayReady } from './kayhero.js?v=24';
import { KU, makeKayUnit, kuReady } from './kayunit.js?v=25';
import { wallMesh } from './walls.js?v=1';
import { createSfx } from '../moba/sfx.js?v=1210d';
import { createGame } from './game.js?v=48';
import { createAudio } from './audio.js?v=25';
const audio = createAudio();
addEventListener('pointerdown', () => audio.unlock(), { capture: true }); addEventListener('keydown', () => audio.unlock(), { capture: true });
import { BUILDINGS, ABILITIES, UNITS } from './data.js?v=34';
import { makeOrcBuilding } from './orcbuild.js?v=22';
import { makeDemonBuilding } from './demonbuild.js?v=22';
import { makeElfBuilding } from './elfbuild.js?v=22';
import { loadCreatures } from './creatures.js?v=24';
import { commands, renderCommands, renderInfo, setIconSource } from './hud.js?v=35';
import { createIcons } from './icons.js?v=32';
import { createWeather } from './weather.js?v=2';
import { createBossFx } from './bossfx.js?v=4';
import { createAtmos, PHASE_NAME, SEASONS, SEASON_KEYS } from './atmos.js?v=29';
import { createSparkle } from './sparkle.js?v=2';
import { createGlow } from './glowfx.js?v=7';
import { createBot } from './bot.js?v=31';
import { makePortrait } from './portrait.js?v=23';

const $ = s => document.querySelector(s);
const touchUI = matchMedia('(pointer:coarse)').matches;
const mobile = touchUI && Math.min(innerWidth, innerHeight) < 820;
const progress = (t, p) => { $('#ldt').textContent = t; $('#ldb').style.width = Math.round(p) + '%'; return new Promise(r => setTimeout(r, 0)); };

/* ---------- renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5)); renderer.debug.checkShaderErrors = false;   // skipping the shader error check makes new materials compile without a hitch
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
sun.castShadow = !mobile; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -.0006; sun.shadow.normalBias = .6;
scene.add(sun, sun.target);
const fow = createFow(THREE);

/* ---------- camera rig ---------- */
const PITCH = 56 * Math.PI / 180;
const own = BASES.find(b => b.race === PLAYER_RACE);
const cam = { x: own.x - 10, z: own.z + 22, dist: 120, want: 120, min: 40, max: 680 };
function placeCamera() {
  cam.x = clamp(cam.x, -HALF + 10, HALF - 10); cam.z = clamp(cam.z, -HALF + 10, HALF);
  camera.position.set(cam.x, cam.dist * Math.sin(PITCH), cam.z + cam.dist * Math.cos(PITCH));
  camera.lookAt(cam.x, 0, cam.z);
}
placeCamera();
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function groundAt(cx, cy, out = new THREE.Vector3()) { ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(ground, out); }
/* Dec 2026: clicks land where the cursor really points — march the view ray down onto the terrain (hills, ridges, the volcano)
   instead of a flat y=0 plane, which put orders and markers off to one side on raised ground. Panning keeps the flat plane. */
const _tp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3();
window.__terrainAt = (x, y) => terrainAt(x, y); window.__hAt = (x, z) => Math.max(heightAt(x, z), -.45);
function terrainAt(cx, cy, out = new THREE.Vector3()) {
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const R = ray.ray;
  const gh = (x, z) => Math.max(heightAt(x, z), -.45);
  _tp.constant = -70; let a = R.intersectPlane(_tp, _ta); if (!a) a = _ta.copy(R.origin); if (R.origin.y < 70) a.copy(R.origin);
  _tp.constant = 4; const b = R.intersectPlane(_tp, _tb); if (!b) return groundAt(cx, cy, out);
  const L = a.distanceTo(b), n = Math.max(8, Math.ceil(L / 1.5)); let prev = 0;
  for (let i = 1; i <= n; i++) { const t = i / n; _tc.lerpVectors(a, b, t);
    if (_tc.y <= gh(_tc.x, _tc.z)) { let lo = prev, hi = t; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; _tc.lerpVectors(a, b, m); if (_tc.y <= gh(_tc.x, _tc.z)) hi = m; else lo = m; } _tc.lerpVectors(a, b, hi); return out.copy(_tc); }
    prev = t; }
  return out.copy(b);
}
const V3 = new THREE.Vector3();
function toScreen(x, y, z) { V3.set(x, y, z).project(camera); return { x: (V3.x + 1) / 2 * innerWidth, y: (1 - V3.y) / 2 * innerHeight, ok: V3.z < 1 && Math.abs(V3.x) < 1.15 && Math.abs(V3.y) < 1.15 }; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- world, grid, models, game ---------- */
await progress('กำลังเตรียมแผนที่…', 8);
const world = await buildWorld(THREE, { scene, mobile, fow, mergeGeometries, progress });
await progress('กำลังคำนวณทางเดิน…', 95);
const grid = createGrid({ waterMask: (x, z) => Math.max(waterMask(x, z), cliffMask(x, z)), bridges: world.bridges, trees: world.trees, mines: [] });
await progress('กำลังโหลดโมเดลอาคาร…', 96);
const T = 'blue', BNAMES = ['barracks', 'castle', 'home_A', 'home_B', 'archeryrange', 'lumbermill', 'blacksmith', 'tower_base', 'tower_A', 'tower_B', 'tower_catapult', 'well', 'market', 'church', 'tavern', 'windmill'];
const MODELS = ['blue', 'red'].flatMap(c => BNAMES.map(n => `${c}/building_${n}_${c}`)).concat(['blue/building_mine_blue'])
  .concat(['neutral/building_scaffolding', 'neutral/building_stage_A', 'neutral/building_stage_B', 'neutral/building_stage_C', 'neutral/building_destroyed'])
  .concat(['barrel', 'flag_blue', 'flag_red', 'wheelbarrow', 'resource_lumber', 'resource_stone', 'crate_A_big', 'crate_A_small', 'crate_B_big', 'crate_long_A', 'crate_open', 'sack', 'pallet', 'bucket_water', 'bucket_arrows', 'ladder', 'weaponrack', 'target'].map(n => 'props/' + n));
await loadAssets(THREE, fow, MODELS, p => progress('กำลังโหลดโมเดลอาคาร…', 96 + p * 2));
await progress('กำลังโหลดตัวละคร…', 98);
await Promise.all([loadPeople(THREE), loadCreatures(THREE, ['dragon', 'raptor', 'skeleton', 'bat', ...(MAP_TYPE === 'islands' ? ['apato'] : [])])]);
loadKay(THREE); /* the three MOBA heroes load in the background */
/* start menu: choose the bot's difficulty (or practise alone) */
await progress('พร้อมแล้ว', 100);
$('#load').classList.add('done');
const pickV = g => $(`#menu [data-group=${g}] [aria-pressed=true]`).dataset.v;
const RACES4 = ['human', 'orc', 'demon', 'elf'], RNAME = { human: 'มนุษย์', orc: 'ออร์ค', demon: 'ปีศาจ', elf: 'เอลฟ์' };
let online = null;   // { role:'host'|'guest', api, partnerRace, setup }
/* menu choices are remembered; the map size is baked into the world, so changing it saves the choices and reloads */
const MENU_KEY = 'asniwars-menu', press = (g, v) => { const b = $(`#menu [data-group=${g}] [data-v="${v}"]`); if (b) b.parentElement.querySelectorAll('.mtog').forEach(x => x.setAttribute('aria-pressed', x === b)); };
try { const saved = JSON.parse(localStorage.getItem(MENU_KEY) || 'null'); if (saved) for (const g of ['race', 'brace', 'season']) if (saved[g]) press(g, saved[g]); } catch (e) { }
press('map', MAP_KEY); press('mapt', MAP_TYPE);
const saveMenu = () => { try { localStorage.setItem(MENU_KEY, JSON.stringify({ race: pickV('race'), brace: pickV('brace'), season: pickV('season') })); } catch (e) { } };
function switchMap(k, rejoin, mt) {
  saveMenu(); try { if (k) localStorage.setItem('asniwars-map', k); if (mt) localStorage.setItem('asniwars-mapt', mt); if (rejoin) sessionStorage.setItem('asniwars-rejoin', rejoin); } catch (e) { }
  $('#menu').hidden = true; $('#load').classList.remove('done'); progress('กำลังเปลี่ยนแมพ…', 5); location.reload();
}
const choice = await new Promise(res => {
  const m = $('#menu'); m.hidden = false;
  const lobby = $('#lobby'), msgEl = $('#lbMsg');
  m.addEventListener('click', async e => {
    const t = e.target.closest('.mtog');
    if (t && t.closest('[data-group=mapt]')) { if (t.dataset.v === MAP_TYPE) return; if (online) { msgEl.textContent = 'เปลี่ยนแผนที่ได้ก่อนสร้างห้องเท่านั้น'; return; } switchMap(null, null, t.dataset.v); return; }
    if (t && t.closest('[data-group=map]')) { if (t.dataset.v === MAP_KEY) return; if (online) { msgEl.textContent = 'เปลี่ยนขนาดแมพได้ก่อนสร้างห้องเท่านั้น'; return; } switchMap(t.dataset.v); return; }
    if (t) { t.parentElement.querySelectorAll('.mtog').forEach(x => x.setAttribute('aria-pressed', x === t)); saveMenu(); if (online && online.role === 'guest') online.api.send({ t: 'race', r: pickV('race') }); return; }
    const b = e.target.closest('[data-diff]'); if (b && !online) { m.hidden = true; res(b.dataset.diff); return; }
    const od = e.target.closest('[data-ond]'); if (od && online && online.role === 'host' && online.partnerRace) { m.hidden = true; res('online:' + od.dataset.ond); return; }
    if (e.target.closest('#onHost') && !online) {
      lobby.hidden = false; msgEl.textContent = 'กำลังสร้างห้อง…';
      const NET = await import('./net.js?v=22');
      for (let tries = 0; tries < 3 && !online; tries++) {
        const code = NET.newCode();
        try { const api = await NET.host(code, {
            onJoin: () => { msgEl.textContent = 'เพื่อนเข้าห้องแล้ว · รอเพื่อนเลือกเผ่า…'; },
            onData: (pid, d) => { if (d.t === 'hi') online.api.send(pid, { t: 'map', s: MAP_KEY, mt: MAP_TYPE }); if (d.t === 'hi' || d.t === 'race') { online.partnerRace = d.r; online.pid = pid; msgEl.textContent = `เพื่อนเลือกเผ่า${RNAME[d.r]} · กดเริ่มได้เลย`; $('#lbStart').hidden = false; } else if (online.onData) online.onData(pid, d); },
            onLeave: () => { if (online.onLeave) online.onLeave(); else { online.partnerRace = null; $('#lbStart').hidden = true; msgEl.textContent = 'เพื่อนออกจากห้อง · รอคนใหม่…'; } } });
          online = { role: 'host', api, code }; $('#lbCode').textContent = code; msgEl.textContent = 'ส่งรหัสนี้ให้เพื่อน แล้วรอเพื่อนเข้าห้อง';
        } catch (err) { if (tries === 2) msgEl.textContent = 'สร้างห้องไม่ได้ (เช็กอินเทอร์เน็ต)'; }
      }
    }
    if (e.target.closest('#onJoin') && !online) { lobby.hidden = false; $('#lbJoinRow').hidden = false; msgEl.textContent = 'ใส่รหัสห้องที่เพื่อนส่งมา'; $('#lbInput').focus(); }
    if (e.target.closest('#lbGo') && !online) {
      const code = $('#lbInput').value.trim().toUpperCase(); if (code.length !== 5) { msgEl.textContent = 'รหัสต้องมี 5 ตัว'; return; }
      msgEl.textContent = 'กำลังเข้าห้อง…';
      const NET = await import('./net.js?v=22');
      try { const api = await NET.join(code, { onData: d => { if (d.t === 'map' && (d.s !== MAP_KEY || (d.mt || 'classic') !== MAP_TYPE)) { msgEl.textContent = 'เจ้าของห้องใช้แมพอื่น · กำลังเปลี่ยนแมพแล้วเข้าห้องใหม่…'; online.api.close && online.api.close(); switchMap(d.s, code, d.mt || 'classic'); return; } if (d.t === 'go') { m.hidden = true; online.setup = d.setup; res('guest'); } else if (online.onData) online.onData(d); }, onClose: () => { if (online.onClose) online.onClose(); else msgEl.textContent = 'ห้องปิดแล้ว'; } });
        online = { role: 'guest', api }; api.send({ t: 'hi', r: pickV('race') }); $('#lbJoinRow').hidden = true; msgEl.textContent = 'เข้าห้องแล้ว · เลือกเผ่าด้านบนได้ · รอเจ้าของห้องกดเริ่ม…';
      } catch (err) { msgEl.textContent = 'เข้าห้องไม่ได้ (รหัสผิด หรือห้องปิดแล้ว)'; }
    }
  });
  let rj = null; try { rj = sessionStorage.getItem('asniwars-rejoin'); sessionStorage.removeItem('asniwars-rejoin'); } catch (e) { }
  if (rj) { $('#onJoin').click(); $('#lbInput').value = rj; setTimeout(() => $('#lbGo').click(), 50); }
});
const MUL = { easy: .85, normal: 1, hard: 1.2, hell: 1.4 };
const choiceSeason = pickV('season');
const myRace = pickV('race'), botRace = pickV('brace') === 'random' ? ['human', 'orc', 'demon', 'elf'][Math.floor(Math.random() * 4)] : pickV('brace');
const setup = { players: [{ corner: 'human', color: 'blue', team: 1, race: myRace }] };
if (choice !== 'none' && !online) setup.players.push({ corner: 'orc', color: 'red', team: 2, ai: true, difficulty: choice, mul: MUL[choice], race: botRace });
let perm = null;
if (online && online.role === 'host') {
  const d = choice.split(':')[1], rr = () => RACES4[Math.floor(Math.random() * 4)];
  setup.players.push({ corner: 'elf', color: 'blue', hex: '#3ac8b0', team: 1, race: online.partnerRace, remote: true },
    { corner: 'orc', color: 'red', team: 2, ai: true, difficulty: d, mul: MUL[d], race: rr() }, { corner: 'demon', color: 'red', hex: '#e0a03f', team: 2, ai: true, difficulty: d, mul: MUL[d], race: rr() });
  online.api.send(online.pid, { t: 'go', setup });
}
if (online && online.role === 'guest') {
  const S = online.setup.players; perm = { 0: 1, 1: 0 };
  setup.players = [{ ...S[1], remote: false }, { ...S[0], remote: true }, ...S.slice(2).map(p => ({ ...p, ai: false, puppetAi: true }))];
}
let lastAlertPos = null;
const GOPTS = { scene, grid, world, fow, toast, shadows: !mobile, setup, puppet: !!(online && online.role === 'guest'), send: online && online.role === 'guest' ? m => online.api.send(m) : null,
  onAlert: (x, z, bld, owner = 0) => { if (owner !== 0) { if (online && online.role === 'host' && online.pid != null) online.api.send(online.pid, { t: 'al', x: Math.round(x), z: Math.round(z), b: bld ? 1 : 0 }); return; } myAlert(x, z, bld); },
  onEnd: win => showEnd(win) };
function myAlert(x, z, bld) { lastAlertPos = { x, z, t: performance.now() }; audio.play('alert'); toast(bld ? 'ฐานของคุณถูกโจมตี! (กด Space เพื่อไปดู)' : 'ทหารของคุณถูกโจมตี! (กด Space เพื่อไปดู)'); }
const game = createGame(THREE, GOPTS);
for (const m of game.mines) grid.stampRect(m.x, m.z, m.size, 2);
/* hero skills and voices use the MOBA's own sound engine (same recipes and voice files); RTS distances are ~2.6x the MOBA's */
const MX = createSfx({ vol: () => audio.on ? 85 : 0, listener: () => ({ x: cam.x / 2.6, z: cam.z / 2.6 }) });
addEventListener('pointerdown', () => MX.unlock(), { capture: true }); addEventListener('keydown', () => MX.unlock(), { capture: true });
game.onSound = (k, x, z) => { if (typeof k === 'string' && k.startsWith('mx:')) { try { MX.play(k.slice(3), x != null ? { x: x / 2.6, z: z / 2.6 } : null); } catch (e) { } return; } audio.play(k, x, z, cam); };
const bots = game.puppet ? [] : game.players.filter(p => p.ai).map(p => createBot(game, grid, p.id, p.difficulty));
{ const b0 = game.players[0].base; cam.x = b0.x + 10 * Math.sign(b0.x); cam.z = b0.z - 22 * Math.sign(b0.z); placeCamera(); }
if (online && online.role === 'host') {
  let snapT = 0; online.tick = dt => { snapT -= dt; if (snapT <= 0) { snapT = 1 / 6; online.api.bcast(game.snapshot()); } };
  online.onData = (pid, d) => { if (d.t === 'cmd') game.runRemote(1, d.op, d.a || []); else if (d.t === 'pg') doPing(d.x, d.z, false); };
  online.onLeave = () => { toast('เพื่อนหลุดจากเกม — บอทเล่นแทนให้'); bots.push(createBot(game, grid, 1, 'normal')); };
}
if (online && online.role === 'guest') {
  online.onData = d => { if (d.t === 's') game.applySnap(d, perm); else if (d.t === 'pg') doPing(d.x, d.z, false); else if (d.t === 'al') myAlert(d.x, d.z, d.b); };
  online.onClose = () => toast('หลุดจากห้องของเพื่อน');
}
const startT = performance.now();
function showEnd(win) {
  const el = $('#end'); el.hidden = false;
  const mins = Math.max(1, Math.round(game.time / 60)), lost = game.units.filter(u => u.owner === 0).length;
  el.querySelector('h2').textContent = win ? 'ชนะ!' : 'แพ้แล้ว';
  el.querySelector('h2').style.color = win ? '#d9a441' : '#ff8a7a';
  el.querySelector('p').textContent = win ? `ทำลายฐานศัตรูได้หมดในเวลาราว ${mins} นาที` : 'อาคารทั้งหมดของคุณถูกทำลาย';
  try { renderStats(game.stats()); } catch (e) { console.warn('stats', e); }
}
/* end-of-match summary (Dec 2026): a table of totals per side and a line graph over time */
const RACE_TH = { human: 'มนุษย์', orc: 'ออร์ค', elf: 'เอลฟ์', undead: 'อันเดด', demon: 'ปีศาจ' };
function renderStats(S) {
  const box = $('#endStats'); if (!box || !S) return;
  const ps = S.P.filter(p => p && !p.neutral);
  const nm = p => p.id === 0 ? 'คุณ' : p.remote ? 'เพื่อน' : p.ai ? 'บอท' : 'ผู้เล่น';
  const cols = [['kills', 'ฆ่าศัตรู'], ['lost', 'ทหารที่เสีย'], ['trained', 'ผลิตทหาร'], ['built', 'สร้างอาคาร'], ['razed', 'ทำลายอาคาร'], ['gold', 'ทองที่เก็บ'], ['wood', 'ไม้ที่เก็บ']];
  const best = {}; for (const [k] of cols) best[k] = Math.max(...ps.map(p => p.st[k] || 0));
  const fmt = v => v >= 10000 ? (v / 1000).toFixed(1) + 'k' : v.toLocaleString();
  box.innerHTML = `<table class="stt"><thead><tr><th></th>${cols.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${ps.map(p => `<tr class="${p.id === 0 ? 'me' : ''}"><td class="who"><i style="background:${p.hex}"></i>${nm(p)} <small>${RACE_TH[p.race] || ''}${p.team === S.P[0].team && p.id !== 0 ? ' · ทีมเรา' : ''}</small></td>${cols.map(([k]) => `<td class="${p.st[k] && p.st[k] === best[k] ? 'top' : ''}">${fmt(p.st[k] || 0)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <div class="gtabs"><button data-g="0" class="on">กองทัพ (ประชากร)</button><button data-g="1">ทองที่เก็บสะสม</button><button data-g="2">ฆ่าศัตรูสะสม</button></div><canvas id="endGraph" width="900" height="260"></canvas>`;
  const cv = box.querySelector('#endGraph'), draw = gi => {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, L = 52, R = 14, Tp = 14, B = 30; c.clearRect(0, 0, W, H);
    const rows = S.S; if (rows.length < 2) { c.fillStyle = '#9aa3b5'; c.font = '16px Sarabun,sans-serif'; c.fillText('เกมสั้นเกินไปสำหรับกราฟ', W / 2 - 90, H / 2); return; }
    const tMax = Math.max(1, rows[rows.length - 1].t); let vMax = 1; for (const r of rows) for (const p of ps) vMax = Math.max(vMax, (r.p[p.id] || [0, 0, 0])[gi]);
    const nice = Math.pow(10, Math.floor(Math.log10(vMax))); vMax = Math.ceil(vMax / nice) * nice;
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.fillStyle = '#9aa3b5'; c.font = '12px Sarabun,sans-serif'; c.lineWidth = 1;
    for (let k = 0; k <= 4; k++) { const y = Tp + (H - Tp - B) * (1 - k / 4); c.beginPath(); c.moveTo(L, y); c.lineTo(W - R, y); c.stroke(); c.fillText(fmt(Math.round(vMax * k / 4)), 6, y + 4); }
    for (let k = 0; k <= 5; k++) { const t = tMax * k / 5, x = L + (W - L - R) * k / 5; c.fillText(Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0'), x - 12, H - 8); }
    for (const p of ps) { c.strokeStyle = p.hex; c.lineWidth = p.id === 0 ? 3.5 : 2.2; c.beginPath(); rows.forEach((r, i) => { const v = (r.p[p.id] || [0, 0, 0])[gi], x = L + (W - L - R) * r.t / tMax, y = Tp + (H - Tp - B) * (1 - v / vMax); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
  };
  box.querySelectorAll('.gtabs button').forEach(b => b.onclick = () => { box.querySelectorAll('.gtabs button').forEach(x => x.classList.toggle('on', x === b)); draw(+b.dataset.g); });
  draw(0);
}

/* ---------- selection state ---------- */
let sel = [], focus = null, menu = 'main', mode = null, dragSelect = false, hudDirty = true;
const groups = {};
function setSel(list, keepMenu) {
  for (const e of sel) e.sel = false;
  sel = list.filter((e, i, a) => a.indexOf(e) === i);
  // units take priority over buildings in a mixed pick
  if (sel.some(e => e.type === 'unit') && sel.some(e => e.type === 'building')) sel = sel.filter(e => e.type === 'unit');
  for (const e of sel) e.sel = true;
  focus = null; if (!keepMenu) menu = 'main'; setMode(null); hudDirty = true;
}
function setMode(m) {
  if (mode && mode.ghost) scene.remove(mode.ghost);
  if (window.__wallPrev && (!m || m.act !== 'wall')) { window.__wallPrev.count = 0; const tip = document.getElementById('wallTip'); if (tip) tip.hidden = true; }
  mode = m; cvs.classList.toggle('target', !!m); hudDirty = true;
}
const alive = e => game.alive(e);

/* ---------- picking ---------- */
function pickUnit(cx, cy) {
  let best = null, bd = 1e9;
  for (const u of game.units) {
    if (u.hidden || u.dead || !u.mesh.visible) continue;
    const s = toScreen(u.x, u.mesh.position.y + (u.def.flying ? 0 : 1.8), u.z); if (!s.ok) continue;
    const r = Math.max(16, 900 / cam.dist), d = Math.hypot(s.x - cx, s.y - cy);
    if (d < r && d < bd) { bd = d; best = u; }
  }
  return best;
}
function pickAt(cx, cy) {
  const u = pickUnit(cx, cy); if (u) return u;
  const g = terrainAt(cx, cy); if (!g) return null;
  for (const b of game.buildings) if ((b.owner === 0 || b.seen) && Math.abs(g.x - b.x) <= b.size / 2 + .5 && Math.abs(g.z - b.z) <= b.size / 2 + .5) return b;
  for (const m of game.mines) if (Math.abs(g.x - m.x) <= m.size / 2 + 1 && Math.abs(g.z - m.z) <= m.size / 2 + 1) return m;
  const t = grid.treeAt(g.x, g.z, 3.2); if (t && fow.isExplored(t.x, t.z)) return t;
  return null;
}

/* ---------- orders ---------- */
function orderAt(cx, cy, target) {
  const g = terrainAt(cx, cy); if (!g) return;
  const r = game.smartOrder(sel, g.x, g.z, target);
  if (r === 'attack' && target && target.type) game.mark(target);
  if (r) ping(target && target.x != null && (target.type !== 'unit' || r === 'attack') ? target : g, r === 'attack' ? '#ff5a4a' : r === 'move' ? '#9be27a' : r === 'rally' ? '#f2c14e' : '#e9c98a');
  hudDirty = true;
}
const markRing = new THREE.Mesh(new THREE.RingGeometry(2, 2.8, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#9be27a', transparent: true, depthTest: false }));
markRing.renderOrder = 7; markRing.visible = false; scene.add(markRing); let markT = 0;
/* order marker: three broad, bent 3D arrows (shaft then a hook down to a wide head) dip down together onto the clicked spot, ripple, fade (Warcraft-style) */
/* Dec 2026: several marker styles to choose from (?marker= or localStorage 'asniwars-marker'):
   bent = three hooked arrows (the original), straight = three straight arrows stabbing down, drop = one big arrow that drops and bounces,
   chevron = a stack of V-chevrons falling onto the spot, cross = four flat arrows sliding in along the ground, ripple = rings only */
const MARKER = (() => { try { return new URLSearchParams(location.search).get('marker') || localStorage.getItem('asniwars-marker') || 'bent'; } catch (e) { return 'bent'; } })();
function arrowGeo(c, opt = {}) {
  const N = opt.n || 26, HEAD = opt.head || .64, th = opt.th || .42, Z = new THREE.Vector3(0, 0, 1), rings = [];
  const width = (u, head) => head ? (opt.hw || 2.9) * (1 - (u - HEAD) / (1 - HEAD)) + .02 : (opt.sw || 1.25);
  for (let i = 0; i <= N; i++) { const u = i / N; if (u >= HEAD && (i === 0 || (i - 1) / N < HEAD)) { rings.push([HEAD, false]); rings.push([HEAD, true]); } rings.push([u, u >= HEAD]); }
  const pos = [], quad = (a, b, c2, d) => pos.push(...a, ...b, ...c2, ...a, ...c2, ...d);
  const sec = rings.map(([u, head]) => { const p = c.getPoint(u), t = c.getTangent(u), n = new THREE.Vector3().crossVectors(t, Z).normalize(), w = width(u, head) / 2;
    const P = (sz, sn) => p.clone().addScaledVector(Z, sz * w).addScaledVector(n, sn * th / 2).toArray(); return [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)]; });
  for (let i = 0; i < sec.length - 1; i++) { const A = sec[i], B = sec[i + 1]; for (let k = 0; k < 4; k++) quad(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]); }
  quad(sec[0][3], sec[0][2], sec[0][1], sec[0][0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const V3_ = (x, y, z) => new THREE.Vector3(x, y, z);
const chevronGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(2.2, 1.9); sh.lineTo(2.2, 3.0); sh.lineTo(0, 1.1); sh.lineTo(-2.2, 3.0); sh.lineTo(-2.2, 1.9); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: .45, bevelEnabled: false }); g.translate(0, 0, -.225); return g; })();
const MK = {
  bent: { geo: arrowGeo(new THREE.CubicBezierCurve3(V3_(-5.2, 3.6, 0), V3_(-2.2, 5.2, 0), V3_(-.35, 3.0, 0), V3_(0, 0, 0))), dirs: [Math.PI * .95, Math.PI * .05, -Math.PI / 2], rise: 7, back: 2.5 },
  straight: { geo: arrowGeo(new THREE.LineCurve3(V3_(-3.6, 4.4, 0), V3_(0, 0, 0)), { n: 8, head: .55 }), dirs: [Math.PI * .95, Math.PI * .05, -Math.PI / 2], rise: 6, back: 3 },
  drop: { geo: arrowGeo(new THREE.LineCurve3(V3_(0, 6.5, 0), V3_(0, 0, 0)), { n: 8, head: .5, hw: 3.6, sw: 1.5, th: .55 }), dirs: [0], rise: 11, back: 0, bounce: true, spin: true },
  chevron: { geo: chevronGeo, dirs: [0, 0, 0], stack: 1.7, rise: 9, back: 0, face: true },
  cross: { geo: arrowGeo(new THREE.LineCurve3(V3_(-4.2, 0, 0), V3_(0, 0, 0)), { n: 8, head: .5, th: .3 }), dirs: [Math.PI / 4, Math.PI * 3 / 4, -Math.PI * 3 / 4, -Math.PI / 4], rise: .2, back: 6, flat: true },
  ripple: { geo: null, dirs: [], rings: 3 }
};
/* the player picked two: straight arrows for moves and other orders, flat arrows closing in for attacks */
let MS = MK.straight;
const msFor = col => col === '#ff5a4a' ? MK.cross : MK.straight;
window.__setMarker = k => { MS = MK[k] || MK.bent; for (const A of arrows) { A.legs.forEach(g => scene.remove(g)); A.rings.forEach(r => scene.remove(r)); } arrows.length = 0; try { localStorage.setItem('asniwars-marker', k); } catch (e) { } };
const arrowRingGeo = new THREE.RingGeometry(1.6, 2.3, 36).rotateX(-Math.PI / 2);
const arrows = []; window.__arrows = arrows;   // test hook
function ping(p, col) {
  MS = msFor(col);
  let A = arrows.find(a => a.t >= 1.3 && a.ms === MS);
  if (!A) { const mine = arrows.filter(a => a.ms === MS); if (mine.length >= 6) A = mine.reduce((m, a) => a.t > m.t ? a : m, mine[0]); else {
    const mat = new THREE.MeshStandardMaterial({ color: '#4fdc3c', emissive: '#1f7a14', emissiveIntensity: .85, roughness: .5, metalness: .05, transparent: true, flatShading: true, side: THREE.DoubleSide });
    const edgeMat = new THREE.MeshBasicMaterial({ color: '#0f3a08', side: THREE.BackSide, transparent: true });
    const legs = []; for (let i = 0; i < MS.dirs.length; i++) { const g = new THREE.Group(), m = new THREE.Mesh(MS.geo, mat), e = new THREE.Mesh(MS.geo, edgeMat); e.scale.setScalar(1.06); g.add(e, m); scene.add(g); legs.push(g); }
    const rings = []; for (let i = 0; i < (MS.rings || 1); i++) { const ring = new THREE.Mesh(arrowRingGeo, new THREE.MeshBasicMaterial({ color: '#8dff6a', transparent: true, depthTest: false, depthWrite: false })); ring.renderOrder = 7; scene.add(ring); rings.push(ring); }
    A = { legs, mat, edgeMat, ring: rings[0], rings, t: 9, ms: MS }; arrows.push(A); } }
  { const C = !col || col === '#9be27a' ? '#4fdc3c' : col; A.mat.color.set(C); A.mat.emissive.set(C).multiplyScalar(.45); A.edgeMat.color.set(C).multiplyScalar(.22); for (const r of A.rings) r.material.color.set(!col || col === '#9be27a' ? '#8dff6a' : col); }   /* the marker takes the order's colour: red for attack */
  A.x = p.x; A.z = p.z; A.y = Math.max(heightAt(p.x, p.z), 0); A.s = clamp(cam.dist / 150, .5, 2.2); A.t = 0;
  A.legs.forEach((g, i) => { const ang = MS.dirs[i], dx = Math.cos(ang), dz = Math.sin(ang); g.userData.d = MS.back ? [dx, dz] : [0, 0]; g.rotation.set(0, MS.back ? Math.atan2(dz, -dx) : 0, 0); g.scale.setScalar(A.s); g.visible = true; });
}
function updateArrows(dt) {
  for (const A of arrows) { const MS = A.ms, END = MS.rings > 1 ? 1.2 : 1.1;
    if (A.t >= END) continue; A.t += dt; const t = A.t, done = t >= END;
    A.mat.opacity = A.edgeMat.opacity = done ? 0 : t < .75 ? 1 : 1 - (t - .75) / .35;
    A.legs.forEach((g, i) => { g.visible = !done; const [dx, dz] = g.userData.d, tl = Math.max(0, t - (MS.stack ? i * .07 : 0));
      let k = Math.min(1, tl / .5), e = 1 - (1 - k) ** 3;
      if (MS.bounce) { const b = k; e = b < .55 ? (b / .55) ** 2 : 1 - Math.abs(Math.sin((b - .55) / .45 * Math.PI)) * .22 * (1 - b); }
      const rise = (1 - e) * MS.rise * A.s, back = (1 - e) * MS.back * A.s, sink = t > .6 ? (t - .6) / .5 * .9 * A.s : 0;
      g.position.set(A.x + dx * (back + (MS.flat ? .6 : .25) * A.s), A.y + rise - (MS.flat ? 0 : sink) + .15 + (MS.stack ? i * MS.stack * A.s * (1 - Math.min(1, Math.max(0, t - .55) / .3)) : 0), A.z + dz * (back + (MS.flat ? .6 : .25) * A.s));
      if (MS.face) g.rotation.y = Math.atan2(camera.position.x - A.x, camera.position.z - A.z);
      if (MS.spin) g.rotation.y = Math.atan2(camera.position.x - A.x, camera.position.z - A.z) + Math.PI / 2; });
    A.rings.forEach((r, i) => { const rt = t - (MS.rings > 1 ? .05 + i * .22 : .45); r.visible = !done && rt > 0;
      if (rt > 0 && !done) { const q = Math.min(1, rt / .6); r.position.set(A.x, A.y + .3, A.z); r.scale.setScalar(A.s * (MS.rings > 1 ? (.3 + q * 2.4) : (.6 + q * 1.6))); r.material.opacity = (1 - q) * .9; } });
  }
}

function doAct(act) {
  if (!act || act === 'none') return;
  const [k, v] = act.split(':');
  if (k === 'menu') { menu = v; setMode(null); }
  else if (k === 'stop') game.stop(sel);
  else if (k === 'return') sel.forEach(u => u.type === 'unit' && u.carry && game.returnCargo(u));
  else if (k === 'target') setMode({ act: v });
  else if (k === 'place') startPlace(v);
  else if (k === 'wall') startWall();
  else if (k === 'gate') { sel.filter(b => b.type === 'building' && b.def.wall && b.owner === 0).slice(0, 1).forEach(b => game.setGate(b)); }
  else if (k === 'demolish') { game.demolish(sel.filter(b => b.type === 'building' && b.def.wall && b.owner === 0)); setSel(sel.filter(alive)); }
  else if (k === 'train') sel.filter(b => b.type === 'building' && b.def.trains && b.def.trains.includes(v)).sort((a, b) => a.queue.length - b.queue.length).slice(0, 1).forEach(b => game.train(b, v));
  else if (k === 'hold') game.hold(sel);
  else if (k === 'arms') sel.filter(b => b.def.drop && b.def.trains && b.owner === 0).forEach(b => game.callToArms(b));
  else if (k === 'upgrade') sel.filter(b => b.type === 'building' && b.owner === 0).forEach(b => game.upgrade(b, +v));
  else if (k === 'cast') { const h = sel.find(u => u.def && u.def.hero && u.owner === 0); if (h) { const A = ABILITIES[v]; if (A.target === 'self') game.cast(h, v); else { setMode({ act: 'cast', id: v, hero: h }); toast(A.target === 'point' ? 'คลิกตำแหน่งที่จะร่าย' : A.target === 'ally' ? 'คลิกพวกเดียวกันที่จะร่ายใส่' : 'คลิกศัตรูที่จะร่ายใส่'); } } }
  else if (k === 'learn') { const h = sel.find(u => u.def && u.def.hero); if (h && game.learn(h, v) && !h.points) menu = 'main'; }
  else if (k === 'buy') { const b = sel.find(b => b.type === 'building' && b.def.shop && b.owner === 0); if (b) game.buy(b, v); }
  else if (k === 'revive') { const b = sel.find(b => b.type === 'building' && b.def.trains && UNITS[b.def.trains[0]].hero && b.owner === 0), h = game.P.fallen.find(h => h.id === +v); if (b && h) game.revive(b, h); }
  else if (k === 'research') sel.filter(b => b.type === 'building' && b.owner === 0).slice(0, 1).forEach(b => game.research(b, +v));
  else if (k === 'cancel') { sel.slice().forEach(b => b.type === 'building' && game.cancel(b)); setSel(sel.filter(alive)); }
  hudDirty = true;
}
function startPlace(kind) {
  const def = BUILDINGS[kind]; if (def.tier > game.tier(0)) { toast(`ต้องยกระดับศาลากลางเป็น Tier ${def.tier} ก่อน`); return; }
  if (!game.canAfford(def)) return;
  const mdl = Array.isArray(def.model) ? def.model[0] : def.model;
  const gh = (def.orc || def.demon || def.elf) ? (() => { const mat = new THREE.MeshBasicMaterial({ color: '#7be26a', transparent: true, opacity: .45, depthWrite: false }); const g = new THREE.Group(); g.add((def.demon ? makeDemonBuilding : def.elf ? makeElfBuilding : makeOrcBuilding)(THREE, kind, def.size, '#7be26a', m => m, mat)); g.userData.mat = mat; return g; })() : makeGhost(THREE, `${T}/building_${mdl}_${T}`, def.size);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(def.size, def.size).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7be26a', transparent: true, opacity: .3, depthWrite: false }));
  pad.position.y = .3; gh.add(pad); gh.userData.pad = pad;
  scene.add(gh); gh.visible = !touchUI;
  setMode({ act: 'place', kind, ghost: gh, ok: false, x: 0, z: 0, placed: false });
  if (touchUI) toast('แตะตำแหน่งที่จะวาง แล้วแตะซ้ำเพื่อยืนยัน');
}
function snap(v, size) { const half = size / 2; return Math.round((v - half + HALF) / 2) * 2 - HALF + half; }
function updateGhost(cx, cy) {
  if (!mode || mode.act !== 'place') return;
  const g = terrainAt(cx, cy); if (!g) return;
  const def = BUILDINGS[mode.kind], x = snap(g.x, def.size), z = snap(g.z, def.size), h = def.size / 2;
  const explored = [[-h, -h], [h, -h], [h, h], [-h, h], [0, 0]].every(([a, b]) => fow.isExplored(x + a, z + b));
  mode.x = x; mode.z = z; mode.ok = explored && !!game.spotFree(mode.kind, x, z, 0);
  mode.ghost.position.set(x, heightAt(x, z), z); mode.ghost.visible = true;
  const col = mode.ok ? '#7be26a' : '#e0533f'; mode.ghost.userData.mat.color.set(col); mode.ghost.userData.pad.material.color.set(col);
}
function confirmPlace() {
  if (!mode || mode.act !== 'place') return;
  if (!mode.ok) { toast(fow.isExplored(mode.x, mode.z) ? 'วางตรงนี้ไม่ได้ (ติดต้นไม้ อาคาร หรือน้ำ)' : 'ต้องสำรวจพื้นที่ก่อนถึงจะสร้างได้'); return; }
  const b = game.place(mode.kind, mode.x, mode.z, sel);
  if (b) { setMode(null); menu = 'main'; ping(b, '#9be27a'); }
}

/* ---------- free-hand walls: hold and drag on the ground, release to build ---------- */
const wallPrev = (() => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 3, 1.6).translate(0, 1.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false }), 300); m.count = 0; m.frustumCulled = false; m.renderOrder = 8; scene.add(m); window.__wallPrev = m; return m; })();
const WM = new THREE.Matrix4(), WQ = new THREE.Quaternion(), WP = new THREE.Vector3(), WS = new THREE.Vector3(), WY = new THREE.Vector3(0, 1, 0), WC = new THREE.Color();
function startWall() {
  const def = BUILDINGS.wall; if (def.tier > game.tier(0)) { toast('ต้องมีศาลากลางก่อน'); return; }
  if (!game.canAfford(def)) return;
  setMode({ act: 'wall', pts: [] }); wallPrev.count = 0;
  toast(touchUI ? 'ลากนิ้วบนพื้นเพื่อวาดแนวกำแพง ปล่อยเพื่อสร้าง' : 'กดค้างแล้วลากบนพื้นเพื่อวาดแนวกำแพง ปล่อยเมาส์เพื่อสร้าง · คลิกขวายกเลิก');
}
function wallDrawPreview() {
  if (!mode || mode.act !== 'wall') { wallPrev.count = 0; return; }
  const plan = game.planWall(mode.pts, 0), def = BUILDINGS.wall, P = game.P; let n = 0, okN = 0;
  for (const s of plan) { if (n >= 300) break; const len = Math.hypot(s.x2 - s.x1, s.z2 - s.z1), ang = Math.atan2(-(s.z2 - s.z1), s.x2 - s.x1);
    if (s.ok) okN++; const afford = okN * def.gold <= P.gold && okN * def.wood <= P.wood;
    WP.set((s.x1 + s.x2) / 2, Math.max(0, heightAt((s.x1 + s.x2) / 2, (s.z1 + s.z2) / 2)), (s.z1 + s.z2) / 2); WQ.setFromAxisAngle(WY, ang); WS.set(len, 1, 1); WM.compose(WP, WQ, WS);
    wallPrev.setMatrixAt(n, WM); wallPrev.setColorAt(n, WC.set(s.ok ? (afford ? '#7be26a' : '#e2c25a') : '#e0533f')); n++; }
  wallPrev.count = n; wallPrev.instanceMatrix.needsUpdate = true; if (wallPrev.instanceColor) wallPrev.instanceColor.needsUpdate = true;
  mode.info = { n: okN, gold: okN * def.gold, wood: okN * def.wood };
  const tip = $('#wallTip'); if (tip) { tip.hidden = !mode.pts.length; tip.textContent = `กำแพง ${okN} ท่อน · ทอง ${okN * def.gold} · ไม้ ${okN * def.wood}`; tip.style.left = mouse.x + 16 + 'px'; tip.style.top = mouse.y + 12 + 'px'; }
}
function wallPoint(x, y) { const g = terrainAt(x, y); if (!g || !mode || mode.act !== 'wall') return; const L = mode.pts[mode.pts.length - 1]; if (!L || Math.hypot(g.x - L[0], g.z - L[1]) > 1) { mode.pts.push([g.x, g.z]); wallDrawPreview(); } }
function wallFinish() {
  if (!mode || mode.act !== 'wall') return;
  const pts = mode.pts; mode.pts = []; const tip = $('#wallTip'); if (tip) tip.hidden = true;
  if (pts.length < 2) { wallPrev.count = 0; return; }
  const placed = game.placeWall(sel, pts);
  wallPrev.count = 0;
  if (placed && placed.length) { setMode(null); ping(placed[Math.floor(placed.length / 2)], '#9be27a'); if (!sel.some(u => u.def && u.def.worker)) toast('เลือกคนงานแล้วคลิกขวาที่กำแพงเพื่อสร้าง'); }
}

/* ---------- pointer input ---------- */
const P = new Map(); let drag = null, lastClick = { t: 0, id: null };
const box = $('#box'), mouse = { x: innerWidth / 2, y: innerHeight / 2, in: false };
cvs.addEventListener('contextmenu', e => e.preventDefault());
cvs.addEventListener('pointerdown', e => {
  if ((pingMode && e.button === 0) || (e.altKey && e.button === 0)) { const g = terrainAt(e.clientX, e.clientY); if (g) doPing(g.x, g.z, true); setPingMode(false); return; }
  cvs.setPointerCapture(e.pointerId);
  P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
  if (e.pointerType === 'mouse') {
    if (e.button === 2) {
      if (mode) { setMode(null); return; }
      if (sel.length) orderAt(e.clientX, e.clientY, pickAt(e.clientX, e.clientY));
    } else if (e.button === 1) { e.preventDefault(); drag = { mode: 'pan', g: groundAt(e.clientX, e.clientY) }; }
    else if (e.button === 0) { if (mode && mode.act === 'wall') { drag = { mode: 'wall' }; mode.pts = []; wallPoint(e.clientX, e.clientY); } else drag = { mode: mode ? 'modeclick' : 'click', shift: e.shiftKey }; }
  } else {
    if (P.size === 1) { if (mode && mode.act === 'wall') { drag = { mode: 'wall' }; mode.pts = []; wallPoint(e.clientX, e.clientY); } else drag = { mode: 'tap' }; }
    else if (P.size === 2) { const [a, b] = [...P.values()]; drag = { mode: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), g: groundAt((a.x + b.x) / 2, (a.y + b.y) / 2), dist: cam.want }; box.style.display = 'none'; }
  }
});
cvs.addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true;
  if (e.pointerType === 'mouse') updateGhost(e.clientX, e.clientY);
  const p = P.get(e.pointerId); if (!p || !drag) return;
  p.x = e.clientX; p.y = e.clientY;
  const moved = Math.hypot(p.x - p.x0, p.y - p.y0);
  if (drag.mode === 'wall') { wallPoint(p.x, p.y); return; }
  if (drag.mode === 'click' && moved > 6) drag.mode = 'box';
  if (drag.mode === 'tap' && moved > 10) drag = dragSelect && !mode ? { mode: 'box' } : { mode: 'pan', g: groundAt(p.x0, p.y0) };
  if (drag.mode === 'box') { const x = Math.min(p.x0, p.x), y = Math.min(p.y0, p.y); Object.assign(box.style, { display: 'block', left: x + 'px', top: y + 'px', width: Math.abs(p.x - p.x0) + 'px', height: Math.abs(p.y - p.y0) + 'px' }); }
  if (drag.mode === 'pan' && drag.g) { const g = groundAt(p.x, p.y); if (g) { cam.x += drag.g.x - g.x; cam.z += drag.g.z - g.z; placeCamera(); } }
  if (drag.mode === 'pinch' && P.size === 2) {
    const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    cam.want = cam.dist = clamp(drag.dist * drag.d / Math.max(20, d), cam.min, cam.max); placeCamera();
    const g = groundAt((a.x + b.x) / 2, (a.y + b.y) / 2); if (g && drag.g) { cam.x += drag.g.x - g.x; cam.z += drag.g.z - g.z; placeCamera(); }
  }
});
function endPointer(e) {
  const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId);
  if (!drag) return;
  if (drag.mode === 'box') {
    box.style.display = 'none';
    const x0 = Math.min(p.x0, p.x), x1 = Math.max(p.x0, p.x), y0 = Math.min(p.y0, p.y), y1 = Math.max(p.y0, p.y);
    const inBox = game.units.filter(u => u.owner === 0 && !u.hidden && (s => s.ok && s.x >= x0 && s.x <= x1 && s.y >= y0 && s.y <= y1)(toScreen(u.x, u.mesh.position.y + 1.5, u.z)));
    if (inBox.length) setSel(drag.shift ? sel.concat(inBox) : inBox);
    else if (!drag.shift) {
      const bs = game.buildings.filter(b => b.owner === 0 && (s => s.ok && s.x >= x0 && s.x <= x1 && s.y >= y0 && s.y <= y1)(toScreen(b.x, 4, b.z)));
      setSel(bs);
    }
  } else if (drag.mode === 'wall') wallFinish();
  else if (drag.mode === 'click') clickSelect(p.x, p.y, drag.shift);
  else if (drag.mode === 'modeclick') modeClick(p.x, p.y);
  else if (drag.mode === 'tap' && performance.now() - p.t < 500) tap(p.x, p.y);
  if (P.size === 0) drag = null;
  else if (drag.mode === 'pinch') { const [a] = [...P.values()]; drag = { mode: 'pan', g: groundAt(a.x, a.y) }; }
}
cvs.addEventListener('pointerup', endPointer);
cvs.addEventListener('pointercancel', e => { P.delete(e.pointerId); box.style.display = 'none'; if (!P.size) drag = null; });
cvs.addEventListener('wheel', e => { e.preventDefault(); cam.want = clamp(cam.want * Math.exp(e.deltaY * .0012), cam.min, cam.max); }, { passive: false });

function clickSelect(x, y, shift) {
  const hit = pickAt(x, y);
  const now = performance.now();
  if (hit && hit.type === 'unit' && hit.owner === 0 && lastClick.id === hit && now - lastClick.t < 350) {   // double click: all of that kind on screen
    setSel(game.units.filter(u => u.owner === 0 && !u.dead && u.kind === hit.kind && !u.hidden && toScreen(u.x, 2, u.z).ok)); lastClick = { t: 0, id: null }; return;
  }
  lastClick = { t: now, id: hit };
  if (hit && (hit.type === 'unit' || hit.type === 'building')) {
    if (shift && hit.owner === 0 && sel.every(e => e.owner === 0)) { if (sel.includes(hit)) setSel(sel.filter(e => e !== hit)); else setSel(sel.concat([hit])); }
    else setSel([hit]);
  } else if (hit) { setSel([]); focus = hit; hudDirty = true; }
  else if (!shift) setSel([]);
}
function modeClick(x, y) {
  if (mode.act === 'place') { updateGhost(x, y); confirmPlace(); return; }
  const hit = pickAt(x, y), g = terrainAt(x, y); if (!g) return;
  if (mode.act === 'gather') { if (hit && (hit.type === 'mine' || hit.type === 'tree')) orderAt(x, y, hit); else toast('เลือกเหมืองทองหรือต้นไม้'); }
  else if (mode.act === 'move') { game.moveTo(sel, g.x, g.z); ping(g, '#9be27a'); }
  else if (mode.act === 'attack') { if (hit && (hit.type === 'unit' || hit.type === 'building') && game.enemy(0, hit.owner)) { game.attack(sel, hit); game.mark(hit); ping(hit, '#ff5a4a'); } else { game.attackMove(sel, g.x, g.z); ping(g, '#ff5a4a'); } }
  else if (mode.act === 'patrol') { game.patrol(sel, g.x, g.z); ping(g, '#f2c14e'); }
  else if (mode.act === 'repair') { if (hit && hit.type === 'building' && hit.owner === 0 && hit.done && hit.hp < hit.maxHp) { sel.forEach(u => u.type === 'unit' && game.repair(u, hit)); ping(hit, '#e9c98a'); } else toast('เลือกอาคารของคุณที่เสียหาย'); }
  else if (mode.act === 'rally') orderAt(x, y, hit);
  else if (mode.act === 'cast') { const A = ABILITIES[mode.id]; if (A.target === 'point') { if (game.cast(mode.hero, mode.id, { x: g.x, z: g.z })) ping(g, '#8fd8ff'); } else if (hit && hit.type === 'unit') { if (game.cast(mode.hero, mode.id, hit)) ping(hit, '#8fd8ff'); } else { toast('คลิกที่ตัวละคร'); return; } }
  setMode(null);
}
function tap(x, y) {
  if (mode) {
    if (mode.act === 'place') {
      const g = terrainAt(x, y);
      if (mode.ghost.visible && g && Math.abs(g.x - mode.x) <= BUILDINGS[mode.kind].size / 2 && Math.abs(g.z - mode.z) <= BUILDINGS[mode.kind].size / 2) confirmPlace();
      else updateGhost(x, y);
      return;
    }
    modeClick(x, y); return;
  }
  const hit = pickAt(x, y);
  if (hit && (hit.type === 'unit' || hit.type === 'building') && hit.owner !== 0 && sel.some(e => e.type === 'unit' && e.owner === 0)) { orderAt(x, y, hit); return; }
  const mine = hit && (hit.type === 'unit' || hit.type === 'building') && hit.owner === 0;
  if (mine) { const now = performance.now(); if (hit.type === 'unit' && lastClick.id === hit && now - lastClick.t < 350) { setSel(game.units.filter(u => u.kind === hit.kind && !u.hidden && toScreen(u.x, 2, u.z).ok)); lastClick = { t: 0, id: null }; return; } lastClick = { t: now, id: hit }; setSel([hit]); return; }
  if (sel.some(e => e.type === 'unit') || sel.some(e => e.type === 'building' && e.def.trains)) { orderAt(x, y, hit); return; }
  if (hit) { setSel([]); focus = hit; hudDirty = true; } else setSel([]);
}

/* edge scrolling, keys */
document.addEventListener('mouseleave', () => { mouse.in = false; });
document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true; });
window.addEventListener('blur', () => { mouse.in = false; keys.clear(); });
const keys = new Set();
function centerOn(list) { if (!list.length) return; cam.x = list.reduce((s, e) => s + e.x, 0) / list.length; cam.z = list.reduce((s, e) => s + e.z, 0) / list.length + 8; placeCamera(); }
const ACT = {
  army() { const l = armyUnits(false); if (!l.length) { toast('ยังไม่มีทหาร'); return; } setSel(l); },
  idleArmy() { const l = armyUnits(true); if (!l.length) { toast('ไม่มีทหารว่าง'); return; } setSel(l); centerOn(l); },
  home() { cam.x = game.hall.x; cam.z = game.hall.z + 14; cam.want = 120; placeCamera(); },
  fog() { fow.setOn(!fow.on); syncToggles(); toast(fow.on ? 'เปิดหมอกบังวิสัยทัศน์' : 'ปิดหมอก: เห็นทั้งแผนที่'); },
  labels() { $('#labels').classList.toggle('off'); syncToggles(); },
  time() { const day = clock.h >= 6 && clock.h < 18.5; const tgt = day ? 18.6 : 5.9; clock.skip = (tgt - clock.h + 24) % 24; toast(day ? 'ข้ามไปช่วงค่ำ' : 'ข้ามไปเช้าวันใหม่'); },
  overview() { cam.x = 0; cam.z = 70; cam.want = cam.want > 400 ? 120 : 540; },
  help() { $('#help').showModal(); },
  idle() { const list = game.idleWorkers(); if (!list.length) { toast('ไม่มีคนงานว่าง'); return; } ACT.idleI = ((ACT.idleI || 0) + 1) % list.length; setSel([list[ACT.idleI]]); centerOn(sel); },
  drag() { dragSelect = !dragSelect; syncToggles(); toast(dragSelect ? 'ลากนิ้วเพื่อตีกรอบเลือก' : 'ลากนิ้วเพื่อเลื่อนกล้อง'); }
};
function syncToggles() {
  $('#tbFog').setAttribute('aria-pressed', fow.on); $('#tbLabels').setAttribute('aria-pressed', !$('#labels').classList.contains('off')); $('#tbDrag').setAttribute('aria-pressed', dragSelect);
}
$('#tbPing').onclick = () => setPingMode(!pingMode); $('#tbLabels').onclick = ACT.labels; $('#tbFog').onclick = ACT.fog; $('#tbHelp').onclick = ACT.help; $('#tbHome').onclick = ACT.home; $('#tbDrag').onclick = ACT.drag; $('#idle').onclick = ACT.idle;

let cmdSlots = [];
$('#cmds').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const s = cmdSlots[+b.dataset.i]; if (s && !s.disabled) { audio.play('ui'); doAct(s.act); } else audio.play('error'); });
$('#tbSnd').onclick = () => { const on = audio.toggle(); $('#tbSnd').setAttribute('aria-pressed', on); toast(on ? 'เปิดเสียง' : 'ปิดเสียง'); };
$('#tbSnd').setAttribute('aria-pressed', audio.on);
$('#info').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'); if (q && sel[0] && sel[0].owner === 0) { game.cancelQueue(sel[0], +q.dataset.q); hudDirty = true; return; }
  const m = e.target.closest('[data-pick]'); if (m) setSel([sel[+m.dataset.pick]]);
  const it = e.target.closest('[data-item]'); if (it && sel[0] && sel[0].def.hero && sel[0].owner === 0) { game.useItem(sel[0], +it.dataset.item); hudDirty = true; }
});
window.addEventListener('keydown', e => {
  if ($('#help').open) return;
  if (e.key.startsWith('Arrow')) { keys.add(e.key); e.preventDefault(); return; }
  if (e.key === 'Escape') { if (mode) setMode(null); else if (menu !== 'main') { menu = 'main'; hudDirty = true; } else { const s = cmdSlots.find(s => s && s.key === 'Escape'); if (s) doAct(s.act); } return; }
  if (/^[1-9]$/.test(e.key)) {
    if (e.ctrlKey || e.metaKey) { groups[e.key] = sel.slice(); toast('ตั้งกลุ่ม ' + e.key); e.preventDefault(); }
    else if (groups[e.key]) { const g = groups[e.key].filter(alive); const now = performance.now(); if (ACT.lastG === e.key && now - ACT.lastGT < 400) centerOn(g); ACT.lastG = e.key; ACT.lastGT = now; setSel(g); }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const map = { F8: 'idle', F9: 'fog', F10: 'labels', F1: 'help', Backspace: 'home', F2: 'army', F3: 'idleArmy' };
  if (map[e.key]) { e.preventDefault(); ACT[map[e.key]](); return; }
  const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
  const s = cmdSlots.find(s => s && s.key === k && !s.disabled);
  if (s) { e.preventDefault(); doAct(s.act); return; }
  if (k === ' ') { e.preventDefault(); if (lastAlertPos && performance.now() - lastAlertPos.t < 12000) { centerOn([lastAlertPos]); lastAlertPos = null; } else centerOn(sel.length ? sel : [game.scout]); }
  else if (k === 'N') ACT.time(); else if (k === 'Z') ACT.overview();
  else if (k === '+' || k === '=') cam.want = clamp(cam.want / 1.35, cam.min, cam.max);
  else if (k === '-') cam.want = clamp(cam.want * 1.35, cam.min, cam.max);
});
window.addEventListener('keyup', e => keys.delete(e.key));

/* ---------- army bar (Dec 2026): hero cards with one-tap revive, and select-all / idle-soldier buttons ---------- */
function armyUnits(idleOnly) { return game.units.filter(u => u.owner === 0 && !u.dead && !u.def.worker && !u.def.hero && u.def.attack && (!idleOnly || u.state === 'idle')); }
function myAltar(kind) { return game.buildings.find(b => b.owner === 0 && b.done && b.def.trains && b.def.trains.includes(kind) && UNITS[b.def.trains[0]].hero); }
let armyT = 0, armyKey = '';
function updateArmy(dt) {
  armyT -= dt; if (armyT > 0) return; armyT = .25;
  const el = $('#army'); if (!el) return;
  const live = game.units.filter(u => u.owner === 0 && u.def.hero && !u.dead), fallen = game.P.fallen || [];
  const reviving = []; for (const b of game.buildings) if (b.owner === 0) b.queue.forEach((q, i) => { if (q.revive) reviving.push({ id: q.revive.id, kind: q.kind, left: i === 0 ? Math.ceil(q.total - q.t) : null }); });
  const cards = [...live.map(h => ({ h, st: 'live' })), ...reviving.map(r => ({ h: { id: r.id, kind: r.kind, def: UNITS[r.kind] }, st: 'rev', left: r.left })), ...fallen.filter(f => !reviving.some(r => r.id === f.id)).map(h => ({ h, st: 'dead' }))];
  const all = armyUnits(false), idle = armyUnits(true);
  /* rebuild only when the set of cards changes; bars, timers and counts are updated in place so a tap is never lost to a re-render */
  const skel = cards.map(c => c.st + c.h.id + (c.st === 'live' || c.st === 'rev' || icons.get('u:' + c.h.kind) ? '' : '?') + (icons.get('u:' + c.h.kind) ? 'i' : '')).join('|');
  if (skel !== armyKey) { armyKey = skel;
    const img = k => { const u = icons.get('u:' + k); return u ? `<img src="${u}" alt="">` : `<span class="ph">${(UNITS[k].name || '?')[0]}</span>`; };
    el.innerHTML = '<div class="hcards">' + cards.map(c => { const d = c.h.def || UNITS[c.h.kind];
      if (c.st === 'live') return `<button class="hcard" data-h="${c.h.id}" title="${d.name} — คลิกเลือก, ดับเบิลคลิกไปดู">${img(c.h.kind)}<b class="lv"></b><i class="hp"><s></s></i><i class="mp"><s></s></i></button>`;
      if (c.st === 'rev') return `<div class="hcard rev" data-r="${c.h.id}" title="${d.name} กำลังฟื้นคืนชีพ">${img(c.h.kind)}<em></em></div>`;
      return `<div class="hcard dead" title="${d.name} ตายแล้ว">${img(c.h.kind)}<b class="lv">${c.h.level}</b><span class="skull">💀</span><button class="rv" data-rv="${c.h.id}">ชุบ 💰${110 + c.h.level * 40}</button></div>`; }).join('') + '</div>'
      + '<button class="abtn" data-a="army" title="เลือกทหารทั้งหมด (F2)">⚔️ ทั้งกองทัพ <b></b></button><button class="abtn" data-a="idleArmy" title="เลือกทหารที่ยืนว่าง (F3)">💤 ทหารว่าง <b></b></button>'; }
  for (const c of cards) {
    if (c.st === 'live') { const n = el.querySelector(`[data-h="${c.h.id}"]`); if (!n) continue; n.classList.toggle('on', !!c.h.sel); n.querySelector('.lv').textContent = c.h.level; n.querySelector('.hp s').style.width = Math.round(c.h.hp / c.h.maxHp * 100) + '%'; n.querySelector('.mp s').style.width = Math.round((c.h.mana || 0) / (c.h.maxMana || 1) * 100) + '%'; }
    else if (c.st === 'rev') { const n = el.querySelector(`[data-r="${c.h.id}"] em`); if (n) n.textContent = c.left != null ? c.left + ' วิ' : 'รอคิว'; }
    else { const n = el.querySelector(`[data-rv="${c.h.id}"]`); if (n) n.classList.toggle('no', game.P.gold < 110 + c.h.level * 40); } }
  const [ba, bi] = el.querySelectorAll('.abtn'); if (ba) { ba.lastChild.textContent = all.length; bi.lastChild.textContent = idle.length; bi.classList.toggle('hot', idle.length > 0); }
}
function armyClick(e) {
  const t = e.target.closest('[data-h],[data-rv],[data-a]'); if (!t) return;
  if (t.dataset.a) { ACT[t.dataset.a](); return; }
  if (t.dataset.rv) { const h = (game.P.fallen || []).find(f => f.id === +t.dataset.rv); if (!h) return; const b = myAltar(h.kind); if (!b) { toast('ต้องมีแท่นฮีโร่ก่อนจึงจะชุบชีวิตได้'); return; } if (game.revive(b, h)) { toast(`เริ่มชุบชีวิต ${h.def.name} ที่แท่นฮีโร่`); armyKey = ''; } return; }
  const h = game.units.find(u => u.id === +t.dataset.h); if (!h) return;
  if (e.detail >= 2) centerOn([h]); else setSel([h]);
}
$('#army').addEventListener('click', armyClick);
/* ---------- hell mode raids (Dec 2026): every few minutes a flock of giant bats and fire whelps flies in from the map edge at your base ---------- */
window.__raids = dt => updateRaids(dt);
const HELL = !game.puppet && game.players.some(p => p.ai && p.difficulty === 'hell');
let raidT = 400, raidN = 0, raidWarned = false;
function updateRaids(dt) {
  if (!HELL || game.ended) return;
  raidT -= dt;
  const h = game.hall; if (!h) return;
  const ang = Math.atan2(h.z, h.x) + (raidN % 2 ? .7 : -.7), R = HALF - 16, sx = Math.cos(ang) * R, sz = Math.sin(ang) * R;
  if (raidT < 20 && !raidWarned) { raidWarned = true; toast('🐉 ฝูงมังกรกำลังบินมาบุกฐาน! อีก 20 วินาที (กด Space ไปดู)'); audio.play('alert'); lastAlertPos = { x: sx, z: sz, t: performance.now() }; pings.push({ x: sx, z: sz, t: performance.now(), mine: false }); }
  if (raidT > 0) return;
  raidN++; raidWarned = false; raidT = 300;
  const list = [], add = (k, n) => { for (let i = 0; i < n; i++) { const u = game.spawn(k, sx + (Math.random() - .5) * 14, sz + (Math.random() - .5) * 14, game.NEU); if (u) { u.raid = true; list.push(u); } } };
  add('bat', 3 + raidN * 2); add('whelp', 1 + raidN);
  for (const u of list) { u.maxHp = u.hp = Math.round(u.maxHp * (1 + raidN * .15)); }
  game.attackMove(list, h.x, h.z);
  const help = game.players.find(p => p.remote); if (help && online && online.role === 'host' && online.pid != null) online.api.send(online.pid, { t: 'al', x: Math.round(sx), z: Math.round(sz), b: 0 });
  toast(`🐉 ฝูงมังกรระลอก ${raidN} บุกแล้ว!`);
}
/* ---------- map pings (Dec 2026): ปักหมุด button or Alt+click on the map/minimap; the partner sees it too, with a chime ---------- */
const pings = [];
let pingMode = false;
function doPing(x, z, mine) {
  pings.push({ x, z, t: performance.now(), mine });
  try { glow.pillar(x, z, mine ? '#ffd84a' : '#5ad8ff', 46, 3); for (let k = 0; k < 3; k++) setTimeout(() => glow.flash(x, z, mine ? '#ffd84a' : '#5ad8ff', 12 + k * 6, .9, 1.6), k * 380); } catch (e) { }
  audio.play('ping');
  if (mine && online) { const m = { t: 'pg', x: Math.round(x), z: Math.round(z) }; online.role === 'host' ? online.pid != null && online.api.send(online.pid, m) : online.api.send(m); }
  if (!mine) { toast('เพื่อนปักหมุดบนแผนที่! (กด Space เพื่อไปดู)'); lastAlertPos = { x, z, t: performance.now() }; }
}
function setPingMode(v) { pingMode = v; const b = $('#tbPing'); if (b) b.setAttribute('aria-pressed', v); document.body.classList.toggle('pinging', v); if (v) toast('แตะจุดบนแผนที่หรือมินิแมพเพื่อปักหมุด'); }
/* music: the war drums follow how much fighting your side is in */
let battleK = 0, battleT = 0;
function updateBattle(dt) {
  battleT -= dt; if (battleT > 0) return; battleT = .5;
  let n = 0; for (const u of game.units) if (u.owner === 0 && !u.dead && (u.swingT != null || u.state === 'attack' && u.target && !u.target.dead)) n++;
  let want = Math.min(1, n / 5); if (lastAlertPos && performance.now() - lastAlertPos.t < 8000) want = Math.max(want, .8);
  battleK += (want - battleK) * (want > battleK ? .5 : .12); audio.setBattle(Math.round(battleK * 20) / 20);
}
/* ---------- minimap ---------- */
const mm = $('#mm'), mctx = mm.getContext('2d');
const mmBg = document.createElement('canvas'); mmBg.width = mmBg.height = 300;
const mbx = mmBg.getContext('2d');
function paintMinimapBg() {
  const gc = world.groundCanvas, s = gc.width / WORLD;
  mbx.drawImage(gc, (WHALF - HALF) * s, (WHALF - HALF) * s, SIZE * s, SIZE * s, 0, 0, 300, 300);
  const m = v => (v + HALF) / SIZE * 300;
  for (const l of world.landmarks) {
    const x = m(l.x), y = m(l.z); mbx.lineWidth = 1.5; mbx.strokeStyle = '#1a1408';
    if (l.type === 'camp') { mbx.fillStyle = '#e08a3f'; mbx.beginPath(); mbx.arc(x, y, 3.5, 0, 7); mbx.fill(); mbx.stroke(); }
    else if (l.type === 'tower') { mbx.fillStyle = '#e8e4d8'; mbx.fillRect(x - 3.5, y - 3.5, 7, 7); mbx.strokeRect(x - 3.5, y - 3.5, 7, 7); }
    else if (l.type === 'boss') { mbx.strokeStyle = '#d9a441'; mbx.lineWidth = 2.5; mbx.fillStyle = '#3b2a1a'; mbx.beginPath(); mbx.arc(x, y, 9, 0, 7); mbx.fill(); mbx.stroke(); }
    else if (l.type === 'base') { mbx.fillStyle = RACES[l.race].color; mbx.globalAlpha = .55; mbx.fillRect(x - 10, y - 10, 20, 20); mbx.globalAlpha = 1; }
  }
}
paintMinimapBg();
game.onTreeFell = t => { const x = (t.x + HALF) / SIZE * 300, y = (t.z + HALF) / SIZE * 300; mbx.fillStyle = '#5f8a3e'; mbx.beginPath(); mbx.arc(x, y, 1.6, 0, 7); mbx.fill(); };
function sizeMinimap() { const r = mm.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); mm.width = Math.round(r.width * d); mm.height = Math.round(r.height * d); }
sizeMinimap();
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]], CV = new THREE.Vector3();
function drawMinimap() {
  const W = mm.width, H = mm.height, m = v => (v + HALF) / SIZE, c = mctx;
  c.clearRect(0, 0, W, H); c.drawImage(mmBg, 0, 0, W, H);
  for (const mi of game.mines) { if (mi.gold <= 0) continue; const x = m(mi.x) * W, y = m(mi.z) * H, s = W / 60; c.fillStyle = '#f2c14e'; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-s / 2, -s / 2, s, s); c.restore(); }
  fow.drawMinimap(c, W, H);
  for (const b of game.buildings) { if (b.owner !== 0 && !b.seen) continue; c.fillStyle = game.players[b.owner].hex; const s = Math.max(3, b.size / SIZE * W * 1.4); c.fillRect(m(b.x) * W - s / 2, m(b.z) * H - s / 2, s, s); }
  for (const u of game.units) { if (u.hidden || u.dead || (u.owner !== 0 && !u.mesh.visible)) continue; c.fillStyle = u.owner === 0 ? '#9be27a' : '#ff5a4a'; const s = Math.max(2, W / 110) * (u.sel ? 1.6 : 1); c.fillRect(m(u.x) * W - s / 2, m(u.z) * H - s / 2, s, s); }
  if (idleLong.length && (performance.now() % 800) < 520) { const r = Math.max(2.5, W / 55); c.lineWidth = Math.max(1.2, W / 160); for (const u of idleLong) { c.fillStyle = '#ffb020'; c.strokeStyle = '#fff'; c.beginPath(); c.arc(m(u.x) * W, m(u.z) * H, r, 0, 7); c.fill(); c.stroke(); } }
  for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i], a = performance.now() - p.t; if (a > 5000) { pings.splice(i, 1); continue; } const k = (a % 900) / 900, x = m(p.x) * W, y = m(p.z) * H; c.strokeStyle = p.mine ? `rgba(255,216,74,${1 - k})` : `rgba(90,216,255,${1 - k})`; c.lineWidth = Math.max(2, W / 90); c.beginPath(); c.arc(x, y, W / 40 + k * W / 12, 0, 7); c.stroke(); c.fillStyle = p.mine ? '#ffd84a' : '#5ad8ff'; c.beginPath(); c.arc(x, y, W / 60, 0, 7); c.fill(); }
  if (lastAlertPos && performance.now() - lastAlertPos.t < 4000) { const k = ((performance.now() - lastAlertPos.t) % 1000) / 1000; c.strokeStyle = `rgba(255,90,74,${1 - k})`; c.lineWidth = 2; c.beginPath(); c.arc(m(lastAlertPos.x) * W, m(lastAlertPos.z) * H, 4 + k * W / 10, 0, 7); c.stroke(); }
  c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, W / 120); c.beginPath();
  corners.forEach(([u, v], i) => { const g = groundAt(u * innerWidth, v * (innerHeight - (innerWidth > 1000 && innerHeight > 560 ? 112 : 0)), CV); if (!g) return; const x = m(clamp(g.x, -HALF, HALF)) * W, y = m(clamp(g.z, -HALF, HALF)) * H; i ? c.lineTo(x, y) : c.moveTo(x, y); });
  c.closePath(); c.stroke();
}
function mmWorld(e) { const r = mm.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * SIZE - HALF, z: ((e.clientY - r.top) / r.height) * SIZE - HALF }; }
let mmDrag = false;
mm.addEventListener('contextmenu', e => e.preventDefault());
mm.addEventListener('pointerdown', e => {
  const w = mmWorld(e);
  if ((pingMode && e.button === 0) || (e.altKey && e.button === 0)) { doPing(w.x, w.z, true); setPingMode(false); return; }
  if (e.button === 2) { if (sel.length) { game.smartOrder(sel, w.x, w.z, null); ping(w, '#9be27a'); } return; }
  mmDrag = true; mm.setPointerCapture(e.pointerId); cam.x = w.x; cam.z = w.z - cam.dist * .12; placeCamera();
});
mm.addEventListener('pointermove', e => { if (!mmDrag) return; const w = mmWorld(e); cam.x = w.x; cam.z = w.z - cam.dist * .12; placeCamera(); });
mm.addEventListener('pointerup', () => { mmDrag = false; });

/* ---------- labels over landmarks ---------- */
const LB = world.landmarks.filter(l => l.type !== 'mine').map(l => {
  const el = document.createElement('div'); el.className = 'lb ' + l.type;
  el.textContent = l.type === 'camp' ? 'แคมป์ ระดับ ' + l.sub.match(/\d/)[0] : l.type === 'boss' ? l.name : l.name;
  if (l.type === 'base') el.style.borderColor = RACES[l.race].color;
  $('#labels').appendChild(el);
  const lift = { camp: 7, tower: 22, boss: 16, base: 20 }[l.type];
  return { l, el, p: new THREE.Vector3(l.x, heightAt(l.x, l.z) + lift, l.z), shown: true };
});
function updateLabels() {
  if ($('#labels').classList.contains('off')) return;
  for (const o of LB) {
    const far = cam.dist > (o.l.type === 'base' || o.l.type === 'boss' ? 400 : 190);
    let ok = !far && fow.isExplored(o.l.x, o.l.z);
    if (ok) { CV.copy(o.p).project(camera); ok = CV.z < 1 && Math.abs(CV.x) < 1.1 && Math.abs(CV.y) < 1.1; }
    if (ok) o.el.style.transform = `translate(${(CV.x + 1) / 2 * innerWidth}px,${(1 - CV.y) / 2 * innerHeight}px) translate(-50%,-100%)`;
    if (ok !== o.shown) { o.el.style.display = ok ? '' : 'none'; o.shown = ok; }
  }
}

/* ---------- health / progress bars and "+10" pop-ups ---------- */
const barsEl = $('#bars'), popsEl = $('#pops'), barPool = [];
function updateBars() {
  const list = [];
  const now = game.time;
  for (const e of sel) if (!e.dead) list.push(e);
  for (const b of game.buildings) if ((b.owner === 0 || b.seen) && (!b.done || b.queue.length || b.upgrading || now - b.lastHit < 4) && !sel.includes(b)) list.push(b);
  for (const u of game.units) if (!u.dead && !u.sel && now - u.lastHit < 3 && u.mesh.visible) list.push(u);
  while (barPool.length < list.length) { const d = document.createElement('div'); d.className = 'bar3'; d.innerHTML = '<span></span>'; barsEl.appendChild(d); barPool.push(d); }
  barPool.forEach((d, i) => {
    const e = list[i]; if (!e || e.hidden) { d.style.display = 'none'; return; }
    const isB = e.type === 'building', y = isB ? (e.final.userData.height || 10) * (e.done ? 1 : .6) + 2 : (e.def.flying ? e.mesh.position.y + 2 : 4.6);
    const s = toScreen(e.x, isB ? heightAt(e.x, e.z) + y : (e.def.flying ? y : Math.max(heightAt(e.x, e.z), 0) + y), e.z);
    if (!s.ok) { d.style.display = 'none'; return; }
    const w = isB ? Math.max(40, e.size * 900 / cam.dist / 10) : Math.max(22, 300 / cam.dist * 6);
    const prog = isB && (!e.done || e.upgrading || (e.queue.length && !sel.includes(e) && game.time - e.lastHit >= 4));
    const v = isB && !e.done ? e.progress : prog ? (e.upgrading ? e.upgrading.t / e.upgrading.time : e.queue[0].t / e.queue[0].total) : e.hp / e.maxHp;
    d.className = 'bar3' + (prog ? ' prog' : ''); d.style.display = ''; d.style.width = w + 'px';
    d.style.transform = `translate(${s.x - w / 2}px,${s.y}px)`; d.firstChild.style.width = Math.round(v * 100) + '%';
  });
}
const pops = [];
game.onGain = (type, amt, x, z) => {
  if (!fow.isVisible(x, z)) return;
  const el = document.createElement('div'); el.className = 'pop'; el.style.color = type === 'gold' ? '#ffe08a' : '#e9c98a'; el.textContent = `+${amt} ${type === 'gold' ? 'ทอง' : 'ไม้'}`;
  popsEl.appendChild(el); pops.push({ el, x: x + (Math.random() - .5) * 4, z, t: 0 });
};
game.onHealPop = (amt, x, z) => {
  if (amt < 1 || !fow.isVisible(x, z)) return;
  const el = document.createElement('div'); el.className = 'pop'; el.style.color = '#8dff7a'; el.textContent = `+${amt}`;
  popsEl.appendChild(el); pops.push({ el, x: x + (Math.random() - .5) * 3, z, t: 0 });
};
function updatePops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.t += dt;
    const s = toScreen(p.x, Math.max(heightAt(p.x, p.z), 0) + 5 + p.t * 6, p.z);
    p.el.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-100%)`; p.el.style.opacity = Math.max(0, 1 - p.t / 1.2);
    if (p.t > 1.2) { p.el.remove(); pops.splice(i, 1); }
  }
}

/* ---------- idle-worker warning: "z" badge over the head, blinking minimap dot, toast + soft chime ---------- */
const idleSince = new Map(), zzEl = $('#zz'), zzPool = []; let idleLong = [], idleWarnT = -99, idleWarnN = 0;
function updateIdle() {
  const now = game.time, list = game.idleWorkers(), keep = new Set();
  idleLong = [];
  for (const u of list) { keep.add(u); if (!idleSince.has(u)) idleSince.set(u, now); if (now - idleSince.get(u) >= 3) idleLong.push(u); }
  for (const u of idleSince.keys()) if (!keep.has(u)) idleSince.delete(u);
  if (idleLong.length > idleWarnN && now > 25 && now - idleWarnT > 20) {
    idleWarnT = now; audio.play('idle');
    toast(`⚒ คนงานว่าง ${idleLong.length} คน` + (touchUI ? ' (แตะปุ่มคนงานว่าง)' : ' (กด F8 เพื่อไปหา)'));
  }
  idleWarnN = idleLong.length;
  if ($('#idle').classList.contains('warn') !== idleLong.length > 0) hudDirty = true;
  while (zzPool.length < idleLong.length) { const d = document.createElement('div'); d.className = 'zz'; d.textContent = 'z'; zzEl.appendChild(d); zzPool.push(d); }
  zzPool.forEach((d, i) => {
    const u = idleLong[i]; if (!u || u.hidden || !u.mesh.visible) { d.style.display = 'none'; return; }
    const s = toScreen(u.x, Math.max(heightAt(u.x, u.z), 0) + 5.4, u.z); if (!s.ok) { d.style.display = 'none'; return; }
    d.style.display = ''; d.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;
  });
}

/* ---------- work rings: a thin dashed circle round whatever the selected workers are working on ---------- */
const TASK = { wood: ['#8dff7a', 'ตัดไม้'], gold: ['#ffd84a', 'ขุดทอง'], build: ['#ffb04a', 'ก่อสร้าง'], repair: ['#7ad8ff', 'ซ่อมแซม'] };
const ringGeos = new Map();
function dashGeo(r) {
  const key = Math.round(r * 2) / 2; if (ringGeos.has(key)) return ringGeos.get(key);
  const n = Math.max(14, Math.round(key * 2.2)), w = .16, pos = [], idx = [];
  for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n * .55;
    for (let j = 0; j <= 3; j++) { const a = a0 + (a1 - a0) * j / 3; pos.push(Math.cos(a) * (key - w), 0, Math.sin(a) * (key - w), Math.cos(a) * (key + w), 0, Math.sin(a) * (key + w)); }
    const b = k * 8; for (let j = 0; j < 3; j++) { const q = b + j * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); ringGeos.set(key, g); return g;
}
function labelSprite(text, col) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '600 34px Sarabun, "Noto Sans Thai", system-ui, sans-serif'; x.font = f;
  const w = Math.ceil(x.measureText(text).width) + 34; c.width = w; c.height = 52; x.font = f;
  x.fillStyle = 'rgba(14,18,26,.78)'; x.beginPath(); x.roundRect(1, 1, w - 2, 50, 14); x.fill(); x.strokeStyle = col; x.lineWidth = 3; x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, 28);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.renderOrder = 12; sp.userData.aspect = w / 52; return sp;
}
const workRings = new Map();   // target → { g, mesh, label, text, t, seen }
function workOf(u) {
  if (u.type !== 'unit' || u.dead || !u.def.worker || u.owner !== 0) return null;
  const st = u.state;
  if (u.site && ['toBuild', 'building'].includes(st)) return [u.site, 'build'];
  if (u.site && ['toRepair', 'repairing'].includes(st)) return [u.site, 'repair'];
  if (u.res && ['toRes', 'chop', 'toMine', 'inMine', 'mine', 'toDrop'].includes(st)) return [u.res, u.res.type === 'mine' ? 'gold' : 'wood'];
  return null;
}
function updateWorkRings(dt) {
  const want = new Map();
  for (const u of sel) { const w = workOf(u); if (!w) continue; const [t, k] = w, e = want.get(t); if (e) e.n++; else want.set(t, { k, n: 1 }); }
  for (const [t, R] of workRings) if (!want.has(t)) { scene.remove(R.g); R.label.material.map.dispose(); R.label.material.dispose(); workRings.delete(t); }
  for (const [t, w] of want) {
    let R = workRings.get(t); const [col, verb] = TASK[w.k], text = verb + (w.n > 1 ? ` · ${w.n} คน` : '');
    const r = t.type === 'building' ? t.size * .72 + 1 : t.type === 'mine' ? t.size * .62 + 1.5 : 3.2;
    if (!R || R.k !== w.k) {
      if (R) { scene.remove(R.g); workRings.delete(t); }
      const g = new THREE.Group(), mesh = new THREE.Mesh(dashGeo(r), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide }));
      mesh.renderOrder = 4; g.add(mesh); scene.add(g); R = { g, mesh, label: null, text: '', t: 0, k: w.k }; workRings.set(t, R);
    }
    if (R.text !== text) { if (R.label) { R.g.remove(R.label); R.label.material.map.dispose(); } R.label = labelSprite(text, col); R.g.add(R.label); R.text = text; }
    R.t += dt; const pop = R.t < .35 ? 1 + (1 - R.t / .35) * .45 : 1;
    R.g.position.set(t.x, Math.max(heightAt(t.x, t.z), 0) + .3, t.z); R.mesh.scale.setScalar(pop); R.mesh.rotation.y += dt * .35;
    R.mesh.material.opacity = (R.t < .35 ? R.t / .35 : 1) * (.75 + .2 * Math.sin(R.t * 4));
    const lh = Math.max(1.4, cam.dist * .028); R.label.scale.set(lh * R.label.userData.aspect, lh, 1); R.label.position.set(0, lh * .7, r + lh * .5);
  }
}

/* ---------- HUD refresh ---------- */
let lastRes = '';
function updateHUD() {
  sel = sel.filter(alive); if (focus && focus.type === 'tree' && focus.wood <= 0) focus = null;
  const G = game.P, res = `${G.gold}|${G.wood}|${G.popUsed}|${G.popCap}`;
  if (res !== lastRes) {
    lastRes = res; $('#rGold').textContent = G.gold; $('#rWood').textContent = G.wood;
    $('#rPop').textContent = `${G.popUsed}/${G.popCap}`; $('#rPopBox').style.color = G.popUsed >= G.popCap ? '#ff8a7a' : '';
  }
  cmdSlots = commands(game, sel, menu, mode); renderCommands($('#cmds'), cmdSlots);
  renderInfo($('#info'), game, sel, focus);
  const idle = game.idleWorkers().length; $('#idle').hidden = !idle; $('#idle').textContent = `คนงานว่าง ${idle}` + (touchUI ? '' : ' · F8'); $('#idle').classList.toggle('warn', idleLong.length > 0);
  hudDirty = false;
}

/* ---------- day / night ---------- */
const clock = { h: 8, day: 1 };
const atmos = createAtmos(THREE, { scene, renderer, world, fow, game, mobile, HALF });
atmos.onGroundRepaint = () => paintMinimapBg();
const sparkle = createSparkle(THREE, { scene, fow, game, camera, renderer, heightAt, waterMask, forestDensity, HALF, mobile });
window.__sparkle = sparkle;
const glow = createGlow(THREE, { scene, world, game, fow, camera, renderer, heightAt, waterMask, forestDensity, HALF, mobile, MAP_TYPE });
const bossFx = createBossFx(THREE, { scene, heightAt, glow, mobile, theme: { classic: 'storm', islands: 'sea', canyon: 'titan', volcano: 'fire', snow: 'frost', demon: 'rune' }[MAP_TYPE] });
game.onFx = (t, x, z, o) => { glow.onFx(t, x, z, o); bossFx.onFx(t, x, z, o); }; window.__glow = glow; window.__bossFx = bossFx;
window.__atmos = { atmos, clock }; window.__world = world;   // test hooks
const seasonMode = MAP_TYPE === 'demon' ? 'demon' : MAP_TYPE === 'snow' ? 'winter' : MAP_TYPE === 'volcano' ? 'desert' : SEASON_KEYS.includes(choiceSeason) ? choiceSeason : 'auto', seasonStart = Math.floor(Math.random() * SEASON_KEYS.length);
atmos.setSeason(seasonMode === 'auto' ? SEASON_KEYS[seasonStart] : seasonMode, true);
const C1 = new THREE.Color(), SUN = new THREE.Vector3();
const COL = { daySky: new THREE.Color('#9fc8e8'), nightSky: new THREE.Color('#0c1528'), sunDay: new THREE.Color('#fff1d6'), sunWarm: new THREE.Color('#ffb070'), moon: new THREE.Color('#8fa8ff'), hemiDay: new THREE.Color('#bfe3ff'), hemiNight: new THREE.Color('#2a3c6e'), gDay: new THREE.Color('#5b6b3a'), gNight: new THREE.Color('#141824') };
const weather = createWeather(THREE, { scene, heightAt, camera, renderer, mobile, onThunder: (x, z) => audio.play('thunder'), onFlash: () => { } });
window.__weather = weather;
world.waterMat.uniforms.uL = glow.U.uL; world.waterMat.uniforms.uLC = glow.U.uLC;
function updateLight(dt) {
  let adv = dt / 20; if (clock.skip > 0) { const f = Math.min(clock.skip, Math.max(dt * 4, clock.skip * dt * 1.2)); adv += f; clock.skip -= f; }
  clock.h += adv; if (clock.h >= 24) { clock.h -= 24; clock.day++; }
  if (seasonMode === 'auto') { const k = SEASON_KEYS[(seasonStart + Math.floor((clock.day - 1) / 2)) % SEASON_KEYS.length]; if (k !== atmos.season) { atmos.setSeason(k); toast('เข้าสู่ฤดู' + SEASONS[k].name); } }
  const h = clock.h, day = smooth(5.5, 7, h) * (1 - smooth(17.5, 19, h));
  const t = clamp((h - 6) / 12, 0, 1), el = Math.sin(Math.PI * t);
  if (day > .02) SUN.set(-Math.cos(Math.PI * t) * .9, Math.max(.22, el), .5).normalize(); else SUN.set(.4, .85, .35).normalize();
  const LT = atmos.update(dt, TT, h, { sun, hemi, fog: scene.fog, camera, camTarget: cam, camDist: cam.dist });
  /* rain turned off at the user's request (Dec 2026) — weather.js stays for later, but is never run */
  sparkle.update(dt, TT, LT);
  glow.update(dt, LT, MAP_TYPE === 'demon' ? 21.5 : clock.h, cam);   /* the demon forest is always in its glowing twilight */ bossFx.update(dt, game.units);
  const hh = Math.floor(h), mmn = Math.floor((h - hh) * 60);
  const txt = `ฤดู${SEASONS[atmos.season].name} · ${PHASE_NAME(h)}${weather.raining ? ' · ฝนตก' : ''} ${String(hh).padStart(2, '0')}:${String(mmn).padStart(2, '0')}`;
  if (txt !== updateLight.last) { $('#clockTxt').textContent = txt; updateLight.last = txt; }
}

addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); sizeMinimap(); placeCamera(); });

/* ---------- main loop ---------- */
let last = performance.now(), TT = 0, fowT = 0, mmT = 0, hudT = 0, shadowSize = 0;
/* automatic quality: if the game runs below ~45 fps for a few seconds, step the graphics down one notch (never back up within a game) */
let QL = 0, qEma = 16, qSlow = 0, qWarm = 5;
function autoQuality(rdt) {
  if (rdt > .25 || document.hidden) return; qWarm -= rdt; if (qWarm > 0 || QL >= 3) return;
  qEma += (rdt * 1000 - qEma) * .05; qSlow = qEma > 22 ? qSlow + rdt : Math.max(0, qSlow - rdt * 2);
  if (qSlow < 3) return; qSlow = 0; qEma = 16; qWarm = 4; QL++;
  if (QL === 1) { renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.needsUpdate = true; }
  else if (QL === 2) renderer.setPixelRatio(1);
  else if (QL === 3) { sun.castShadow = false; renderer.shadowMap.enabled = false; }
  toast('ปรับคุณภาพภาพลงเพื่อให้เกมลื่นขึ้น (ระดับ ' + QL + '/3)');
}
window.__ql = () => QL;
/* keep the game running when the tab is hidden or the window is covered: the browser stops drawing frames then,
   so a worker timer (not throttled like page timers) steps the simulation in 0.1 s ticks until frames come back */
let bgLast = performance.now();
try {
  const wk = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 100)'], { type: 'text/javascript' })));
  wk.onmessage = () => {
    const now = performance.now(); if (!window.__playing || now - bgLast < 300) return;   // not started yet, or frames are still running
    let left = Math.min(2, (now - bgLast) / 1000); bgLast = now;
    try { while (left > 1e-3) { const d = Math.min(.1, left); left -= d; TT += d; game.update(d); for (const b of bots) b.update(d); if (online && online.tick) online.tick(d); clock.h += d / 20; if (clock.h >= 24) { clock.h -= 24; clock.day++; } } fow.update(game.visionSources()); } catch (e) { console.warn('bg tick', e); }
  };
} catch (e) { console.warn('no background worker', e); }
let PF = null; window.__prof = on => { PF = on ? {} : null; return PF; }; window.__profGet = () => PF;
function frame(now) {
  const rawDt = (now - last) / 1000, dt = Math.min(.05, rawDt); last = now; TT += dt; autoQuality(rawDt); bgLast = performance.now();
  let px = 0, pz = 0;
  if (keys.has('ArrowLeft')) px--; if (keys.has('ArrowRight')) px++; if (keys.has('ArrowUp')) pz--; if (keys.has('ArrowDown')) pz++;
  if (mouse.in && !touchUI && !drag && !mmDrag && document.hasFocus() && !$('#help').open) { const E = 10; if (mouse.x < E) px--; if (mouse.x > innerWidth - E) px++; if (mouse.y < E) pz--; if (mouse.y > innerHeight - E) pz++; }
  if (px || pz) { const sp = cam.dist * 1.25 * dt; cam.x += px * sp; cam.z += pz * sp; }
  cam.dist += (cam.want - cam.dist) * Math.min(1, dt * 10);
  if (MAP_TYPE === 'demon') { scene.fog.near = cam.dist * 1.15; scene.fog.far = cam.dist * 2.7 + 150; }   /* thick forest haze for depth */
  else { scene.fog.near = cam.dist * 1.8; scene.fog.far = cam.dist * 3.6 + 200; }
  placeCamera();
  if ((px || pz) && mode && mode.act === 'place' && !touchUI) updateGhost(mouse.x, mouse.y);

  game.view = { x: cam.x, z: cam.z - cam.dist * .15, r: cam.dist * 1.25 + 40 };
  let _t = PF ? performance.now() : 0; const _m = k => { if (PF) { const n = performance.now(); PF[k] = (PF[k] || 0) + n - _t; _t = n; } };
  game.update(dt); _m('game'); for (const b of bots) b.update(dt); if (online && online.tick) online.tick(dt); _m('bots');
  updateArrows(dt);
  if (markT > 0) { markT -= dt; markRing.scale.setScalar(1 + (1 - markT / .7) * 1.2); markRing.material.opacity = Math.max(0, markT / .7); if (markT <= 0) markRing.visible = false; }

  _m('misc'); fowT -= dt; if (fowT <= 0) { fowT = .12; fow.update(game.visionSources()); } _m('fow');
  mmT -= dt; if (mmT <= 0) { mmT = .1; drawMinimap(); } _m('minimap'); updateBattle(dt); updateArmy(dt); updateRaids(dt);
  hudT -= dt; if (hudT <= 0 || hudDirty) { hudT = .25; updateHUD(); } _m('hud');

  updateLight(dt);
  if (!mobile && QL < 3) { const far = cam.dist > (sun.castShadow ? 360 : 320); if (far === sun.castShadow) sun.castShadow = !far; }   // zoomed far out: drop the shadow map, the painted canopy shade carries the look
  if (sun.castShadow) {
    const sz = Math.min(400, Math.ceil((cam.dist * 1.15 + 30) / 20) * 20);   // capped so shadow pixels stay small and soft when zoomed out
    if (sz !== shadowSize) { shadowSize = sz; Object.assign(sun.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 1, far: 700 }); sun.shadow.camera.updateProjectionMatrix(); }
    sun.target.position.set(cam.x, 0, cam.z - cam.dist * .15); sun.position.copy(sun.target.position).addScaledVector(SUN, 300);
  } else sun.position.copy(SUN).multiplyScalar(300);

  _m('light'); world.tick(TT); updateWorkRings(dt); _m('world');
  renderer.render(scene, camera); _m('render'); icons.pump(2); portrait.update(dt, $('#info .por'), sel.length === 1 ? sel[0] : null); _m('portrait');
  updateLabels(); _m('labels'); updateBars(); _m('bars'); updatePops(dt); updateIdle(); _m('idle'); if (PF) PF.frames = (PF.frames || 0) + 1;
  requestAnimationFrame(frame);
}

const portrait = makePortrait(THREE, game);
const icons = createIcons(THREE, game); icons.world = world; setIconSource(k => icons.get(k)); icons.onReady = () => { hudDirty = true; };
fow.update(game.visionSources());
syncToggles(); updateHUD();
window.__game = game; window.__bots = bots; window.__t = { fow, toScreen, doAct, setSel: l => setSel(l), sel: () => sel, cam, treeAt: (x, z) => grid.treeAt(x, z, 2), grid, renderer };   // handy for testing
/* warm-up (Dec 2026): before the first frame, wait for the cartoon models and build one of every unit, hero and wall
   off-screen so their shaders compile and textures upload now, not as stutters in the first minute of play */
{
  const L = $('#load'); L.classList.remove('done');
  await progress('กำลังเตรียมตัวละคร…', 40);
  await Promise.race([loadKay(THREE), new Promise(r => setTimeout(r, 20000))]);
  await progress('กำลังเตรียมกราฟิก…', 75);
  const races = [...new Set(game.players.map(p => p.race || 'human'))], warm = new THREE.Group(); warm.position.set(cam.x, -40, cam.z);
  const add = o => { if (!o) return; o.position.set((warm.children.length % 10) * 3, 0, Math.floor(warm.children.length / 10) * 3); warm.add(o); };
  try {
    for (const k in KU) if (kuReady(k)) add(makeKayUnit(THREE, KU[k], { team: '#4f8fe6', inject: fow.inject, shadows: !mobile }).root);
    for (const k in UNITS) { const kit = UNITS[k].kay; if (kit && kayReady(kit)) add(makeKayHero(THREE, kit, { team: '#4f8fe6', inject: fow.inject, shadows: !mobile }).root); }
    for (const r of races) for (const t of [0, 1, 2]) add(wallMesh(THREE, { race: r, tier: t, len: 4, gate: t === 1, hex: '#4f8fe6', patch: m => fow.patch(m) }));
  } catch (e) { console.warn('warm-up', e); }
  scene.add(warm); warm.updateMatrixWorld(true);
  try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 8000))]); else renderer.compile(scene, camera); } catch (e) { renderer.compile(scene, camera); }
  warm.traverse(o => { if (o.material) for (const m of [].concat(o.material)) for (const key of ['map', 'emissiveMap']) if (m[key]) renderer.initTexture(m[key]); });
  const wy = warm.position.y; warm.position.y = 0; warm.position.set(cam.x, heightAt(cam.x, cam.z) - 60, cam.z); renderer.render(scene, camera); warm.position.y = wy;
  scene.remove(warm);
  await progress('พร้อมแล้ว', 100); L.classList.add('done');
}
requestAnimationFrame(t => { last = t; bgLast = performance.now(); window.__playing = true; frame(t); });
setTimeout(() => { toast(touchUI ? 'แตะชาวนาแล้วแตะเหมืองทองเพื่อเริ่มขุด' : 'ลากกรอบเลือกชาวนา แล้วคลิกขวาที่เหมืองทอง'); }, 250);
