/* Asni Wars — game simulation: economy, building, training, and combat for several players.
   Player 0 is you (blue, team 1); bots are other owners (red, team 2). */
import { BUILDINGS, UNITS, START, CARRY, POP_MAX, MILITIA, HALLS, HERO_XP, ABILITIES, ITEMS, CAMP_UNITS, RACE_KIT, armorCut, FORT, WALL_LEN, WALL_TIER } from './data.js?v=34';
import { wallMesh, setDoor } from './walls.js?v=1';
import { createGore } from './gore.js?v=1';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeOrcBuilding } from './orcbuild.js?v=22';
import { makeDemonBuilding } from './demonbuild.js?v=22';
import { makeElfBuilding } from './elfbuild.js?v=22';
import { makeCreature } from './creatures.js?v=24';
import { makeCatapult, animateCatapult, makeGolem, animateGolem } from './siege.js?v=22';
import { model } from './assets.js?v=22';
import { makePerson } from './people.js?v=22';
import { makeVFX } from './vfx3d.js?v=22';
import { kayReady, makeKayHero, kayWeapon } from './kayhero.js?v=24';
import { KU, kuReady, makeKayUnit } from './kayunit.js?v=25';
import { makeHawk, animateHawk } from './hawk.js?v=22';
import { decorate, tickSmoke, BUILDING_FIT } from './decor.js?v=22';
import { MINES, BASES, RACES, CAMPS, TOWERS, BOSS, MAP_TYPE, heightAt } from './layout.js?v=28';
/* Dec 2026: every map has its own boss — the storm dragon of the forest, a sea leviathan on the islands, a stone titan in the canyon,
   a fire dragon on the volcano and a frost dragon in the snow. bossfx.js draws their auras; here they get their look and special attack. */
export const BOSS_THEMES = {
  classic: { k: 'storm', name: 'มังกรอัสนี', tint: '#8a4cff', atk: 'line', desc: 'มังกรพายุ พ่นสายฟ้าเป็นแนวยาว' },
  islands: { k: 'sea', name: 'ราชันทะเลลึก', creature: 'apato', csize: 30, hover: 0, tint: '#2fb8c8', atk: 'nova', radius: 17, dmg: 65, cd: 8, desc: 'อสรพิษยักษ์จากทะเลลึก ซัดคลื่นยักษ์รอบตัว' },
  canyon: { k: 'titan', name: 'ไททันศิลา', creature: null, atk: 'nova', radius: 15, dmg: 85, cd: 9, hp: 5600, desc: 'ยักษ์หินโบราณ กระแทกพื้นจนแผ่นดินแยก' },
  volcano: { k: 'fire', name: 'มังกรเพลิงลาวา', tint: '#ff4a1a', atk: 'line', meteors: 4, desc: 'มังกรไฟจากปากปล่อง พ่นเพลิงและเรียกฝนอุกกาบาต' },
  demon: { k: 'rune', name: 'โกเลมปีศาจ', creature: null, atk: 'nova', radius: 17, dmg: 85, cd: 8, hp: 6000, desc: 'ยักษ์หินรูปคนแห่งป่าปีศาจ เรืองแสงเขียว ยืนบนวงเวทสีขาว ปลดพลังวงเวทใส่ทุกคนรอบตัว' },
  snow: { k: 'frost', name: 'มังกรน้ำแข็งนิรันดร์', tint: '#8fe0ff', atk: 'line', slow: 3, desc: 'มังกรแห่งพายุหิมะ ลมหายใจเยือกแข็งทำให้ช้าลง' }
};
export const BOSS_THEME = BOSS_THEMES[MAP_TYPE] || BOSS_THEMES.classic;
{ const B = BOSS_THEME, G = UNITS.golem; G.name = B.name + ' (บอส)'; G.desc = B.desc; G.bossK = B.k;
  if (B.tint) G.tint = B.tint; if (B.creature !== undefined) { if (B.creature) { G.creature = B.creature; G.csize = B.csize; G.hover = B.hover; } else { delete G.creature; delete G.hover; G.attack = { ...G.attack, range: 4, missile: undefined }; } }
  if (B.hp) G.hp = B.hp; if (B.atk === 'nova') G.breath = { nova: true, radius: B.radius, dmg: B.dmg, cd: B.cd, len: B.radius }; else G.breath = { ...G.breath, meteors: B.meteors || 0, slow: B.slow || 0 };
  if (B.k === 'sea') G.attack = { ...G.attack, range: 10, missile: 'orbF' }; }

const MINE_SIZE = 14, MINE_TIME = 1.6, CHOP_TIME = 3.2, STAGES = ['neutral/building_scaffolding', 'neutral/building_stage_A', 'neutral/building_stage_B', 'neutral/building_stage_C'];
const TEAMHEX = { blue: '#4f8fe6', red: '#e0533f' };

/* setup.players: [{ corner:'human'|'demon'|'elf'|'orc', color:'blue'|'red', team, ai, difficulty }] */
export function createGame(THREE, { scene, grid, world, fow, toast, shadows = true, setup, onAlert, onEnd, puppet = false, send = null }) {
  const players = setup.players.map((s, i) => ({ id: i, ...s, hex: s.hex || TEAMHEX[s.color], gold: START.gold, wood: START.wood, popCap: 0, popUsed: 0, alive: true, tech: { weapon: 0, armor: 0, lumber: 0 }, base: BASES.find(b => b.race === s.corner), mul: s.mul || 1 }));
  const NEU = players.length;
  players.push({ id: NEU, team: 0, color: 'neutral', hex: '#7a2a20', neutral: true, gold: 0, wood: 0, popCap: 0, popUsed: 0, alive: true, tech: { weapon: 0, armor: 0, lumber: 0 }, mul: 1, base: null });
  for (const p of players) { p.fallen = []; p.blessed = false; }
  const units = [], buildings = [], mines = [], missiles = [], rubble = [], zones = [], grave = [];
  let nextId = 1, T = 0, lastAlert = -99, ended = false;
  for (const t of world.trees) t.type = 'tree';
  const PL = o => players[o];
  const enemy = (a, b) => PL(a).team !== PL(b).team;
  const alive = e => e && !e.dead && (e.type === 'unit' ? units.includes(e) : buildings.includes(e));
  const tier = o => buildings.reduce((t, b) => b.owner === o && b.done && HALLS.includes(b.kind) ? Math.max(t, b.def.tier) : t, 0);
  const hasDone = (o, k) => buildings.some(b => b.owner === o && b.done && (b.kind === k || b.def.base === k));
  const fortHp = (def, o) => Math.round(def.hp * (1 + FORT.hp * (PL(o).tech.fort || 0)) * (def.wall ? WALL_TIER[PL(o).tech.wall || 0].hp : 1));
  const recalcPop = o => { PL(o).popCap = Math.min(POP_MAX, buildings.reduce((n, b) => n + (b.owner === o && b.done ? b.def.pop || 0 : 0), 0)); };
  const fx = [];
  const healGeo = new THREE.RingGeometry(.8, 1.3, 20).rotateX(-Math.PI / 2);
  const EV = []; let onSound = null, VIEW = null, onFx = null; const fxe = (t, x, z, o) => { if (onFx) try { onFx(t, x, z, o); } catch (e) { } if (!puppet) EV.push(['x', t, Math.round(x), Math.round(z), o || 0]); };
  function snd(k, x, z) { onSound && onSound(k, x, z); if (!puppet && x != null) EV.push(['s', k, Math.round(x), Math.round(z)]); }
  function burst(x, z, color, r = 2.5) { if (!puppet) EV.push(['b', Math.round(x), Math.round(z), color, Math.round(r * 10) / 10]); const m = new THREE.Mesh(healGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false })); m.position.set(x, Math.max(heightAt(x, z), 0) + .4, z); m.renderOrder = 7; scene.add(m); fx.push({ m, t: 0, r }); }
  const orbGeo = new THREE.IcosahedronGeometry(.45, 0), rockGeo = new THREE.DodecahedronGeometry(.7, 0);
  const MIS = { orbF: [new THREE.IcosahedronGeometry(.7, 1), new THREE.MeshBasicMaterial({ color: '#ff8a3a' })], arrow: [arrowGeoF(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })], orbW: [orbGeo, new THREE.MeshBasicMaterial({ color: '#fff4b0' })], orbP: [orbGeo, new THREE.MeshBasicMaterial({ color: '#c08aff' })], orbB: [orbGeo, new THREE.MeshBasicMaterial({ color: '#8fd8ff' })], hammer: [new THREE.BoxGeometry(.9, .9, 1.4), new THREE.MeshBasicMaterial({ color: '#9ad8ff' })], spear: [new THREE.CylinderGeometry(.08, .08, 3, 4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4a3220' })], orbG: [orbGeo, new THREE.MeshBasicMaterial({ color: '#9aff8a' })], rock: [rockGeo, new THREE.MeshStandardMaterial({ color: '#8a8478', flatShading: true })] };
  function arrowGeoF() {
    const col = (g, hex) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
    return mergeGeometries([col(new THREE.CylinderGeometry(.055, .055, 2.1, 5).rotateX(Math.PI / 2), '#6a4628'), col(new THREE.ConeGeometry(.13, .38, 5).rotateX(Math.PI / 2).translate(0, 0, 1.2), '#c8ccd2'),
      col(new THREE.PlaneGeometry(.34, .5).translate(0, 0, 0).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(0, 0, -.85), '#f2ece0'), col(new THREE.PlaneGeometry(.34, .5).rotateX(Math.PI / 2).translate(0, 0, -.85), '#c0302a')]);
  }

  /* ---------- shared meshes ---------- */
  const ringGeo = new THREE.RingGeometry(1, 1.18, 32).rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#9be27a', transparent: true, opacity: .9, depthTest: false });
  const ringMatE = new THREE.MeshBasicMaterial({ color: '#ff5a4a', transparent: true, opacity: .9, depthTest: false });
  const squareGeo = (() => { const s = new THREE.Shape(); s.moveTo(-1, -1); s.lineTo(1, -1); s.lineTo(1, 1); s.lineTo(-1, 1); s.lineTo(-1, -1); const h = new THREE.Path(); h.moveTo(-.94, -.94); h.lineTo(-.94, .94); h.lineTo(.94, .94); h.lineTo(.94, -.94); h.lineTo(-.94, -.94); s.holes.push(h); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
  const goldMat = fow.patch(new THREE.MeshStandardMaterial({ color: '#f2c14e', emissive: '#7a5208', emissiveIntensity: .4, flatShading: true }));
  const nuggetGeo = new THREE.OctahedronGeometry(.5, 0);
  const arrowGeo = new THREE.CylinderGeometry(.05, .05, 2.2, 4).rotateX(Math.PI / 2), arrowMat = new THREE.MeshBasicMaterial({ color: '#3a2a1a' });
  /* chibi soldiers are much smaller than their footprint: hug the model instead (heroes and other units keep def.radius) */
  const fitRing = u => { if (u.kuOn && u.ring) u.ring.scale.setScalar(Math.max(1, (KU[u.kind].height || 2.8) * RING_K)); };
  const RING_K = .42;
  /* Dec 2026: an attack order flashes a red ring under the enemy it targets (enemy rings use the red material) */
  const markOn = e => e.markT > T && (Math.floor((e.markT - T) * 7) % 2 === 0);
  function mark(e) { if (e && (e.type === 'unit' || e.type === 'building')) e.markT = T + 1.3; }
  function makeRing(r, square, owner) { const m = new THREE.Mesh(square ? squareGeo : ringGeo, owner === 0 ? ringMat : ringMatE); m.scale.setScalar(r); m.renderOrder = 6; m.visible = false; return m; }

  /* ---------- mines ---------- */
  for (const g of world.mineMeshes) g.visible = false;
  for (const m of MINES) {
    const mesh = model(THREE, 'blue/building_mine_blue', MINE_SIZE + 2);
    mesh.position.set(m.x, heightAt(m.x, m.z), m.z); mesh.rotation.y = Math.atan2(-m.x, -m.z);
    for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(nuggetGeo, goldMat); const a = k * 1.05 + .3; c.position.set(Math.cos(a) * 4.5, 2.5 + (k % 3), Math.sin(a) * 3.5); c.scale.set(1.2, 2, 1.2); c.rotation.set(k, k * 2, .3); mesh.add(c); }
    scene.add(mesh);
    mines.push({ type: 'mine', x: m.x, z: m.z, kind: m.kind, gold: m.gold, max: m.gold, mesh, size: MINE_SIZE });
  }

  /* ---------- workers at work: axe for trees, builder's hammer (with sparks and knocks) for building and repairing ---------- */
  const HAM_SPD = 1.25;
  const workAnim = (u, st) => st === 'building' || st === 'repairing' ? (u.rig.has('Hammer') ? 'Hammer' : 'Sword_Regular_A') : st === 'chop' ? 'Sword_Regular_A' : 'Idle_Loop';
  function workGear(u, st, still, dt) {
    const bld = still && (st === 'building' || st === 'repairing') && u.swingT == null && !(u.militia > 0), ham = u.rig.hammer;
    if (u.tool) u.tool.visible = st === 'chop' || u.militia > 0 || u.swingT != null || (bld && !ham);
    if (ham) ham.visible = bld;
    if (!bld) { u.hamT = 0; return; }
    const per = (u.rig.clipLen ? u.rig.clipLen('Hammer') : 1.1) / HAM_SPD, k0 = (u.hamT || 0) / per % 1; u.hamT = (u.hamT || 0) + dt; const k1 = u.hamT / per % 1;
    if (k0 < .42 && k1 >= .42 && u.mesh.visible) {   // the hammer meets the wall
      const fx = Math.sin(u.rot), fz = Math.cos(u.rot), h = (KU[u.kind] && u.kuOn ? KU[u.kind].height : 5.6), x = u.x + fx * h * .45, z = u.z + fz * h * .45, y = Math.max(heightAt(x, z), 0) + h * .35;
      if (VX) { VX.sparks(new THREE.Vector3(x, y, z), '#ffd27a', { n: 5, speed: 4, size: .1 }); VX.puff(new THREE.Vector3(x, y - h * .2, z), '#b8a68a', { n: 2, size: .45, rise: .5, spread: .4, life: .6 }); }
      if ((u.hamN = (u.hamN || 0) + 1) % 2 === 0) onSound && onSound('chop', x, z);
    }
  }
  /* a fresh, unshadowed copy of a unit's figure (for the HUD portrait): { root, tick(dt), chibi, person } */
  function unitModel(kind, owner) {
    const def = UNITS[kind], hex = PL(owner).hex, none = m => m;
    if (def.kay && kayReady(def.kay)) { const p = makeKayHero(THREE, def.kay, { height: 6.4, shadows: false, team: hex }); return { root: p.root, tick: dt => p.mixer.update(dt), chibi: true }; }
    if (KU[kind] && kuReady(kind)) { const p = makeKayUnit(THREE, KU[kind], { team: hex, shadows: false }); return { root: p.root, tick: dt => p.mixer.update(dt), chibi: true }; }
    if (def.creature) { const c = makeCreature(THREE, def.creature, { size: def.csize || 3, by: def.cby || (def.flying ? 'len' : 'h'), lift: def.hover || 0, ghostly: !!def.ghost, tint: def.tint || def.ghost || null, inject: () => {} }); c.play(def.flying || def.hover ? 'fly' : 'idle'); return { root: c.root, tick: dt => c.mixer.update(dt) }; }
    if (def.flying) { const r = makeHawk(THREE, none); let t = 0; return { root: r, tick: dt => { t += dt; animateHawk(r, t, .8, 0); } }; }
    if (def.siege) return { root: makeCatapult(THREE, none, hex), tick: () => { } };
    if (kind === 'golem' && !def.creature) return { root: makeGolem(THREE, none), tick: () => { } };
    const p = makePerson(THREE, def.role, { team: hex, inject: () => {}, shadows: false, height: 5.6 }); p.play('Idle_Loop'); return { root: p.root, tick: dt => p.mixer.update(dt), person: true };
  }
  /* ---------- units ---------- */
  function spawnUnit(kind, x, z, owner = 0) {
    const def = UNITS[kind], pl = PL(owner);
    const u = { id: nextId++, type: 'unit', kind, def, owner, x, z, rot: 0, hp: def.hp, maxHp: def.hp, path: [], state: 'idle', carry: null, timer: 0, hidden: false, sel: false, anim: Math.random() * 6, cd: 0, think: Math.random() * .4, lastHit: -99 };
    if (KU[kind] && kuReady(kind)) { const p = makeKayUnit(THREE, KU[kind], { team: pl.hex, inject: fow.inject, shadows }); u.mesh = p.root; u.rig = p; u.tool = p.tool; u.nug = p.gold; u.log = p.log; u.kuOn = true; }
    else if (def.creature) { const c = makeCreature(THREE, def.creature, { size: def.csize || 3, by: def.cby || (def.flying ? 'len' : 'h'), lift: def.hover || 0, ghostly: !!def.ghost, tint: def.tint || def.ghost || null, inject: fow.inject }); if (def.hover) c.play('fly'); u.mesh = c.root; u.cre = c; if (def.flying) u.bank = 0; }
    else if (def.flying) { u.mesh = makeHawk(THREE, m => fow.patch(m)); u.mesh.scale.setScalar(kind === 'gryphon' ? 2.3 : .95); u.bank = 0; }
    else if (def.siege) { u.mesh = makeCatapult(THREE, m => fow.patch(m), pl.hex); u.mesh.scale.setScalar(1.15); }
    else if (kind === 'golem' && !def.creature) { u.mesh = makeGolem(THREE, m => fow.patch(m)); u.mesh.scale.setScalar(def.bossK === 'titan' || def.bossK === 'rune' ? 2.3 : 1.25); if (def.bossK === 'titan' || def.bossK === 'rune') { const G = def.bossK === 'rune', seen = new Set(); u.mesh.traverse(o => { if (!o.material || seen.has(o.material)) return; seen.add(o.material); if (o.material && o.material.emissive && o.material.emissive.getHex() !== 0) { o.material.color.set(G ? '#b8ffc8' : '#ffb36a'); o.material.emissive.set(G ? '#20ff60' : '#ff5a10'); o.material.emissiveIntensity = G ? 3 : 2.4; } else if (G && o.material && o.material.color) { o.material.color.lerp(new THREE.Color('#585a6e'), .6); if (o.material.emissive) { o.material.emissive.set('#1aff5a'); o.material.emissiveIntensity = .06; } } }); } }
    else {
      const p = makePerson(THREE, def.role, { team: pl.hex, inject: fow.inject, shadows, height: def.height || 5.6 });
      u.mesh = p.root; u.rig = p; u.tool = p.tool; u.nug = p.gold; u.log = p.log;
    }
    u.ring = makeRing(def.radius * (def.flying ? 1.7 : 2), false, owner); scene.add(u.ring); fitRing(u);
    scene.add(u.mesh);
    pl.popUsed += def.pop || 0;
    if (def.hero) { u.level = 1; u.xp = 0; u.points = 0; u.ab = {}; for (const a of def.abilities) u.ab[a] = ABILITIES[a].ult || ABILITIES[a].ult2 ? 1 : 3;   /* every skill ready at full power from the start (Dec 2026) */ u.cds = {}; u.items = [null, null, null, null, null, null]; heroStats(u); u.hp = u.maxHp; u.mana = u.maxMana;
      const glow = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.3, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: .55, depthWrite: false })); glow.position.y = .25; glow.renderOrder = 5; u.mesh.add(glow); }
    units.push(u); placeUnit(u); if (def.kay) kaySpawn(u);
    return u;
  }
  function placeUnit(u) {
    const gy = Math.max(heightAt(u.x, u.z), 0);
    u.mesh.position.set(u.x, gy + (u.def.flying ? (u.kind === 'gryphon' ? 10 : 13) + Math.sin(u.anim * 1.1) * .6 : 0) - (u.sink || 0) + (u.hop ? hopY(u) : 0), u.z);
    u.mesh.rotation.y = u.rot;
    u.ring.position.set(u.x, gy + .2, u.z); u.ring.visible = (u.sel || markOn(u)) && !u.hidden && !u.dead && u.mesh.visible;
    if (u.vetS) { u.vetS.position.set(u.x, u.mesh.position.y + (u.def.flying ? 3.2 : 5.6) + (u.def.csize ? u.def.csize * .35 : 0), u.z); u.vetS.visible = !u.dead && !u.hidden && u.mesh.visible; }
  }
  const atk = u => u.militia > 0 ? MILITIA : u.atkC || u.def.attack;
  const armorOf = e => e.type === 'unit' ? (e.militia > 0 ? MILITIA.armor : e.def.armor || 0) + (e.def.siege || e.def.creep ? 0 : PL(e.owner).tech.armor * 2) + (e.heroArmor || 0) + (e.auraArmor || 0) : (e.def.armor || 0) + (PL(e.owner).tech.fort || 0) * FORT.armor + (e.def.wall ? WALL_TIER[PL(e.owner).tech.wall || 0].armor : 0);
  const pas = (u, m) => { if (!u.ab) return 0; for (const id of u.def.abilities) if ((ABILITIES[id].mech || id) === m && u.ab[id]) return u.ab[id]; return 0; };
  const spd = u => (u.def.speed + (u.speedBonus || 0)) * (u.slowT > 0 ? .5 : 1) * (1 + (u.msB || 0)) * (u.invisT > 0 ? 1.4 : 1);
  function heroStats(u) {
    const d = u.def, g = d.grow, L = u.level - 1, it = u.items.filter(Boolean).map(k => ITEMS[k]), sum = f => it.reduce((a, i) => a + (i[f] || 0), 0);
    const av = u.avatarT > 0 ? 1 : 0, frac = u.maxHp ? u.hp / u.maxHp : 1;
    u.maxHp = Math.round(d.hp + g.hp * L + sum('hp') + av * 500); u.hp = Math.min(u.maxHp, Math.max(1, frac * u.maxHp));
    u.maxMana = Math.round(d.mana + g.mana * L);
    const add = g.dmg * L + sum('dmg') + av * 20;
    u.atkC = { ...d.attack, dmg: [Math.round(d.attack.dmg[0] + add), Math.round(d.attack.dmg[1] + add)] };
    u.heroArmor = g.armor * L + sum('armor') + av * 5;
    u.speedBonus = sum('speed');
    if (u.rig) u.mesh.scale.setScalar(av ? 1.35 : 1);
  }
  const canHit = (a, t) => !(t.type === 'unit' && t.def.flying) || (a.missile && !a.ground);

  /* ---------- buildings ---------- */
  function addBuilding(kind, x, z, done, owner = 0, seg) {
    const def = BUILDINGS[kind], pl = PL(owner);
    if (def.wall) return addWall(kind, seg || [x - 2, z, x + 2, z], done, owner);
    const b = { id: nextId++, type: 'building', kind, def, owner, x, z, size: def.size, hp: done ? fortHp(def, owner) : def.hp * .1, maxHp: fortHp(def, owner), progress: done ? 1 : 0, done, queue: [], rally: null, builders: new Set(), sel: false, stageIdx: -1, cd: 0, lastHit: -99, seen: owner === 0 };
    setModel(b);
    b.ring = makeRing(def.size / 2 + 1, true, owner); b.ring.position.set(x, heightAt(x, z) + .25, z); scene.add(b.ring);
    grid.stampRect(x, z, def.size, 2);
    buildings.push(b);
    if (done) pl.popCap = Math.min(POP_MAX, pl.popCap + (def.pop || 0));
    else setStage(b, 0);
    for (const u of units) if (!u.def.flying && !u.dead && !grid.isWalkable(u.x, u.z)) { const f = grid.nearestFree(u.x, u.z, 14); if (f) { u.x = f.x; u.z = f.z; } }
    return b;
  }
  function setModel(b) {
    if (b.def.wall) return wallModel(b);
    const def = b.def, col = PL(b.owner).color;
    if (b.final) { scene.remove(b.final); scene.remove(b.decor); }
    b.final = makeFinal(b.kind, b.owner);
    b.final.position.set(b.x, heightAt(b.x, b.z), b.z); scene.add(b.final); b.final.visible = b.done;
    const dec = decorate(THREE, { kind: def.base || b.kind, size: def.size, height: b.final.userData.height, team: col, patch: m => fow.patch(m) });
    b.decor = dec.group; b.smoke = dec.smoke; b.decor.position.copy(b.final.position); b.decor.visible = b.done; scene.add(b.decor);
  }
  /* the finished look of a building (also used for the command-card icons) */
  function makeFinal(kind, owner) {
    const def = BUILDINGS[kind], col = PL(owner).color, b = { kind, owner };
    if (def.wall) { const g = new THREE.Group(), race = PL(owner).race || 'human'; for (const s of [-1, 1]) { const m = wallMesh(THREE, { race, tier: 0, len: WALL_LEN, gate: def.gate && s > 0, endPost: s > 0, hex: PL(owner).hex, patch: m => fow.patch(m) }); m.position.x = s * WALL_LEN / 2; m.rotation.y = s > 0 ? 0 : 0; g.add(m); } g.scale.setScalar(1.6); g.userData.height = 6; return g; }
    const mdl = Array.isArray(def.model) ? def.model[Math.floor(Math.random() * def.model.length)] : def.model;
    b.final = (def.orc || def.demon || def.elf) ? (() => { const w = new THREE.Group(), o = (def.demon ? makeDemonBuilding : def.elf ? makeElfBuilding : makeOrcBuilding)(THREE, def.base || b.kind, def.size, PL(b.owner).hex, m => fow.patch(m)); if (def.up) o.scale.multiplyScalar(1.12); w.add(o); w.userData.height = o.userData.height; return w; })() : model(THREE, `${col}/building_${mdl}_${col}`, def.size * BUILDING_FIT);
    if (def.corners) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const t = model(THREE, `${col}/building_tower_A_${col}`, def.size * .3); t.position.set(sx * def.size * .42, 0, sz * def.size * .42); b.final.add(t); }
    if (kind === 'house2') {   // big house: two houses joined into one homestead
      b.final = new THREE.Group(); const A = model(THREE, `${col}/building_home_A_${col}`, def.size * .78), B = model(THREE, `${col}/building_home_B_${col}`, def.size * .62);
      A.position.set(-def.size * .2, 0, -def.size * .08); B.position.set(def.size * .3, 0, def.size * .18); B.rotation.y = -Math.PI / 2; b.final.add(A, B); b.final.userData.height = Math.max(A.userData.height, B.userData.height);
    }
    if (def.up) upgradeMarks(b);
    return b.final;
  }
  /* an upgraded house / barracks: team banners on poles at two corners and a stone footing, so Lv2 reads at a glance */
  function upgradeMarks(b) {
    const def = BUILDINGS[b.kind], s = def.size, h = (b.final.userData.height || s) , hex = PL(b.owner).hex;
    const pole = new THREE.MeshStandardMaterial({ color: '#5a4030', roughness: .8 }), cloth = new THREE.MeshStandardMaterial({ color: hex, roughness: .7, side: THREE.DoubleSide }), gold = new THREE.MeshStandardMaterial({ color: '#d8b04a', metalness: .6, roughness: .35 });
    [pole, cloth, gold].forEach(m => fow.patch(m));
    const H = Math.max(6, h * .75);
    for (const sx of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(sx * s * .46, 0, s * .46);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, H, 6), pole); p.position.y = H / 2; g.add(p);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6, 1, 3), cloth); f.position.set(.95, H - 1.5, 0); g.add(f);
      const k = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), gold); k.position.y = H + .2; g.add(k);
      b.final.add(g);
    }
    const stone = new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: .95 }); fow.patch(stone);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, .5, s * 1.02), stone); foot.position.y = .1; foot.receiveShadow = true; b.final.add(foot);
    if (def.orc || def.demon || def.elf) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.9, 0), new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: .9, roughness: .3 }));
      gem.position.y = h * 1.12 + 1.2; b.final.add(gem);
      const ringM = new THREE.MeshStandardMaterial({ color: '#d8b04a', metalness: .7, roughness: .3 }); fow.patch(ringM);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.3, .12, 6, 20), ringM); halo.rotation.x = Math.PI / 2; halo.position.y = gem.position.y; b.final.add(halo);
    }
  }
  function setStage(b, i) {
    if (b.def.wall) { b.final.scale.y = .12 + .88 * b.progress; return; }
    if (b.stageIdx === i) return;
    if (b.stage) scene.remove(b.stage);
    b.stage = model(THREE, STAGES[i], b.size * .95); b.stage.position.set(b.x, heightAt(b.x, b.z), b.z); scene.add(b.stage);
    b.stageIdx = i;
  }
  function finish(b) {
    { const st = PL(b.owner) && PL(b.owner).st; if (st && !b.def.wall) st.built++; }
    b.done = true; b.progress = 1; b.hp = Math.max(b.hp, b.maxHp * .99); b.hp = b.maxHp;
    if (b.stage) { scene.remove(b.stage); b.stage = null; }
    b.final.visible = true; b.decor.visible = true;
    const pl = PL(b.owner); pl.popCap = Math.min(POP_MAX, pl.popCap + (b.def.pop || 0));
    if (b.owner === 0) { toast('สร้างเสร็จ: ' + b.def.name); onSound && onSound('done'); }
    if (!b.def.wall) fxe('built', b.x, b.z, { size: b.size, owner: b.owner });
    const was = [...b.builders];
    for (const u of b.builders) if (u.state === 'building') { u.state = 'idle'; }
    b.builders.clear();
    if (b.def.wall) { b.final.scale.y = 1; if (b.def.gate) b.gateK = 0; nextWall(was, b); }
  }
  function removeBuilding(b, destroyed) {
    scene.remove(b.final); scene.remove(b.decor); if (b.stage) scene.remove(b.stage); scene.remove(b.ring);
    if (b.def.wall) { unstampWall(b); for (const u of units) if (u.target === b || (u.blockedT && Math.hypot(u.x - b.x, u.z - b.z) < 30)) u.blockedT = 0; } else grid.stampRect(b.x, b.z, b.size, 0);
    const pl = PL(b.owner);
    if (b.done) pl.popCap -= b.def.pop || 0;
    for (const q of b.queue) pl.popUsed -= UNITS[q.kind].pop || 0;
    buildings.splice(buildings.indexOf(b), 1);
    b.dead = true;
    if (destroyed) {
      snd(b.size >= 14 ? 'big' : 'explode', b.x, b.z);
      if (b.def.wall) { burst(b.x, b.z, '#b4a890', 3); checkEnd(); return; }
      const r = model(THREE, 'neutral/building_destroyed', b.size * .9); r.position.set(b.x, heightAt(b.x, b.z), b.z); r.visible = b.final.visible || b.seen; scene.add(r); rubble.push({ mesh: r, t: 60 });
    }
    checkEnd();
  }

  /* ---------- walls (Dec 2026): free-hand lines of short rotated segments, gates, towers set into the line ---------- */
  let wallGroup = 1;
  const TOWER_KINDS = new Set(Object.values(RACE_KIT).map(k => k.tower));
  const wallTeam = o => PL(o).team || (o + 1);
  function stampWall(b) { const [x1, z1, x2, z2] = b.seg; grid.stampSeg(x1, z1, x2, z2, b.def.gate ? 6 : 5, wallTeam(b.owner)); }
  function unstampWall(b) {
    const [x1, z1, x2, z2] = b.seg; grid.stampSeg(x1, z1, x2, z2, 0);
    for (const o of buildings) if (o !== b && o.def.wall && !o.dead && Math.hypot(o.x - b.x, o.z - b.z) < 8) stampWall(o);   // neighbours that shared cells keep their seal
  }
  function addWall(kind, seg, done, owner = 0, o = {}) {
    const def = BUILDINGS[kind], pl = PL(owner), [x1, z1, x2, z2] = seg;
    const b = { id: nextId++, type: 'building', kind, def, owner, x: (x1 + x2) / 2, z: (z1 + z2) / 2, size: def.size, seg: seg.slice(), len: Math.hypot(x2 - x1, z2 - z1), ang: Math.atan2(-(z2 - z1), x2 - x1),
      endPost: !!o.endPost, group: o.group || 0, hp: done ? fortHp(def, owner) : def.hp * .1, maxHp: fortHp(def, owner), progress: done ? 1 : 0, done, queue: [], rally: null, builders: new Set(), sel: false, stageIdx: -1, cd: 0, lastHit: -99, seen: owner === 0, gateK: 0 };
    wallModel(b);
    b.ring = makeRing(b.len / 2 + .6, false, owner); b.ring.position.set(b.x, heightAt(b.x, b.z) + .25, b.z); scene.add(b.ring);
    stampWall(b);
    buildings.push(b);
    if (!done) setStage(b, 0);
    for (const u of units) if (!u.def.flying && !u.dead && !grid.isWalkable(u.x, u.z) && !(b.def.gate)) { const f = grid.nearestFree(u.x, u.z, 8); if (f) { u.x = f.x; u.z = f.z; } }
    return b;
  }
  function wallModel(b) {
    const vis = b.final ? b.final.visible : b.owner === 0, sy = b.final ? b.final.scale.y : 1;
    if (b.final) scene.remove(b.final); if (b.decor) scene.remove(b.decor);
    const pl = PL(b.owner);
    b.final = wallMesh(THREE, { race: pl.race || 'human', tier: pl.tech.wall || 0, len: b.len, gate: !!b.def.gate, endPost: b.endPost, hex: pl.hex, patch: m => fow.patch(m) });
    const y = Math.min(heightAt(b.seg[0], b.seg[1]), heightAt(b.seg[2], b.seg[3]), heightAt(b.x, b.z));
    b.final.position.set(b.x, y, b.z); b.final.rotation.y = b.ang; b.final.scale.y = b.done ? 1 : sy; b.final.visible = vis;
    b.decor = new THREE.Group(); b.smoke = null; b.tierSeen = pl.tech.wall || 0;
    scene.add(b.final);
    if (b.def.gate) setDoor(b.final, b.gateK || 0);
  }
  /* builders who finish a segment walk on to the nearest unfinished one of the same line */
  function nextWall(us, b) {
    for (const u of us) {
      if (u.dead || !u.def.worker) continue;
      let best = null, bd = 1e9;
      for (const o of buildings) if (o.def.wall && !o.done && o.owner === u.owner && (o.group === b.group || Math.hypot(o.x - b.x, o.z - b.z) < 12)) { const d = Math.hypot(o.x - u.x, o.z - u.z) + o.builders.size * 6; if (d < bd) { bd = d; best = o; } }
      if (best) build(u, best);
    }
  }
  /* gates swing open for their own side and shut when an enemy is close */
  function gateTick(b, dt) {
    b.gateT = (b.gateT || 0) - dt;
    if (b.gateT <= 0) { b.gateT = .25; let mine = false, foe = false;
      for (const u of units) { if (u.dead || u.def.flying) continue; const d = Math.hypot(u.x - b.x, u.z - b.z); if (d > 9) continue; if (enemy(b.owner, u.owner)) { if (d < 7) foe = true; } else if (u.owner !== NEU) mine = true; }
      b.gateWant = mine && !foe ? 1 : 0; }
    const k = b.gateK || 0, w = b.gateWant || 0; if (k !== w) { b.gateK = w > k ? Math.min(1, k + dt * 2.5) : Math.max(0, k - dt * 2.5); setDoor(b.final, b.gateK); }
  }
  /* resample a dragged path into segments of WALL_LEN; ok = free ground (own walls may be touched) and explored */
  function planWall(pts, owner = 0) {
    const P = []; for (const p of pts) { const q = Array.isArray(p) ? { x: p[0], z: p[1] } : p; if (!P.length || Math.hypot(q.x - P[P.length - 1].x, q.z - P[P.length - 1].z) > .5) P.push(q); }
    if (P.length < 2) return [];
    let total = 0; for (let i = 1; i < P.length; i++) total += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
    const closed = total > 18 && Math.hypot(P[0].x - P[P.length - 1].x, P[0].z - P[P.length - 1].z) < 7;
    if (closed) P.push({ x: P[0].x, z: P[0].z });
    const out = []; let cur = { ...P[0] }, i = 1;
    while (i < P.length) {
      let need = WALL_LEN, x = cur.x, z = cur.z, k = i, nx = null;
      while (k < P.length) { const d = Math.hypot(P[k].x - x, P[k].z - z); if (d >= need) { const t = need / d; nx = { x: x + (P[k].x - x) * t, z: z + (P[k].z - z) * t }; break; } need -= d; x = P[k].x; z = P[k].z; k++; }
      if (!nx) { const last = P[P.length - 1], d = Math.hypot(last.x - cur.x, last.z - cur.z); if (d >= 1.6) out.push({ x1: cur.x, z1: cur.z, x2: last.x, z2: last.z }); else if (out.length) { out[out.length - 1].x2 = last.x; out[out.length - 1].z2 = last.z; } break; }
      out.push({ x1: cur.x, z1: cur.z, x2: nx.x, z2: nx.z }); cur = nx; i = k;
    }
    const half = 450;
    for (const s of out) {
      const mx = (s.x1 + s.x2) / 2, mz = (s.z1 + s.z2) / 2;
      let ok = Math.max(Math.abs(s.x1), Math.abs(s.z1), Math.abs(s.x2), Math.abs(s.z2)) < half;
      if (ok) { let bad = false; let fr = 0, all = 0; grid.segCells(s.x1, s.z1, s.x2, s.z2, 1.45, k => { const v = grid.block[k]; all++; if (v === 0 || v === 5 || v === 6) fr++; else if (v !== 1) bad = true; }); if (fr < all * .35) bad = true;   /* trees may stand in the line (they block too); buildings, water and rock may not */ ok = !bad; }
      if (ok) ok = !buildings.some(o => o.def.wall && Math.hypot(o.x - mx, o.z - mz) < 2.4);   // not on top of an existing segment
      if (ok && owner === 0) ok = fow.isExplored(s.x1, s.z1) && fow.isExplored(s.x2, s.z2) && fow.isExplored(mx, mz);
      s.ok = ok;
    }
    return out;
  }
  function placeWall(workers, pts, owner, max = 1e9) {
    owner = owner != null ? owner : (workers[0] ? workers[0].owner : 0);
    const def = BUILDINGS.wall, plan = planWall(pts, owner), pl = PL(owner);
    if (def.tier > tier(owner)) return [];
    const placed = [], group = wallGroup++;
    let broke = false;
    for (let i = 0; i < plan.length; i++) {
      const s = plan[i]; if (!s.ok) continue;
      if (placed.length >= max) break;
      if (pl.gold < def.gold || pl.wood < def.wood) { broke = true; break; }
      pay(def, owner);
      const nextOk = plan[i + 1] && plan[i + 1].ok;
      placed.push(addWall('wall', [s.x1, s.z1, s.x2, s.z2], false, owner, { group, endPost: !nextOk }));
    }
    if (owner === 0) { if (broke) toast(placed.length ? `ทรัพยากรพอสร้างได้ ${placed.length} ท่อน` : (pl.gold < def.gold ? 'ทองไม่พอ' : 'ไม้ไม่พอ')); else if (!placed.length) toast('วางกำแพงตรงนี้ไม่ได้ (ติดต้นไม้ อาคาร หรือน้ำ)'); }
    const ws = workers.filter(u => u.def.worker && !u.dead);
    const todo = placed.slice();
    for (const u of ws) { if (!todo.length) break; let bi = 0, bd = 1e9; todo.forEach((b, j) => { const d = Math.hypot(b.x - u.x, b.z - u.z); if (d < bd) { bd = d; bi = j; } }); build(u, todo[bi]); if (todo.length > 1) todo.splice(bi, 1); }
    return placed;
  }
  /* wall <-> gate */
  function setGate(b) {
    if (!b || !b.def.wall || !b.done) return false;
    const toGate = !b.def.gate, G = BUILDINGS.gate, W = BUILDINGS.wall, pl = PL(b.owner);
    if (toGate) { const c = { gold: G.gold - W.gold, wood: G.wood - W.wood }; if (!canAfford(c, b.owner)) return false; pay(c, b.owner); }
    const f = b.hp / b.maxHp; unstampWall(b); b.kind = toGate ? 'gate' : 'wall'; b.def = toGate ? G : W; b.maxHp = fortHp(b.def, b.owner); b.hp = b.maxHp * f; b.gateK = 0; stampWall(b); wallModel(b);
    if (b.owner === 0) toast(toGate ? 'เปลี่ยนเป็นประตูแล้ว ฝ่ายเราเดินผ่านได้' : 'เปลี่ยนกลับเป็นกำแพงแล้ว');
    return true;
  }
  function demolish(list) {
    for (const b of [].concat(list)) { if (!b || b.dead || !b.def.wall) continue; if (b.done) refund(b.def, .5, b.owner); else refund(b.def, .75, b.owner); removeBuilding(b, false); }
  }
  /* is this spot free for a building? towers may stand on the owner's own wall: the segments under them go */
  function spotFree(kind, x, z, owner = 0) {
    const def = BUILDINGS[kind];
    if (grid.rectFree(x, z, def.size)) return { walls: [] };
    if (!TOWER_KINDS.has(kind)) return null;
    const h = def.size / 2 + 1.2, walls = buildings.filter(o => o.def.wall && o.owner === owner && (() => { const [x1, z1, x2, z2] = o.seg, dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz))); return Math.max(Math.abs(x1 + dx * t - x), Math.abs(z1 + dz * t - z)) < h; })());
    if (!walls.length) return null;
    for (const w of walls) { const [x1, z1, x2, z2] = w.seg; grid.stampSeg(x1, z1, x2, z2, 0); }
    const ok = grid.rectFree(x, z, def.size);
    for (const w of walls) stampWall(w);
    const hb = def.size / 2 + .5;
    return ok ? { walls: walls.filter(w => Math.abs(w.x - x) < hb && Math.abs(w.z - z) < hb), keep: walls.filter(w => !(Math.abs(w.x - x) < hb && Math.abs(w.z - z) < hb)) } : null;
  }

  /* ---------- costs ---------- */
  function canAfford(def, owner = 0, warn = true) {
    const p = PL(owner);
    if (p.gold < def.gold) { warn && owner === 0 && toast('ทองไม่พอ'); return false; }
    if (p.wood < (def.wood || 0)) { warn && owner === 0 && toast('ไม้ไม่พอ'); return false; }
    return true;
  }
  const pay = (def, o) => { PL(o).gold -= def.gold; PL(o).wood -= def.wood || 0; };
  const refund = (def, f, o) => { PL(o).gold += Math.floor(def.gold * f); PL(o).wood += Math.floor((def.wood || 0) * f); };

  /* ---------- paths ---------- */
  const pathQ = [];
  function goTo(u, goal, state) {
    u.goal = goal; if (state) u.state = state; u.path = null; u.waiting = true;
    if (u.def.flying) { u.path = [{ x: goal.x, z: goal.z }]; u.waiting = false; return; }
    if (!pathQ.includes(u)) pathQ.push(u);
  }
  function processPaths() {
    const t0 = performance.now();
    while (pathQ.length && performance.now() - t0 < 6) {
      const u = pathQ.shift(); if (!u.goal || u.dead) continue;
      u.path = grid.findPath(u.x, u.z, u.goal, u.goal.near ? 12000 : 60000, PL(u.owner).team || 0) || []; { const e = u.path[u.path.length - 1], gx = u.goal.x, gz = u.goal.z, gr = (u.goal.half || 0) + (u.goal.r || 0) + (u.goal.near ? 2 : 6); if (!u.def.flying && e && Math.hypot(e.x - gx, e.z - gz) > gr) u.blockedT = T + 6; else u.blockedT = 0; } u.waiting = false;
    }
  }
  function reached(u, g) {
    if (g.half != null) { const dx = Math.max(0, Math.abs(u.x - g.x) - g.half), dz = Math.max(0, Math.abs(u.z - g.z) - g.half); return Math.hypot(dx, dz) <= (g.pad != null ? g.pad : 2); }
    return Math.hypot(u.x - g.x, u.z - g.z) <= (g.r || 1.2) + .6;
  }
  function step(u, dt) {
    if (u.waiting) return 'go';
    if (reached(u, u.goal)) return 'arrived';
    if (!u.path || !u.path.length) return 'stuck';
    const p = u.path[0], dx = p.x - u.x, dz = p.z - u.z, d = Math.hypot(dx, dz);
    const sp = spd(u) * dt;
    const nx = d <= sp ? p.x : u.x + dx / d * sp, nz = d <= sp ? p.z : u.z + dz / d * sp;
    if (!u.def.flying && grid.wallAt(nx, nz, PL(u.owner).team || 0) && !grid.wallAt(u.x, u.z, PL(u.owner).team || 0)) { u.path = []; return 'stuck'; }   /* walls are solid even when a path cuts a corner */
    if (d <= sp) { u.x = p.x; u.z = p.z; u.path.shift(); }
    else { u.x = nx; u.z = nz; }
    face(u, Math.atan2(dx, dz), dt);
    return 'go';
  }
  function face(u, want, dt) { let dr = want - u.rot; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); u.rot += dr * Math.min(1, dt * 12); }

  /* ---------- resources ---------- */
  const goalFor = res => res.type === 'mine' ? { x: res.x, z: res.z, half: res.size / 2 } : { x: res.x, z: res.z, r: 3.4 };
  function dropFor(u, type) {
    let best = null, bd = 1e9;
    for (const b of buildings) if (b.owner === u.owner && b.done && b.def.drop && b.def.drop.includes(type)) { const d = Math.hypot(b.x - u.x, b.z - u.z); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  function gather(u, res) {
    if (!u.def.worker || u.dead) return;
    if (res.type === 'tree' && res.wood <= 0) res = grid.nearestTree(res.x, res.z, 30);
    if (!res || (res.type === 'mine' && res.gold <= 0)) { u.state = 'idle'; return; }
    u.res = res; leaveBuild(u); u.target = null;
    if (u.carry && u.carry.type !== (res.type === 'mine' ? 'gold' : 'wood')) u.carry = null;
    if (u.carry && u.carry.amt >= CARRY) return returnCargo(u);
    goTo(u, goalFor(res), 'toRes');
  }
  function returnCargo(u) {
    if (!u.carry) { u.state = 'idle'; return; }
    const d = dropFor(u, u.carry.type);
    if (!d) { if (u.owner === 0) toast('ไม่มีอาคารรับของ: สร้างศาลากลางหรือโรงเลื่อย'); u.state = 'idle'; return; }
    u.drop = d; goTo(u, { x: d.x, z: d.z, half: d.size / 2 }, 'toDrop');
  }
  function exhaustMine(m) {
    m.gold = 0; scene.remove(m.mesh);
    m.mesh = model(THREE, 'neutral/building_destroyed', m.size); m.mesh.position.set(m.x, heightAt(m.x, m.z), m.z); scene.add(m.mesh);
    toast('เหมืองทองแห่งหนึ่งหมดแล้ว');
  }

  /* ---------- building / repair orders ---------- */
  function leaveBuild(u) { if (u.site) { u.site.builders.delete(u); u.site = null; } }
  function build(u, b) { if (!u.def.worker || b.done || u.dead) return; leaveBuild(u); u.site = b; u.res = null; u.target = null; goTo(u, { x: b.x, z: b.z, half: b.size / 2 }, 'toBuild'); }
  function repair(u, b) { if (!u.def.worker || !b.done || b.hp >= b.maxHp || u.dead) return; leaveBuild(u); u.site = b; u.res = null; u.target = null; goTo(u, { x: b.x, z: b.z, half: b.size / 2 }, 'toRepair'); }
  function place(kind, x, z, workers, owner) {
    const def = BUILDINGS[kind];
    owner = owner != null ? owner : (workers[0] ? workers[0].owner : 0);
    if (def.tier > tier(owner)) { if (owner === 0) toast(`ต้องยกระดับศาลากลางเป็น Tier ${def.tier} ก่อน`); return null; }
    if (!canAfford(def, owner)) return null;
    const clear = spotFree(kind, x, z, owner); if (!clear) { if (owner === 0) toast('วางตรงนี้ไม่ได้'); return null; }
    pay(def, owner);
    for (const w of clear.walls) removeBuilding(w, false);
    if (clear.keep) for (const w of clear.keep) { const [x1, z1, x2, z2] = w.seg; grid.stampSeg(x1, z1, x2, z2, 0); }
    const b = addBuilding(kind, x, z, false, owner);
    if (clear.keep) for (const o of clear.keep) stampWall(o);
    const w = workers.filter(u => u.def.worker && !u.dead).sort((a, c) => Math.hypot(a.x - x, a.z - z) - Math.hypot(c.x - x, c.z - z))[0];
    if (w) build(w, b);
    return b;
  }
  function cancel(b) {
    if (b.upgrading) { refund(b.upgrading, 1, b.owner); b.upgrading = null; return; }
    if (b.researching) { refund(b.researching, 1, b.owner); b.researching = null; return; }
    if (b.done) { if (b.queue.length) cancelQueue(b, b.queue.length - 1); return; }
    refund(b.def, .75, b.owner); for (const u of b.builders) { u.state = 'idle'; u.site = null; }
    removeBuilding(b, false); if (b.owner === 0) toast('ยกเลิกการสร้าง คืนเงิน 75%');
  }
  function train(b, kind) {
    const def = UNITS[kind], pl = PL(b.owner);
    if (!b.done || b.upgrading || b.researching) return false;
    const warn = b.owner === 0;
    if (def.tier && def.tier > tier(b.owner)) { warn && toast(`ต้องยกระดับเป็น Tier ${def.tier} ก่อน`); return false; }
    if (def.req && !hasDone(b.owner, def.req)) { warn && toast('ต้องมี' + BUILDINGS[def.req].name + 'ก่อน'); return false; }
    const qMax = b.def.queueMax || 5; if (b.queue.length >= qMax) { warn && toast(`คิวเต็มแล้ว (สูงสุด ${qMax})`); return false; }
    if (def.hero) { if (hasHero(b.owner, kind)) { warn && toast('มีฮีโร่ตัวนี้แล้ว'); return false; } if (heroCount(b.owner) >= Math.max(1, tier(b.owner))) { warn && toast(`มีฮีโร่ได้ ${Math.max(1, tier(b.owner))} ตัวใน Tier นี้`); return false; } }
    if (pl.popUsed + (def.pop || 0) > pl.popCap) { warn && toast(pl.popCap >= POP_MAX ? 'ประชากรเต็มเพดานแล้ว' : 'ประชากรเต็ม: สร้างบ้านเพิ่ม'); return false; }
    if (!canAfford(def, b.owner, warn)) return false;
    pay(def, b.owner); pl.popUsed += def.pop || 0;
    b.queue.push({ kind, t: 0, total: def.time });
    return true;
  }
  function cancelQueue(b, i) { const q = b.queue[i]; if (!q) return; b.queue.splice(i, 1); refund(q.revive ? q : UNITS[q.kind], 1, b.owner); PL(b.owner).popUsed -= UNITS[q.kind].pop || 0; if (q.revive) PL(b.owner).fallen.push(q.revive); }
  function upgrade(b, idx = 0) {
    const up = b.def.upgrades && b.def.upgrades[idx]; if (!up || !b.done || b.upgrading || b.researching || b.queue.length) return false;
    const warn = b.owner === 0;
    if (up.tier && up.tier > tier(b.owner)) { warn && toast(`ต้องยกระดับเป็น Tier ${up.tier} ก่อน`); return false; }
    if (up.req && !hasDone(b.owner, up.req)) { warn && toast('ต้องมี' + BUILDINGS[up.req].name + 'ก่อน'); return false; }
    if (!canAfford(up, b.owner, b.owner === 0)) return false;
    pay(up, b.owner); b.upgrading = { ...up, t: 0 }; return true;
  }
  function research(b, idx) {
    const r = b.def.research && b.def.research[idx]; if (!r || !b.done || b.upgrading || b.researching || b.queue.length) return false;
    const pl = PL(b.owner), lvl = pl.tech[r.id] || 0, L = r.levels[lvl], warn = b.owner === 0;
    if (!L) return false;
    if (L.tier && L.tier > tier(b.owner)) { warn && toast(`ต้องยกระดับเป็น Tier ${L.tier} ก่อน`); return false; }
    if (buildings.some(o => o.owner === b.owner && o.researching && o.researching.id === r.id)) return false;
    if (!canAfford(L, b.owner, warn)) return false;
    pay(L, b.owner); b.researching = { id: r.id, name: r.name, lvl: lvl + 1, gold: L.gold, wood: L.wood, time: L.time, t: 0 }; return true;
  }
  function spawnFrom(b, kind) {
    { const st = PL(b.owner).st; if (st) st.trained++; }
    const tgt = b.rally || { x: b.x, z: b.z + b.size };
    const ang = Math.atan2(tgt.z - b.z, tgt.x - b.x), d = b.size / 2 + 2.5;
    const f = grid.nearestFree(b.x + Math.cos(ang) * d, b.z + Math.sin(ang) * d, 10) || { x: b.x, z: b.z + d };
    PL(b.owner).popUsed -= UNITS[kind].pop || 0;
    const u = spawnUnit(kind, f.x, f.z, b.owner); fxe('trained', f.x, f.z, { owner: b.owner });
    if (b.rally) { if (b.rally.res && u.def.worker) gather(u, b.rally.res); else if (u.def.worker) moveTo([u], b.rally.x, b.rally.z); else attackMove([u], b.rally.x, b.rally.z); }
    return u;
  }
  function reviveHero(b, h) {
    const f = grid.nearestFree(b.x, b.z + b.size / 2 + 3, 10) || { x: b.x, z: b.z + b.size };
    PL(b.owner).popUsed -= h.def.pop;
    Object.assign(h, { dead: false, deadT: 0, sink: 0, state: 'idle', x: f.x, z: f.z, path: [], target: null, cast: null, swingT: null, slowT: 0, stunT: 0, invulT: 0, avatarT: 0, revivable: false });
    heroStats(h); h.hp = h.maxHp; h.mana = h.maxMana;
    if (!units.includes(h)) { units.push(h); scene.add(h.mesh); scene.add(h.ring); }
    PL(b.owner).popUsed += h.def.pop;
    if (h.rig) { h.rig.mixer.stopAllAction(); h.rig.play('Idle_Loop'); }
    burst(h.x, h.z, '#f2c14e', 3); if (b.owner === 0) toast(`${h.def.name} ฟื้นคืนชีพแล้ว`);
    if (b.rally) attackMove([h], b.rally.x, b.rally.z);
  }
  function callToArms(hall) {
    let n = 0;
    for (const u of units) if (u.owner === hall.owner && u.def.worker && !u.dead && Math.hypot(u.x - hall.x, u.z - hall.z) < 90) {
      u.militia = MILITIA.time; u.prevRes = u.res; leaveBuild(u); u.res = null; if (u.hidden) { u.hidden = false; u.mesh.visible = true; }
      if (u.carry) u.carry = null; u.state = 'idle'; u.tool && (u.tool.visible = true); n++;
    }
    if (hall.owner === 0) toast(n ? `ระฆังดัง! ชาวนา ${n} คนจับอาวุธ (${MILITIA.time} วิ)` : 'ไม่มีชาวนาอยู่ใกล้ศาลากลาง');
  }

  /* ---------- combat ---------- */
  function edgeDist(u, t) {
    if (t.type === 'building') { const h = t.size / 2, dx = Math.max(0, Math.abs(u.x - t.x) - h), dz = Math.max(0, Math.abs(u.z - t.z) - h); return Math.hypot(dx, dz) - u.def.radius; }
    return Math.hypot(u.x - t.x, u.z - t.z) - u.def.radius - t.def.radius;
  }
  function visibleTo(owner, e) { return owner !== 0 || e.owner === 0 || (e.type === 'building' ? e.seen : fow.isVisible(e.x, e.z)); }
  function findEnemy(u, radius) {
    let best = null, bd = 1e9;
    for (const e of units) {
      if (e.dead || e.hidden || e.invisT > 0 || !enemy(u.owner, e.owner) || !canHit(atk(u) || {}, e)) continue;
      const d = Math.hypot(e.x - u.x, e.z - u.z); if (d > radius) continue;
      const w = d - (e.def.attack ? 6 : 0);   // prefer fighters
      if (w < bd && visibleTo(u.owner, e)) { bd = w; best = e; }
    }
    if (best) return best;
    const walls = (u.blockedT || 0) > T;   // walls only draw units that cannot path past them
    for (const b of buildings) { if (!enemy(u.owner, b.owner) || (b.def.wall && !walls)) continue; const d = Math.hypot(b.x - u.x, b.z - u.z) - b.size / 2; if (d < radius && d < bd && visibleTo(u.owner, b)) { bd = d; best = b; } }
    if (best && best.def && best.def.wall) u.wallAuto = best;
    return best;
  }
  function attack(list, target) {
    for (const u of list) {
      if (u.type !== 'unit' || u.dead || !atk(u) || !enemy(u.owner, target.owner) || !canHit(atk(u), target)) continue;
      leaveBuild(u); u.res = null; u.target = target; u.after = 'idle'; u.state = 'attack'; u.chaseT = 0; u.path = []; u.waiting = false;
    }
  }
  function attackMove(list, x, z) {
    const us = list.filter(u => u.type === 'unit' && !u.dead); if (!us.length) return;
    formation(us, x, z, (u, gx, gz) => { leaveBuild(u); u.res = null; u.target = null; u.amove = { x: gx, z: gz }; goTo(u, { x: gx, z: gz, r: 1.6 }, 'amove'); });
  }
  function patrol(list, x, z) {
    const us = list.filter(u => u.type === 'unit' && !u.dead && atk(u)); if (!us.length) return;
    formation(us, x, z, (u, gx, gz) => { leaveBuild(u); u.res = null; u.target = null; u.patrol = [{ x: u.x, z: u.z }, { x: gx, z: gz }]; u.pi = 1; u.amove = u.patrol[1]; goTo(u, { x: gx, z: gz, r: 1.6 }, 'patrol'); });
  }
  function hold(list) { for (const u of list) if (u.type === 'unit' && !u.dead) { leaveBuild(u); u.res = null; u.target = null; u.state = 'hold'; u.path = []; } }
  function formation(us, x, z, fn) {
    const cols = Math.ceil(Math.sqrt(us.length)), sp = 3.6;
    us.forEach((u, i) => fn(u, x + (i % cols - (cols - 1) / 2) * sp, z + (Math.floor(i / cols) - (cols - 1) / 2) * sp));
  }
  const lastAlertO = {};
  function damage(t, amt, src) {
    if (t.dead || t.invulT > 0) return;
    if (t.camp && src && src.owner != null) for (const c of units) if (c.camp === t.camp && !c.dead && !c.leash && c.state !== 'attack' && enemy(c.owner, src.owner)) { c.target = src; c.after = 'idle'; c.state = 'attack'; c.chaseT = 0; }
    if (src && src.def && src.def.passive === 'warblood' && src.maxHp) amt *= 1 + .3 * (1 - src.hp / src.maxHp);
    if (src && src.weakT > 0) amt *= .7;
    if (src && src.vet) amt *= 1 + .1 * src.vet;
    if (src && src.def && src.def.passive === 'backstab' && t.type === 'unit' && (src.x - t.x) * Math.sin(t.rot || 0) + (src.z - t.z) * Math.cos(t.rot || 0) < 0) amt *= 1.25;
    let real = Math.max(1, Math.round(amt * (1 - armorCut(armorOf(t))) * (t.redT > 0 ? 1 - t.redK : 1)));
    if (t.shieldHp > 0) { const a = Math.min(real, t.shieldHp); t.shieldHp -= a; real -= a; if (real <= 0) return; }
    t.hp -= real; t.lastHit = T; if (t.undyT > 0 && t.hp < 1) t.hp = 1;
    { const sx = src && src.x != null ? src.x : t.x + Math.random() - .5, sz = src && src.z != null ? src.z : t.z + Math.random() - .5; goreHit(t, sx, sz, real); EV.push(['g', t.id, Math.round(sx), Math.round(sz), real]); }
    if (src && src.vampT > 0 && !src.dead) src.hp = Math.min(src.maxHp, src.hp + real * .4);
    if (t.def.passive === 'ironhide' && t.hp > 0 && t.hp < t.maxHp * .3 && T - (t.ihT == null ? -99 : t.ihT) > 60) { t.ihT = T; t.shieldHp = Math.round(t.maxHp * .15); vx('shieldP', t.id); snd('mx:shield', t.x, t.z); }
    if (t.def.kay && real > 25 && T - (t.voxT || -9) > 2.5) { t.voxT = T; snd('mx:vx_' + VOX(t.def) + '_hurt', t.x, t.z); }
    if (src && t.type === 'unit' && !t.dead && src.owner != null) {
      // fight back if idle, or if a soldier on hold/amove with nothing better to do
      const a = atk(t);
      if (a && (t.state === 'idle' || ((t.state === 'amove' || t.state === 'patrol') && !t.target)) && !(t.def.worker && !t.militia && src.type === 'unit' && src.def.attack && src.def.attack.range > 5)) { t.after = t.state === 'idle' ? 'idle' : t.state; t.target = src; t.state = 'attack'; t.chaseT = 0; }
    }
    if (src && onAlert && !PL(t.owner).ai && !PL(t.owner).neutral && enemy(src.owner, t.owner)) { const k = 'al' + t.owner; if (T - (lastAlertO[k] || -99) > 10) { lastAlertO[k] = T; onAlert(t.x, t.z, t.type === 'building', t.owner); } }
    if (src) for (const fn of hitListeners) fn(t, src);
    if (t.hp <= 0) kill(t, src);
  }
  const hitListeners = [];
  /* Dec 2026: veterans — a soldier that keeps killing earns stars over its head (3 / 7 / 12 kills): each star +10% damage, +8% health */
  const VET_AT = [3, 7, 12], VET_T = [];
  function vetTex(n) { if (VET_T[n]) return VET_T[n]; const c = document.createElement('canvas'); c.width = 192; c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < n; i++) { const cx = 96 + (i - (n - 1) / 2) * 52, cy = 32; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 11 : 26, a = -Math.PI / 2 + k * Math.PI / 5; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath();
      x.lineWidth = 7; x.strokeStyle = '#3a2408'; x.stroke(); const g = x.createLinearGradient(0, cy - 26, 0, cy + 26); g.addColorStop(0, '#fff6b0'); g.addColorStop(.5, '#ffd23a'); g.addColorStop(1, '#e08a10'); x.fillStyle = g; x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return VET_T[n] = t; }
  function setVet(u, n) { if ((u.vet || 0) === n) return; u.vet = n; if (!u.vetS) { u.vetS = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false })); u.vetS.renderOrder = 9; u.vetS.scale.set(4.2, 1.4, 1); scene.add(u.vetS); } u.vetS.material.map = vetTex(n); u.vetS.material.needsUpdate = true; }
  function addKill(src, e) { if (!src || src.type !== 'unit' || src.dead || src.def.hero || src.def.worker || src.def.creep || e.type !== 'unit') return; src.kills = (src.kills || 0) + 1;
    const n = VET_AT.filter(k => src.kills >= k).length; if (n > (src.vet || 0)) { setVet(src, n); const add = Math.round(src.maxHp * .08); src.maxHp += add; src.hp += add; fxe('vet', src.x, src.z, { n }); snd('level', src.x, src.z); } }
  function kill(e, src) {
    if (e.dead) return;
    if (e.type === 'unit') addKill(src, e);
    { const lo = PL(e.owner), so = src && src.owner != null ? PL(src.owner) : null;
      if (lo && lo.st && !lo.neutral && !(e.type === 'building' && e.def.wall)) e.type === 'building' ? lo.st.lostB++ : lo.st.lost++;
      if (so && so.st && !so.neutral && src.owner !== e.owner && !(e.type === 'building' && e.def.wall)) e.type === 'building' ? so.st.razed++ : so.st.kills++; }
    if (e.type === 'building') { removeBuilding(e, true); return; }
    if (e.def.boss) fxe('boss', e.x, e.z, { k: e.def.bossK });
    if (!(e.def.passive === 'undying' && T - (e.undT == null ? -999 : e.undT) > 90) && !e.def.flying) { gore.death(e.x, e.z, (e.def.radius || 1) * 1.7 + (e.def.hero ? .6 : 0), goreKind(e)); EV.push(['G', Math.round(e.x * 10) / 10, Math.round(e.z * 10) / 10, (e.def.radius || 1) * 1.7, goreKind(e)]); }
    if (e.def.passive === 'undying' && T - (e.undT == null ? -999 : e.undT) > 90) { e.undT = T; e.hp = Math.round(e.maxHp * .25); e.invulT = 1.8; e.riseT = 1.6; e.swingT = null; e.target = null; e.state = 'idle'; e.path = []; if (e.rig) e.rig.play('Skeletons_Death_Resurrect', 1.1, true); vx('rise', e.id); snd('mx:whoomp', e.x, e.z); return; }
    if (pas(e, 'reincarnate') && (e.cds.reincarnate || 0) <= 0) { e.hp = 1; e.cds.reincarnate = ABILITIES.reincarnate.cd; e.rebirthT = 5; e.invulT = 5.2; e.stunT = 5; e.target = null; e.state = 'idle'; e.path = []; if (e.rig) e.rig.play('Death01', 1, true); return; }
    if (src && src.owner != null && enemy(src.owner, e.owner)) reward(e, src);
    if (e.def.hero) { PL(e.owner).fallen.push(e); e.revivable = true; if (e.owner === 0) toast(`ฮีโร่ ${e.def.name} ตายแล้ว — ชุบชีวิตได้ที่แท่นบูชา`); }
    else if (!e.def.creep && !e.def.siege && !e.def.flying && !e.def.summon) grave.push({ kind: e.kind, owner: e.owner, x: e.x, z: e.z, t: T, u: e });
    e.invulT = 0; e.stunT = 0; e.avatarT = 0;
    e.dead = true; e.state = 'dead'; e.deadT = 0; e.sel = false; leaveBuild(e); e.target = null;
    PL(e.owner).popUsed -= e.def.pop || 0;
    if (e.hidden) { e.hidden = false; }
    if (e.cre) e.cre.play('death', 1, true);
    if (e.rig) { e.rig.play('Death01', 1, true); if (e.nug) { e.nug.visible = false; e.log.visible = false; } } if (e.def.kay) snd('mx:vx_' + VOX(e.def) + '_die', e.x, e.z); e.burnT = 0; e.torT = 0; e.redT = 0; e.shieldHp = 0;
    checkEnd();
  }
  /* ---------- heroes: xp, skills, spells, items ---------- */
  function reward(e, src) {
    const pl = PL(src.owner);
    if (e.def.bounty && !pl.neutral) { pl.gold += e.def.bounty; if (src.owner === 0) onGain && onGain('gold', e.def.bounty, e.x, e.z); }
    const xp = e.def.xp || (e.def.hero ? 100 * e.level : (e.def.pop || 1) * 16);
    const hs = units.filter(h => h.def.hero && !h.dead && h.owner != null && !enemy(h.owner, src.owner) && Math.hypot(h.x - e.x, h.z - e.z) < 55);
    for (const h of hs) gainXp(h, xp / hs.length);
    if (e.def.boss) {
      for (const p of players) if (!p.neutral && !enemy(p.id, src.owner)) { p.blessed = true; p.gold += 500; }
      const h = hs.find(h => h.items.includes(null)); if (h) { h.items[h.items.indexOf(null)] = 'crown'; heroStats(h); }
      toast(PL(src.owner).team === PL(0).team ? 'ปราบ' + BOSS_THEME.name + 'ได้! ทั้งทีมได้พรอัสนี (ตีแรง +10%) และทองคนละ 500' : 'ศัตรูปราบอสูรอัสนีได้แล้ว!');
    }
  }
  function gainXp(h, xp) {
    if (h.level >= 10) return;
    h.xp += xp;
    while (h.level < 10 && h.xp >= HERO_XP[h.level]) { h.level++; heroStats(h); fxe('level', h.x, h.z, { owner: h.owner }); h.hp = Math.min(h.maxHp, h.hp + h.def.grow.hp); burst(h.x, h.z, '#f2c14e', 3); if (h.owner === 0) { toast(`${h.def.name} เลเวลอัป! ระดับ ${h.level}`); onSound && onSound('level'); } }
  }
  function canLearn(h, id) {
    const A = ABILITIES[id], lv = h.ab[id];
    if (!h.points || A == null) return false;
    if (A.ult2) return lv < 1 && h.level >= 10;
    if (A.ult) return lv < 1 && h.level >= 6;
    return lv < 3 && h.level >= lv * 2 + 1;
  }
  function learn(h, id) { if (!canLearn(h, id)) return false; h.ab[id]++; h.points--; return true; }
  const abVal = (A, f, lv) => Array.isArray(A[f]) ? A[f][Math.min(lv, A[f].length) - 1] : A[f];
  function cast(h, id, target) {
    const A = ABILITIES[id], lv = h.ab[id];
    if (!h.def.hero || h.dead || !lv || A.target === 'passive') return false;
    const warn = h.owner === 0;
    if (h.silT > 0) { warn && toast('โดนคำสาป ใช้สกิลไม่ได้'); return false; }
    if ((h.cds[id] || 0) > 0) { warn && toast(`${A.name} ยังคูลดาวน์ ${Math.ceil(h.cds[id])} วิ`); return false; }
    if (h.mana < A.mana) { warn && toast('มานาไม่พอ'); return false; }
    if (A.target === 'ally' && (!target || target.type !== 'unit' || target.dead || enemy(target.owner, h.owner) || target.def.siege)) { warn && toast('เลือกพวกเดียวกัน'); return false; }
    if (A.target === 'enemy' && (!target || target.type !== 'unit' || target.dead || !enemy(target.owner, h.owner))) { warn && toast('เลือกศัตรู'); return false; }
    if (A.target === 'self') return doCast(h, id, h);
    leaveBuild(h); h.res = null; h.target = null; h.cast = { id, target }; h.state = 'cast'; h.chaseT = 0; h.path = []; h.waiting = false;
    return true;
  }
  /* ---------- MOBA heroes (ขวานพายุ · นางพญาเพลิง · ราชสีห์เหล็ก): KayKit look, MOBA skills, 3D smoke/light effects ---------- */
  let VX = null; const gy = (x, z) => Math.max(heightAt(x, z), 0), V3 = (x, y, z) => new THREE.Vector3(x, y, z), UB = id => units.find(o => o.id === id);
  const upos = (u, dy = 0) => V3(u.x, gy(u.x, u.z) + dy + hopY(u), u.z), ufol = (id, dy = 0) => { let last = null; return () => { const u = UB(id); if (u) last = upos(u, dy); return last || V3(0, 0, 0); }; };
  function hopY(u) { if (!u.hop) return 0; const k = (performance.now() - u.hop.t0) / 1000 / u.hop.dur; if (k >= 1) { u.hop = null; return 0; } return Math.sin(k * Math.PI) * u.hop.h; }
  const S = 2.6, FIRE = '#ff8a2a', GOLD = '#ffd36a', STORM = '#cfe8ff', SKG = '#9dffb0', PSN = '#7dff5a', PUR = '#b07cff', ROSE = '#ff7ad0', BLOOD = '#ff3a5a', COLS = [STORM, GOLD, FIRE, SKG, PUR, ROSE], CO = c => COLS[c] || STORM;
  const VP = {
    hop: (id, dur, h) => { const u = UB(id); if (u) u.hop = { t0: performance.now(), dur, h }; },
    spin: (id, r) => { const f = ufol(id, 2.2); for (let k = 0; k < 3; k++) VX.after(k * .22, () => { VX.slash(f(), k * 2.1, k % 2 ? '#ffffff' : STORM, { r: r * .8, arc: 6.2, th: .35, dur: .3 }); VX.sparks(f(), STORM, { n: 8, speed: 9 }); }); VX.wave(upos(UB(id) || { x: 0, z: 0 }), STORM, { r, dur: .5, dc: '#a89a80' }); },
    slamAt: (x, z, r, c) => { const g = V3(x, gy(x, z), z), col = CO(c); VX.wave(g, col, { r, dur: .6, dc: '#a89a80', nd: 14 }); VX.pillar(g, col, { r: r * .25, h: 14, dur: .6 }); VX.debris(g, '#8a7a64', { n: 14, size: .55 }); VX.puff(g, '#9a8a74', { n: 16, size: 2.2, rise: 2.5, spread: r * .7, r: r * .3 }); },
    axe: (x0, z0, x1, z1, dur) => { const a = V3(x0, gy(x0, z0) + 3, z0), b = V3(x1, gy(x1, z1) + 3, z1); let m = null;
      try { const ww = KW('axe_2handed'); if (ww) { m = ww.clone(true); m.scale.setScalar(4.5); } } catch (e) { } if (!m) m = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), new THREE.MeshBasicMaterial({ color: '#dfe6ee' }));
      let acc = 0; VX.custom(m, dur, (k, dt) => { const kk = k < .5 ? k * 2 : (1 - k) * 2, e = 1 - (1 - kk) * (1 - kk); m.position.lerpVectors(a, b, e); m.rotation.y += dt * 22; m.rotation.z = Math.PI / 2; acc += dt; if (acc > .04) { acc = 0; VX.glow(m.position.clone(), STORM, { size: 1, dur: .25, light: false }); } }); },
    storm: (x0, z0, dx, dz, len) => { VX.jet(V3(x0, gy(x0, z0) + 2.5, z0), V3(dx, 0, dz), STORM, { len, w: 3, dur: .5, rate: 110, size: 2, speed: 90, smoke: '#8a9aa8', light: false }); for (let k = 1; k <= 8; k++) VX.after(k * .05, () => VX.slash(V3(x0 + dx * len * k / 8, gy(x0 + dx * len * k / 8, z0 + dz * len * k / 8) + 2.5, z0 + dz * len * k / 8), Math.atan2(dx, dz) + Math.PI / 2, '#ffffff', { r: 4, arc: 2.4, th: .3, dur: .25 })); },
    tornado: (id, dur) => { const f = ufol(id, 0); let acc = 0; VX.custom(new THREE.Group(), dur, (k, dt) => { acc += dt; while (acc > .03) { acc -= .03; const p = f(), a = Math.random() * 6.28, h = Math.random() * 9, r = 2 + h * .45; VX.puff(V3(p.x + Math.cos(a) * r, p.y + h, p.z + Math.sin(a) * r), Math.random() < .5 ? '#c8d4dc' : '#9aa8b4', { n: 1, size: 1.4, rise: 1.5, spread: 0, vx: -Math.sin(a) * 14, vz: Math.cos(a) * 14, life: .5, r: 0, h: 0, op: .7 }); } }); VX.swirl(f, STORM, { n: 5, r: 4, dur, h: 4, size: .8, spd: 9 }); },
    dashT: (id, dur, c) => { const f = ufol(id, 2), col = CO(c); for (let k = 0; k < 8; k++) VX.after(k * dur / 8, () => { VX.puff(f(), '#a09080', { n: 2, size: 1.6, rise: .6, spread: .5, life: .7 }); VX.glow(f(), col, { size: 1.5, dur: .25, light: false }); }); },
    fort: (id, dur) => { const f = ufol(id, 0); VX.shell(f, GOLD, { r: 4.2, dur }); VX.wave(f(), GOLD, { r: 14, dur: .6, dust: false }); VX.glow(ufol(id, 3), GOLD, { size: 3, dur: .5 }); },
    chain: (id, x1, z1, dur, c = 1) => { const tip = V3(x1, gy(x1, z1) + 3, z1), f = ufol(id, 3); let k0 = 0; VX.chain(f, () => { const a = f(); return a.clone().lerp(tip, Math.min(1, k0)); }, CO(c), { n: 16, dur: dur + .5 }); VX.custom(new THREE.Group(), dur + .5, k => { k0 = k * (dur + .5) / dur; }); VX.after(dur, () => { VX.glow(tip, CO(c), { size: 2.4, dur: .3 }); VX.sparks(tip, CO(c), { n: 10, speed: 9 }); }); },
    roar: (id, r) => { const p = upos(UB(id) || { x: 0, z: 0 }); for (let k = 0; k < 3; k++) VX.after(k * .12, () => VX.wave(p, k === 1 ? '#ffffff' : GOLD, { r: r * (1 - k * .15), dur: .6, dust: k === 0, dc: '#c8a860' })); VX.glow(V3(p.x, p.y + 4, p.z), GOLD, { size: 5, dur: .6 }); VX.pillar(p, GOLD, { r: 3, h: 16, dur: .8 }); VX.sparks(V3(p.x, p.y + 3, p.z), GOLD, { n: 24, speed: 14, size: .3 }); },
    shieldP: id => { VX.shell(ufol(id, 0), '#cfe0ff', { r: 3.6, dur: 2.2 }); VX.glow(ufol(id, 3), '#cfe0ff', { size: 2, dur: .4 }); },
    fball: (x0, z0, x1, z1, dur) => VX.orb(V3(x0, gy(x0, z0) + 4, z0), V3(x1, gy(x1, z1) + 2.5, z1), FIRE, { dur, size: 1.1, arc: 1.5, trail: 'smoke', smoke: '#5a3a2a', boom: false }),
    boomF: (x, z, r) => { const g = V3(x, gy(x, z) + 1, z); VX.glow(g, '#fff0b0', { size: r * .7, dur: .35 }); VX.puff(g, FIRE, { n: 12, size: 1.8, glow: true, spread: r * .8, rise: 2 }); VX.puff(g, '#3a2a24', { n: 8, size: 2, rise: 2.5, spread: r * .6, life: 1.6 }); VX.wave(V3(x, gy(x, z), z), FIRE, { r, dur: .45, dust: false }); VX.sparks(g, FIRE, { n: 14, speed: 10 }); },
    fwall: (x0, z0, x1, z1, dur) => { let acc = 0; VX.custom(new THREE.Group(), dur, (k, dt) => { acc += dt; while (acc > .025) { acc -= .025; const f = Math.random(), x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, hot = Math.random() < .65; VX.puff(V3(x, gy(x, z) + .3, z), hot ? (Math.random() < .4 ? '#ffe08a' : FIRE) : '#3a2a24', { n: 1, size: hot ? 1.3 : 1.6, rise: hot ? 5 : 3, spread: .3, life: hot ? .55 : 1, r: .3, h: 0, glow: hot, op: .6 }); } }); },
    phx: (x0, z0, dx, dz, len) => { const a = V3(x0, gy(x0, z0) + 3.5, z0), b = V3(x0 + dx * len, gy(x0 + dx * len, z0 + dz * len) + 3.5, z0 + dz * len); VX.orb(a, b, FIRE, { dur: .55, size: 2, arc: .5, trail: 'glow', boom: false }); VX.jet(a, V3(dx, 0, dz), FIRE, { len, w: 3, dur: .5, rate: 90, size: 2.2, speed: len / .55, light: false });
      VX.after(.4, () => VP.fwall(x0, z0, x0 + dx * len, z0 + dz * len, 3)); },
    met: (x, z) => { const g = V3(x, gy(x, z) + .5, z); VX.orb(V3(x - 10, g.y + 36, z - 6), g, FIRE, { dur: .4, size: 1.4, arc: 0, trail: 'smoke', smoke: '#4a2a1a', boom: false }); VX.after(.4, () => VP.boomF(x, z, 6)); },
    sun: (x, z, r, dur) => { const g = V3(x, gy(x, z) + 5, z); VX.glow(g, '#ffd06a', { size: 3, dur, hold: true, grow: 1.6, pulse: 30 }); VX.swirl(() => V3(x, gy(x, z), z), FIRE, { n: 8, r: r * .8, dur, h: 3, size: .9, spd: 6 }); VX.wave(V3(x, gy(x, z), z), FIRE, { r, dur: dur, dust: false }); },
    sunB: (x, z, r) => { const g = V3(x, gy(x, z) + 3, z); VX.glow(g, '#fff4c8', { size: r * .8, dur: .55 }); for (let k = 0; k < 3; k++) VX.after(k * .1, () => VX.wave(V3(x, gy(x, z), z), k === 1 ? '#ffffff' : FIRE, { r: r * 1.2, dur: .6 })); VX.puff(g, FIRE, { n: 24, size: 3, glow: true, spread: r, rise: 4 }); VX.puff(g, '#2a1a14', { n: 16, size: 3.4, rise: 4, spread: r * .8, life: 2 }); VX.debris(V3(x, gy(x, z), z), '#5a4030', { n: 18, size: .6 }); },
    burn: id => { const u = UB(id); if (u) VX.puff(upos(u, 2), FIRE, { n: 2, size: .9, glow: true, rise: 2, spread: .4 }); },
    hit: (x, z, c) => VX.sparks(V3(x, gy(x, z) + 2.5, z), CO(c), { n: 8, speed: 8, size: .22 }),
    cast: (id, c) => { const u = UB(id); if (!u) return; VX.glow(ufol(id, c === 2 || c === 4 ? 6.6 : 3), CO(c), { size: 1.6, dur: .35, light: false }); },
    /* undead heroes (ขุนศึกกระดูก · จอมเวทกระดูก · เงามรณะ) */
    scream: (id, r) => { const u = UB(id); if (!u) return; const c = upos(u); VX.wave(c, SKG, { r, dur: .6, dc: '#5a7a60' }); VX.after(.1, () => VX.wave(c, '#ffffff', { r: r * .85, dur: .5, dust: false })); VX.puff(upos(u, 3.5), '#7adf9a', { n: 16, size: 1.5, rise: 1.6, spread: 4, op: .6, emi: .4 }); VX.glow(ufol(id, 3.5), SKG, { size: 2, dur: .5 }); },
    weak: id => { const u = UB(id); if (u) VX.puff(upos(u, .6), '#7adf9a', { n: 3, size: .8, rise: .5, emi: .5 }); },
    soulslam: (x, z, r) => { const g = V3(x, gy(x, z), z); VX.wave(g, SKG, { r, dur: .6, dc: '#8a8070' }); VX.pillar(g, SKG, { r: 2.2, h: 10, dur: .6, I: 120 }); VX.debris(g, '#8a8070', { n: 16, size: .6 }); VX.puff(g, '#7a8a7a', { n: 18, size: 1.8, rise: 2, spread: r * .6 }); },
    undy: (id, dur) => { const u = UB(id); if (!u) return; VX.pillar(upos(u), '#ffffff', { r: 2.2, h: 14, dur: .7, I: 120 }); VX.shell(ufol(id, 0), SKG, { r: 3.4, dur }); VX.swirl(ufol(id, 0), SKG, { n: 4, r: 2.8, dur, h: 2.6, size: .4 }); VX.puff(upos(u), '#7adf9a', { n: 14, size: 1.3, rise: 2.5, emi: .5, op: .6 }); },
    rise: id => { const u = UB(id); if (!u) return; VX.pillar(upos(u), SKG, { r: 1.8, h: 10, dur: 1.4, I: 90 }); VX.puff(upos(u), '#8a9a8a', { n: 14, size: 1.4, rise: 1.2, spread: 2.5 }); VX.debris(upos(u), '#efe6c8', { n: 10, size: .4, bone: true }); },
    skull: (x0, z0, x1, z1, dur) => VX.orb(V3(x0, gy(x0, z0) + 4, z0), V3(x1, gy(x1, z1) + 1.5, z1), PSN, { dur, size: .8, trail: 'smoke', smoke: '#4a8a2a', boom: false }),
    pool: (x, z, r, dur) => { const g = V3(x, gy(x, z) + .03, z); VX.pool(g, '#4adf2a', { r, dur }); VX.puff(V3(x, g.y + .3, z), '#5adf3a', { n: 12, size: 1.4, emi: .4, op: .7, spread: r * .6 }); VX.glow(V3(x, g.y + 1.5, z), PSN, { size: 2.6, dur: .3 }); },
    curse: (x, z, r) => { const g = V3(x, gy(x, z), z); VX.wave(g, PUR, { r, dur: 1, dust: false }); VX.pillar(g, PUR, { r: r * .9, h: 4, dur: 1.2, I: 80 }); VX.after(.4, () => VX.puff(V3(x, g.y + .5, z), '#6a3a8a', { n: 14, size: 1.3, rise: 1, spread: r * .6, op: .6, emi: .3 })); },
    hands: (x, z, r) => { const g = V3(x, gy(x, z), z); VX.claws(g, '#6a2a8a', { r, n: 22, dur: 1.8 }); VX.puff(g, '#4a2a5a', { n: 20, size: 1.8, rise: .6, spread: r * .7, op: .6, r: r * .5 }); },
    heal: (id, tid) => { const u = UB(tid); if (!u) return; const f = ufol(tid, 2.2);   /* Dec 2026: a soft green aura blooming round the healed unit, no beam */
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: auraTex(), color: '#8dff7a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.renderOrder = 8;
      VX.custom(m, .9, k => { m.position.copy(f()); const s = 3.2 + k * 3.4; m.scale.set(s, s, 1); m.material.opacity = Math.sin(Math.PI * Math.min(1, k * 1.15)) * .75; }, () => m.material.dispose());
      VX.puff(upos(u), '#c8ffb8', { n: 6, size: .5, rise: 2.2, spread: 1.4, life: .9, glow: true, op: .5 }); },
    drain: (id, tid, dur) => { const a = ufol(id, 3), b = ufol(tid, 2.4); VX.beam(a, b, PSN, { w: .4, dur, hold: true }); VX.glow(a, PSN, { size: 1, dur, hold: true, pulse: 30, light: false }); for (let k = 0; k < 8; k++) VX.after(k * dur / 8, () => VX.orb(b(), a(), '#c8ff9a', { dur: .3, size: .3, arc: .5, boom: false })); },
    souls: (id, r, dur) => VX.swirl(ufol(id, 0), '#b8ff9a', { n: 6, r, dur, h: 3.6, size: .55 }),
    soulB: (x0, z0, x1, z1) => VX.orb(V3(x0, gy(x0, z0) + 4, z0), V3(x1, gy(x1, z1) + 2.5, z1), '#b8ff9a', { dur: .35, size: .5, arc: .5, trail: 'smoke', smoke: '#9adf7a' }),
    pierce: (x0, z0, x1, z1) => { VX.puff(V3(x0, gy(x0, z0) + .5, z0), '#6a5a7a', { n: 8, size: 1, rise: .4 }); const yaw = Math.atan2(x1 - x0, z1 - z0); for (let k = 1; k <= 4; k++) VX.after(k * .05, () => { const x = x0 + (x1 - x0) * k / 4, z = z0 + (z1 - z0) * k / 4; VX.slash(V3(x, gy(x, z) + 2.4, z), yaw + Math.PI / 2, k % 2 ? ROSE : '#ffffff', { r: 2.6, arc: 1.6, tilt: .3, dur: .25 }); }); },
    smoke: (x, z) => VX.puff(V3(x, gy(x, z) + .8, z), '#4a3a5a', { n: 22, size: 2, rise: 1.4, spread: 3.4, op: .8, life: 1.6 }),
    knife: (x0, z0, x1, z1, dur) => VX.orb(V3(x0, gy(x0, z0) + 2.6, z0), V3(x1, gy(x1, z1) + 2.6, z1), PSN, { dur, size: .3, arc: 0, trail: 'glow', boom: false }),
    mark: (tid, dur) => { const u = UB(tid); if (!u) return; VX.glow(ufol(tid, 7.5), BLOOD, { size: .9, dur, hold: true, pulse: 20, light: false }); VX.swirl(ufol(tid, 0), BLOOD, { n: 3, r: 1.8, dur, h: 3, size: .25 }); },
    markB: (x, z) => { const p = V3(x, gy(x, z) + 2.6, z); VX.glow(p, BLOOD, { size: 3.4, dur: .35, I: 90 }); VX.slash(p, 0, '#ff8aa0', { r: 2.6, arc: 3, tilt: 1 }); VX.slash(p, 1.6, '#ffffff', { r: 2.6, arc: 3, tilt: -1 }); VX.sparks(p, BLOOD, { n: 22, speed: 10 }); },
    shadow: (x0, z0, x1, z1, k) => { VX.puff(V3(x0, gy(x0, z0) + 1.5, z0), '#4a3a5a', { n: 6, size: 1, rise: .4 }); const p = V3(x1, gy(x1, z1) + 2.4, z1); VX.slash(p, Math.random() * 6, k % 2 ? '#ffffff' : ROSE, { r: 2.4, arc: 2.6, tilt: Math.random() * 2 - 1 }); VX.sparks(p, ROSE, { n: 10, speed: 9 }); },
    psn: id => { const u = UB(id); if (u) VX.puff(upos(u, 2), '#7dff5a', { n: 2, size: .8, emi: .5, rise: 1.4, spread: .4, op: .7 }); }
  };
  const KW = n => kayWeapon(n);
  let AURA_T = null;
  function auraTex() { if (AURA_T) return AURA_T; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return AURA_T = new THREE.CanvasTexture(c); }
  /* Dec 2026: the orc and elf heroes borrow the human heroes' skill mechanics; each now paints them in its own look —
     the farseer's spells crackle blue with lightning from the sky, the moon priestess's shine lilac with falling starlight, and so on.
     CT = theme of the skill being run (also carried by its delayed steps in KZ); VXT = theme the VX wrapper recolours with. */
  const THEMES = {
    orcblade: { h: .995, s: .85, l: -.04, kind: 'blood' }, orcseer: { h: .56, s: .95, l: .04, kind: 'storm' }, orcchief: { h: .075, s: .55, l: -.08, kind: 'earth' },
    neldh: { h: .29, s: .95, l: 0, kind: 'fel' }, nelpriest: { h: .75, s: .55, l: .12, kind: 'moon' }, nelkeeper: { h: .34, s: .7, l: -.02, kind: 'nature' } };
  const THEME_HEX = { blood: '#ff3a30', storm: '#7cc8ff', earth: '#d0a060', fel: '#8cff3a', moon: '#c8b8ff', nature: '#6ee070' };
  let CT = null, VXT = null;
  const TC = new Map(), TCOL = new THREE.Color();
  function tc(c) { if (!VXT || typeof c !== 'string') return c; const key = VXT.kind + c; let r = TC.get(key); if (r) return r;
    const hsl = {}; TCOL.set(c).getHSL(hsl); let { h, s: sa, l } = hsl;
    if (sa > .12 || l < .3) { let d = h - .08; if (d > .5) d -= 1; if (d < -.5) d += 1; h = (VXT.h + d * .35 + 1) % 1; sa = l < .3 ? Math.max(sa, .35) : Math.max(sa, VXT.s); l = Math.min(.95, Math.max(.05, l + VXT.l)); }
    r = '#' + TCOL.setHSL(h, sa, l).getHexString(); TC.set(key, r); return r; }
  function themedVX(V0) { const V = { ...V0 }, wrapO = o => { if (!VXT || !o || typeof o !== 'object') return o; const q = { ...o }; for (const k of ['smoke', 'dc']) if (typeof q[k] === 'string') q[k] = tc(q[k]); return q; };
    for (const n of ['puff', 'glow', 'wave', 'pillar', 'sparks', 'debris', 'swirl', 'pool', 'bubble', 'claws', 'shell']) V[n] = (p, c, o, ...r) => V0[n](p, tc(c), wrapO(o), ...r);
    for (const n of ['orb', 'beam', 'jet', 'chain', 'slash']) V[n] = (a, b, c, o, ...r) => V0[n](a, b, tc(c), wrapO(o), ...r);
    const keep = f => { const th = VXT; return th ? (...x) => { const p = VXT; VXT = th; try { return f(...x); } finally { VXT = p; } } : f; };
    V.after = (t, f) => V0.after(t, keep(f)); V.custom = (m, life, upd, end) => V0.custom(m, life, upd && keep(upd), end);
    return V; }
  /* the signature touch each themed hero adds to every cast */
  function themeSig(kind, x, z, cx, cz) { const g = V3(x, gy(x, z), z), up = V3(x, gy(x, z) + 2, z);
    if (kind === 'storm') { const top = V3(x + 3, g.y + 46, z - 2); VX.beam(top, V3(x, g.y + .5, z), '#d6f0ff', { w: .55, dur: .28 }); VX.after(.08, () => VX.beam(top, V3(x + 1, g.y + .5, z + 1), '#8fd0ff', { w: .3, dur: .2 })); VX.glow(up, '#bfe6ff', { size: 3.4, dur: .35 }); VX.sparks(up, '#bfe6ff', { n: 18, speed: 12 }); snd('thunder', x, z); }
    else if (kind === 'moon') { for (let k = 0; k < 6; k++) { const a = Math.random() * 6.28, r = Math.random() * 5, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; VX.after(k * .09, () => VX.orb(V3(px - 6, gy(px, pz) + 30, pz - 4), V3(px, gy(px, pz) + .5, pz), '#e8e0ff', { dur: .45, size: .5, arc: 0, trail: 'glow', boom: false })); } VX.after(.5, () => VX.wave(g, '#d8ccff', { r: 6, dur: .6, dust: false })); }
    else if (kind === 'nature') { VX.swirl(() => V3(x, gy(x, z), z), '#7fdc5a', { n: 8, r: 3.2, dur: 1.2, h: 3, size: .45 }); VX.puff(up, '#ffd2ec', { n: 8, size: .5, rise: 3, spread: 3, life: 1.4 }); }
    else if (kind === 'fel') { VX.puff(V3(cx, gy(cx, cz) + .5, cz), '#9dff3a', { n: 14, size: 1.3, rise: 5, spread: 1.6, glow: true, life: .8 }); VX.wave(V3(cx, gy(cx, cz), cz), '#7cff2a', { r: 5, dur: .45, dust: false }); }
    else if (kind === 'blood') { VX.wave(V3(cx, gy(cx, cz), cz), '#ff2a2a', { r: 5.5, dur: .4, dust: false }); VX.sparks(V3(cx, gy(cx, cz) + 2, cz), '#ff4a3a', { n: 16, speed: 11 }); }
    else if (kind === 'earth') { VX.debris(g, '#8a6a44', { n: 12 }); VX.puff(g, '#b89a70', { n: 10, size: 2.2, rise: 2, spread: 3.5, life: 1.3 }); VX.wave(g, '#c8a060', { r: 6, dur: .5, dust: true, dc: '#b89a70' }); } }
  function vx(name, ...a) { let th = CT; if (name.indexOf('~') > 0) [name, th] = name.split('~');
    if (!puppet) EV.push(['v', th ? name + '~' + th : name, ...a.map(x => typeof x === 'number' ? Math.round(x * 100) / 100 : x)]); if (!VX) return;
    const prev = VXT; VXT = th && name !== 'sig' ? THEMES[th] || null : null;
    try { if (name === 'sig') themeSig(...a); else VP[name] && VP[name](...a); if (VXT && VXT.kind === 'storm' && name === 'met') themeSig('storm', a[0], a[1], a[0], a[1]); } catch (e) { console.warn('vx', name, e); } finally { VXT = prev; } }
  /* movement driven by skills: dashes, leaps, pulls, knock-backs */
  const MOV = [];
  function moveU(u, x1, z1, dur, hop = 0, onEnd) { const f = grid.nearestFree(x1, z1, 10) || { x: u.x, z: u.z }; u.path = []; u.waiting = false; MOV.push({ u, x0: u.x, z0: u.z, x1: f.x, z1: f.z, t: 0, dur, onEnd }); if (hop) vx('hop', u.id, dur, hop); }
  const foesAt = (h, x, z, r, air = false) => units.filter(e => !e.dead && !e.hidden && enemy(h.owner, e.owner) && (air || !e.def.flying) && Math.hypot(e.x - x, e.z - z) < r + e.def.radius);
  const bldAt = (h, x, z, r) => buildings.filter(b => enemy(h.owner, b.owner) && b.done !== undefined && Math.hypot(b.x - x, b.z - z) < r + b.size / 2);
  function onLine(h, x0, z0, dx, dz, len, w) { const out = []; for (const e of units) { if (e.dead || e.hidden || !enemy(h.owner, e.owner) || e.def.flying) continue; const ox = e.x - x0, oz = e.z - z0, a = ox * dx + oz * dz; if (a < 0 || a > len || Math.abs(-ox * dz + oz * dx) > w + e.def.radius) continue; out.push([e, a]); } return out.sort((p, q) => p[1] - q[1]); }
  function burnU(e, h, dur = 3) { if (!h || h.def.passive !== 'blaze' || e.type !== 'unit') return; e.burnT = dur; e.burnD = 10 + 2 * (h.level || 1); e.burnSrc = h; e.burnTh = THEMES[h.def.kay] ? h.def.kay : null; }
  /* poison: จอมเวทกระดูก's curse stacks it from every skill; knives always poison */
  function poisonU(e, h, dps) { if (!h || e.type !== 'unit' || e.dead) return; const prev = e.psnT > 0 ? e.psnD : 0; if (dps == null) { if (h.def.passive !== 'curse') return; dps = Math.min(40, prev + 5 + 1.5 * (h.level || 1)); } e.psnT = 4; e.psnD = Math.max(prev, dps); e.psnSrc = h; }
  const stunU = (e, d) => { if (e.type === 'unit') e.stunT = Math.max(e.stunT || 0, e.def.hero ? d * .6 : d); };
  const knockUp = (e, d) => { stunU(e, d); vx('hop', e.id, d, 4); };
  const dir = (h, t) => { const dx = t.x - h.x, dz = t.z - h.z, L = Math.hypot(dx, dz) || 1; return [dx / L, dz / L, L]; };
  const KZ = []; KZ.push = function (...zs) { for (const z of zs) z.th = CT; return Array.prototype.push.apply(this, zs); };
  /* each mechanic: (hero, target, value(f), ability) → true */
  const KM = {
    axespin: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Spinning', 1.8, true); vx('spin', h.id, A.radius); snd('mx:swing', h.x, h.z);
      for (let k = 0; k < 3; k++) KZ.push({ t: k * .22, f: () => { for (const e of foesAt(h, h.x, h.z, A.radius)) damage(e, v('dmg'), h); for (const b of bldAt(h, h.x, h.z, A.radius)) damage(b, v('dmg') * .3, h); } }); },
    axeleap: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Chop', 1.2, true); h.invulT = Math.max(h.invulT || 0, .6); h.rot = Math.atan2(t.x - h.x, t.z - h.z); moveU(h, t.x, t.z, .6, 9); vx('dashT', h.id, .6, 0); snd('mx:dash', h.x, h.z);
      KZ.push({ t: .6, f: () => { vx('slamAt', h.x, h.z, A.radius, 0); snd('mx:heavy', h.x, h.z); for (const e of foesAt(h, h.x, h.z, A.radius)) { damage(e, v('dmg'), h); e.slowT = 2; } } }); },
    boomer: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Slice', 1, true); const [dx, dz] = dir(h, t), L = A.range, x1 = h.x + dx * L, z1 = h.z + dz * L, dur = 1.1; h.rot = Math.atan2(dx, dz); vx('axe', h.x, h.z, x1, z1, dur); snd('mx:swing', h.x, h.z);
      const sx = h.x, sz = h.z; for (const half of [0, 1]) KZ.push({ t: half ? dur * .55 : .1, f: () => { for (const [e] of onLine(h, sx, sz, dx, dz, L, 2.6)) { damage(e, v('dmg'), h); e.slowT = 2; vx('hit', e.x, e.z, 0); } } }); },
    stormcut: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Slice', 1, true); const [dx, dz] = dir(h, t), L = A.range; h.rot = Math.atan2(dx, dz); vx('storm', h.x, h.z, dx, dz, L); snd('mx:charge', h.x, h.z);
      const sx = h.x, sz = h.z; KZ.push({ t: .15, f: () => { for (const [e, a] of onLine(h, sx, sz, dx, dz, L, 4)) KZ.push({ t: a / 90, f: () => { if (!e.dead) { damage(e, v('dmg'), h); vx('hit', e.x, e.z, 0); } } }); for (const b of buildings) if (enemy(h.owner, b.owner)) { const ox = b.x - sx, oz = b.z - sz, a = ox * dx + oz * dz; if (a > 0 && a < L && Math.abs(-ox * dz + oz * dx) < 4 + b.size / 2) damage(b, v('dmg') * .4, h); } } }); },
    tornado: (h, t, v, A) => { const dur = v('dur'); h.torT = dur; h.invulT = Math.max(h.invulT || 0, .3); vx('tornado', h.id, dur); snd('mx:whoomp', h.x, h.z);
      for (let k = 0; k < dur / .5; k++) KZ.push({ t: k * .5, f: () => { if (h.dead) return; h.rig && h.rig.play('Melee_2H_Attack_Spinning', 2, true); for (const e of foesAt(h, h.x, h.z, A.radius + 4)) { const d = Math.hypot(e.x - h.x, e.z - h.z); if (d > 2.5 && !e.def.hero) { e.x += (h.x - e.x) / d * 1.2; e.z += (h.z - e.z) / d * 1.2; } if (d < A.radius + e.def.radius) { damage(e, v('dmg'), h); h.hp = Math.min(h.maxHp, h.hp + v('dmg') * .25); } } } }); },
    lcharge: (h, t, v, A) => { h.rig && h.rig.play('Running_A', 1.6); const [dx, dz, L0] = dir(h, t), L = Math.min(A.range, L0), x1 = h.x + dx * L, z1 = h.z + dz * L; h.rot = Math.atan2(dx, dz); moveU(h, x1, z1, .4); vx('dashT', h.id, .4, 1); snd('mx:dash', h.x, h.z);
      const sx = h.x, sz = h.z; KZ.push({ t: .4, f: () => { for (const [e] of onLine(h, sx, sz, dx, dz, L + 2, 3)) { damage(e, v('dmg'), h); moveU(e, e.x + dx * 8, e.z + dz * 8, .3, 1.5); stunU(e, .5); vx('hit', e.x, e.z, 1); } snd('mx:clang', h.x, h.z); } }); },
    fortress: (h, t, v, A) => { h.rig && h.rig.play('Melee_Blocking', 1, true); const dur = v('dur'); h.redT = dur; h.redK = .4; vx('fort', h.id, dur); snd('mx:shield', h.x, h.z);
      for (const e of foesAt(h, h.x, h.z, A.radius)) if (atk(e) && !e.def.hero) { e.target = h; e.state = 'attack'; e.after = 'idle'; e.chaseT = 0; e.path = []; } },
    lchain: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Slice', 1, true); const [dx, dz] = dir(h, t); h.rot = Math.atan2(dx, dz); const hit = onLine(h, h.x, h.z, dx, dz, A.range, 2)[0], L = hit ? hit[1] : A.range, dur = Math.max(.15, L / 60);
      vx('chain', h.id, h.x + dx * L, h.z + dz * L, dur); snd('mx:clang', h.x, h.z);
      if (hit) KZ.push({ t: dur, f: () => { const e = hit[0]; if (e.dead) return; damage(e, v('dmg'), h); if (!e.def.siege) moveU(e, h.x + dx * 4, h.z + dz * 4, .3, 1); KZ.push({ t: .3, f: () => stunU(e, v('stun') / (e.def.hero ? .6 : 1)) }); } }); },
    lslam: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Chop', .9, true); vx('hop', h.id, .55, 8); snd('mx:charge', h.x, h.z);
      KZ.push({ t: .55, f: () => { vx('slamAt', h.x, h.z, A.radius, 1); snd('mx:quake', h.x, h.z); for (const e of foesAt(h, h.x, h.z, A.radius)) { damage(e, v('dmg'), h); stunU(e, v('stun')); } } }); },
    lroar: (h, t, v, A) => { h.rig && h.rig.play('Melee_2H_Attack_Chop', .9, true); h.redT = v('dur'); h.redK = .3; vx('roar', h.id, A.radius); snd('mx:quake', h.x, h.z);
      for (const e of foesAt(h, h.x, h.z, A.radius)) { damage(e, v('dmg'), h); knockUp(e, 1); } },
    fball: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Shoot', 1, true); const [dx, dz, L0] = dir(h, t), L = Math.min(A.range, L0); let hx = h.x + dx * L, hz = h.z + dz * L; const first = onLine(h, h.x, h.z, dx, dz, L, 1.6)[0]; if (first) { hx = first[0].x; hz = first[0].z; }
      const dur = Math.max(.2, Math.hypot(hx - h.x, hz - h.z) / 55); h.rot = Math.atan2(dx, dz); vx('fball', h.x, h.z, hx, hz, dur); snd('mx:fireCast', h.x, h.z);
      KZ.push({ t: dur, f: () => { vx('boomF', hx, hz, A.radius); snd('mx:explode', hx, hz); for (const e of foesAt(h, hx, hz, A.radius)) { damage(e, v('dmg'), h); burnU(e, h); } } }); },
    fwall: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Raise', 1, true); const [dx, dz] = dir(h, t), px = -dz, pz = dx, half = 10, x0 = t.x - px * half, z0 = t.z - pz * half, x1 = t.x + px * half, z1 = t.z + pz * half, dur = A.dur;
      vx('fwall', x0, z0, x1, z1, dur); snd('mx:fireCast', t.x, t.z);
      for (let k = 0; k < dur * 2; k++) KZ.push({ t: k * .5, f: () => { for (const [e] of onLine(h, x0, z0, px, pz, half * 2, 2.2)) { damage(e, v('dmg') * .5, h); e.slowT = 1; burnU(e, h); } } }); },
    phoenix: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Shoot', 1, true); const [dx, dz] = dir(h, t), L = A.range, sx = h.x, sz = h.z; h.rot = Math.atan2(dx, dz); vx('phx', sx, sz, dx, dz, L); snd('mx:fireCast', h.x, h.z);
      for (const [e, a] of onLine(h, sx, sz, dx, dz, L, 3)) KZ.push({ t: a / L * .55, f: () => { if (!e.dead) { damage(e, v('dmg'), h); burnU(e, h); } } });
      for (let k = 1; k <= 6; k++) KZ.push({ t: .4 + k * .5, f: () => { for (const [e] of onLine(h, sx, sz, dx, dz, L, 2.2)) { damage(e, 10 + h.level * 2, h); burnU(e, h); } } }); },
    frain: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Spellcasting_Long', 1, true); h.state = 'idle'; snd('mx:meteor', t.x, t.z);
      for (let k = 0; k < 12; k++) KZ.push({ t: .2 + k * .25, f: () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * A.radius, x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r; vx('met', x, z);
        KZ.push({ t: .4, f: () => { snd('mx:explode', x, z); for (const e of foesAt(h, x, z, 6)) { damage(e, v('dmg'), h); burnU(e, h); e.stunT = Math.max(e.stunT || 0, .3); } for (const b of bldAt(h, x, z, 6)) damage(b, v('dmg'), h); } }); } }); },
    sunburst: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Spellcasting_Long', 1, true); vx('sun', t.x, t.z, A.radius, 1.5); snd('mx:charge', t.x, t.z);
      for (let k = 0; k < 6; k++) KZ.push({ t: k * .25, f: () => { for (const e of foesAt(h, t.x, t.z, A.radius + 4)) { const d = Math.hypot(e.x - t.x, e.z - t.z); if (d > 2 && !e.def.siege) { const s = Math.min(d - 1, e.def.hero ? 1.2 : 2.4); e.x += (t.x - e.x) / d * s; e.z += (t.z - e.z) / d * s; e.slowT = 1; } } } });
      KZ.push({ t: 1.5, f: () => { vx('sunB', t.x, t.z, A.radius); snd('mx:meteor', t.x, t.z); for (const e of foesAt(h, t.x, t.z, A.radius)) { damage(e, v('dmg'), h); burnU(e, h); } for (const b of bldAt(h, t.x, t.z, A.radius)) damage(b, v('dmg') * .5, h); } }); },
    /* ขุนศึกกระดูก */
    skbash: (h, t, v, A) => { h.rig && h.rig.play('Melee_Block_Attack', 1.2, true); const [dx, dz, L0] = dir(h, t), L = Math.min(A.range, L0), sx = h.x, sz = h.z; h.rot = Math.atan2(dx, dz); moveU(h, h.x + dx * L, h.z + dz * L, .3); vx('dashT', h.id, .3, 3); snd('mx:dash', h.x, h.z);
      KZ.push({ t: .3, f: () => { for (const [e] of onLine(h, sx, sz, dx, dz, L + 2, 2.6)) { damage(e, v('dmg'), h); stunU(e, v('stun')); vx('hit', e.x, e.z, 3); } vx('scream', h.id, 5); snd('mx:clang', h.x, h.z); } }); },
    skscream: (h, t, v, A) => { h.rig && h.rig.play('Skeletons_Taunt', 1.6, true); vx('scream', h.id, A.radius); snd('mx:whoomp', h.x, h.z);
      for (const e of foesAt(h, h.x, h.z, A.radius)) { damage(e, v('dmg'), h); e.slowT = Math.max(e.slowT || 0, v('dur')); e.weakT = v('dur'); vx('weak', e.id); } },
    skhook: (h, t, v, A) => { h.rig && h.rig.play('Throw', 1, true); const [dx, dz] = dir(h, t); h.rot = Math.atan2(dx, dz); const hit = onLine(h, h.x, h.z, dx, dz, A.range, 2)[0], L = hit ? hit[1] : A.range, dur = Math.max(.15, L / 60);
      vx('chain', h.id, h.x + dx * L, h.z + dz * L, dur, 3); snd('mx:clang', h.x, h.z);
      if (hit) KZ.push({ t: dur, f: () => { const e = hit[0]; if (e.dead) return; damage(e, v('dmg'), h); if (!e.def.siege) moveU(e, h.x + dx * 4, h.z + dz * 4, .3, 1); KZ.push({ t: .3, f: () => stunU(e, v('stun') / (e.def.hero ? .6 : 1)) }); } }); },
    sksoul: (h, t, v, A) => { h.rig && h.rig.play('Melee_1H_Attack_Jump_Chop', 1, true); h.invulT = Math.max(h.invulT || 0, .6); const [dx, dz, L0] = dir(h, t), L = Math.min(A.range, L0); h.rot = Math.atan2(dx, dz); moveU(h, h.x + dx * L, h.z + dz * L, .55, 8); snd('mx:charge', h.x, h.z);
      KZ.push({ t: .55, f: () => { vx('soulslam', h.x, h.z, A.radius); snd('mx:quake', h.x, h.z); for (const e of foesAt(h, h.x, h.z, A.radius)) { damage(e, v('dmg'), h); knockUp(e, 1); } for (const b of bldAt(h, h.x, h.z, A.radius)) damage(b, v('dmg') * .3, h); } }); },
    skking: (h, t, v, A) => { h.rig && h.rig.play('Skeletons_Taunt', 1.4, true); h.stunT = 0; h.slowT = 0; h.undyT = v('dur'); h.vampT = 5; vx('undy', h.id, v('dur')); snd('mx:shield', h.x, h.z); },
    /* จอมเวทกระดูก */
    skskull: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Shoot', 1, true); const [dx, dz, L0] = dir(h, t), L = Math.min(A.range, L0), x = h.x + dx * L, z = h.z + dz * L, dur = Math.max(.25, L / 50); h.rot = Math.atan2(dx, dz); vx('skull', h.x, h.z, x, z, dur); snd('mx:magic', h.x, h.z);
      KZ.push({ t: dur, f: () => { vx('pool', x, z, A.radius, 3); snd('mx:magicHit', x, z); for (const e of foesAt(h, x, z, A.radius)) { damage(e, v('dmg'), h); poisonU(e, h); }
        for (let k = 1; k <= 6; k++) KZ.push({ t: k * .5, f: () => { for (const e of foesAt(h, x, z, A.radius - .5)) { damage(e, v('dmg') * .12, h); poisonU(e, h); } } }); } }); },
    skcircle: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Raise', 1, true); const x = t.x, z = t.z; vx('curse', x, z, A.radius); snd('mx:magic', x, z);
      KZ.push({ t: .4, f: () => { for (const e of foesAt(h, x, z, A.radius)) { damage(e, v('dmg'), h); e.silT = Math.max(e.silT || 0, v('dur')); poisonU(e, h); } } }); },
    skdrain: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Spellcasting', 1, true); h.rot = Math.atan2(t.x - h.x, t.z - h.z); vx('drain', h.id, t.id, 2); snd('mx:magic', h.x, h.z);
      for (let k = 0; k < 8; k++) KZ.push({ t: k * .25, f: () => { if (h.dead || t.dead || Math.hypot(t.x - h.x, t.z - h.z) > A.range + 8) return; const hp0 = t.hp; damage(t, v('dmg'), h); h.hp = Math.min(h.maxHp, h.hp + Math.max(0, hp0 - t.hp) * .8); poisonU(t, h); } }); },
    skhands: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Summon', 1, true); const x = t.x, z = t.z; vx('hands', x, z, A.radius); snd('mx:quake', x, z);
      KZ.push({ t: .5, f: () => { for (const e of foesAt(h, x, z, A.radius)) { damage(e, v('dmg'), h); stunU(e, v('stun')); poisonU(e, h); } } }); },
    sksouls: (h, t, v, A) => { h.rig && h.rig.play('Ranged_Magic_Spellcasting_Long', 1, true); vx('souls', h.id, 4.5, 1.5); snd('mx:whoomp', h.x, h.z);
      KZ.push({ t: 1.5, f: () => { if (h.dead) return; const foes = foesAt(h, h.x, h.z, A.radius).sort((a, b) => (b.def.hero ? 1 : 0) - (a.def.hero ? 1 : 0) || Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z)); if (!foes.length) return;
        for (let k = 0; k < 6; k++) { const e = foes[k % foes.length]; vx('soulB', h.x, h.z, e.x, e.z); KZ.push({ t: .35, f: () => { if (!e.dead) { damage(e, v('dmg'), h); poisonU(e, h); } } }); } snd('mx:magicHit', h.x, h.z); } }); },
    /* เงามรณะ */
    skpierce: (h, t, v, A) => { h.rig && h.rig.play('Melee_Dualwield_Attack_Stab', 1.3, true); const [dx, dz, L0] = dir(h, t), L = Math.min(A.range, L0), sx = h.x, sz = h.z; h.rot = Math.atan2(dx, dz); moveU(h, h.x + dx * L, h.z + dz * L, .22); vx('pierce', sx, sz, sx + dx * L, sz + dz * L); snd('mx:stab', h.x, h.z);
      KZ.push({ t: .22, f: () => { for (const [e] of onLine(h, sx, sz, dx, dz, L + 1.5, 2.2)) { damage(e, v('dmg'), h); vx('hit', e.x, e.z, 5); } } }); },
    sksmoke: (h, t, v, A) => { vx('smoke', h.x, h.z); snd('mx:whoomp', h.x, h.z); h.invisT = v('dur'); h.wwBonus = 0; h.target = null; if (h.state === 'attack') h.state = 'idle'; },
    skknives: (h, t, v, A) => { h.rig && h.rig.play('Throw', 1.2, true); const [dx, dz] = dir(h, t), a0 = Math.atan2(dx, dz), L = A.range, sx = h.x, sz = h.z; h.rot = a0; snd('mx:swing', h.x, h.z);
      for (const k of [-1, 0, 1]) { const a = a0 + k * .22, ex = Math.sin(a), ez = Math.cos(a), hit = onLine(h, sx, sz, ex, ez, L, 1.6)[0], d = hit ? hit[1] : L, dur = Math.max(.1, d / 70); vx('knife', sx, sz, sx + ex * d, sz + ez * d, dur);
        if (hit) KZ.push({ t: dur, f: () => { const e = hit[0]; if (e.dead) return; damage(e, v('dmg'), h); poisonU(e, h, 6 + 2 * (h.level || 1)); e.slowT = Math.max(e.slowT || 0, 2); vx('hit', e.x, e.z, 3); } }); } },
    skmark: (h, t, v, A) => { h.rig && h.rig.play('Use_Item', 1, true); vx('mark', t.id, 2.5); snd('mx:magic', t.x, t.z);
      KZ.push({ t: 2.5, f: () => { if (t.dead) return; const miss = 1 - t.hp / t.maxHp; vx('markB', t.x, t.z); snd('mx:explode', t.x, t.z); damage(t, v('dmg') * (1 + miss * 1.5), h); } }); },
    skshadow: (h, t, v, A) => { const hit = new Set(); h.invulT = Math.max(h.invulT || 0, 1.2);
      for (let n = 0; n < 4; n++) KZ.push({ t: n * .24, f: () => { if (h.dead) return; const e = foesAt(h, h.x, h.z, A.radius).filter(o => !hit.has(o)).sort((a, b) => (b.def.hero ? 1 : 0) - (a.def.hero ? 1 : 0) || Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; if (!e) return; hit.add(e);
        const a = Math.atan2(h.x - e.x, h.z - e.z), f = grid.nearestFree(e.x - Math.sin(a) * 2.4, e.z - Math.cos(a) * 2.4, 6); const x0 = h.x, z0 = h.z; if (f) { h.x = f.x; h.z = f.z; h.path = []; } h.rot = Math.atan2(e.x - h.x, e.z - h.z);
        h.rig && h.rig.play(n % 2 ? 'Melee_Dualwield_Attack_Chop' : 'Melee_Dualwield_Attack_Slice', 2, true); vx('shadow', x0, z0, e.x, e.z, n); snd('mx:slash', e.x, e.z); damage(e, v('dmg'), h); } }); }
  };
  const KIT_COL = { tank: 1, mage: 2, fighter: 0, skwar: 3, skmage: 4, skrogue: 5, orcblade: 0, orcseer: 2, orcchief: 1, neldh: 5, nelpriest: 2, nelkeeper: 4 };
  const VOX = d => d.voice || d.kay;
  function kayCast(h, id, t) { const A = ABILITIES[id], lv = h.ab[id], v = f => abVal(A, f, lv), M = A.mech || id; if (!KM[M]) return false;
    h.mana -= A.mana; h.cds[id] = A.cd; h.swingT = 0; h.hitDone = true; if (t && t.x != null && t !== h) h.rot = Math.atan2(t.x - h.x, t.z - h.z);
    const kit = h.def.kay; CT = THEMES[kit] ? kit : null; try { KM[M](h, t || h, v, A); vx('cast', h.id, KIT_COL[kit] || 0); if (CT) { const tt = t || h; vx('sig', THEMES[kit].kind, tt.x, tt.z, h.x, h.z); } } finally { CT = null; } { const tt = t || h; fxe('cast', h.x, h.z, { col: KIT_COL[kit] || 0, hex: THEMES[kit] ? THEME_HEX[THEMES[kit].kind] : undefined, tx: tt.x, tz: tt.z }); } snd('mx:vx_' + VOX(h.def) + '_eff', h.x, h.z);
    if (h.state === 'cast') { h.state = 'idle'; h.cast = null; } return true; }
  /* per-frame (host): skill timers, skill movement, burning, tornado speed */
  function kayTick(dt) {
    for (let i = KZ.length - 1; i >= 0; i--) { const z = KZ[i]; z.t -= dt; if (z.t <= 0) { KZ.splice(i, 1); CT = z.th || null; try { z.f(); } catch (e) { console.warn(e); } CT = null; } }
    for (let i = MOV.length - 1; i >= 0; i--) { const m = MOV[i], u = m.u; m.t += dt; const k = Math.min(1, m.t / m.dur); if (u.dead) { MOV.splice(i, 1); continue; } u.x = m.x0 + (m.x1 - m.x0) * k; u.z = m.z0 + (m.z1 - m.z0) * k; u.path = []; if (k >= 1) { MOV.splice(i, 1); m.onEnd && m.onEnd(); } }
    for (const u of units) { if (u.dead) continue;
      if (u.burnT > 0) { u.burnT -= dt; u.burnAcc = (u.burnAcc || 0) + u.burnD * dt; if (u.burnAcc >= 8) { const d = u.burnAcc; u.burnAcc = 0; damage(u, d, u.burnSrc && !u.burnSrc.dead ? u.burnSrc : null); if (Math.random() < .5) { CT = u.burnTh || null; vx('burn', u.id); CT = null; } } }
      if (u.redT > 0) u.redT -= dt; if (u.torT > 0) { u.torT -= dt; u.msB = (u.msB || 0) + .4; }
      if (u.psnT > 0) { u.psnT -= dt; u.psnAcc = (u.psnAcc || 0) + u.psnD * dt; if (u.psnAcc >= 8) { const d = u.psnAcc; u.psnAcc = 0; damage(u, d, u.psnSrc && !u.psnSrc.dead ? u.psnSrc : null); if (Math.random() < .5) vx('psn', u.id); } }
      if (u.weakT > 0) u.weakT -= dt; if (u.silT > 0) u.silT -= dt; if (u.undyT > 0) u.undyT -= dt; if (u.vampT > 0) u.vampT -= dt; }
    if (VX) VX.tick(dt); }
  function kaySpawn(u) { if (!u.def.kay || !kayReady(u.def.kay) || u.kayOn) return; const old = u.mesh, p = makeKayHero(THREE, u.def.kay, { height: u.def.height || 6.4, inject: fow.inject, shadows, team: PL(u.owner).hex });
    const keep = old.children.filter(c => c.geometry && c.geometry.type === 'RingGeometry'); for (const c of keep) p.root.add(c);
    scene.remove(old); u.mesh = p.root; u.rig = p; u.tool = null; u.nug = null; u.log = null; u.kayOn = true; scene.add(u.mesh); placeUnit(u); if (u.dead) p.play('Death01', 1, true); }
  /* chibi soldiers (human + undead): swap the stand-in figure for the KayKit one once the models are in */
  function kuSpawn(u) { if (u.kuOn || !KU[u.kind] || !kuReady(u.kind)) return; const old = u.mesh, p = makeKayUnit(THREE, KU[u.kind], { inject: fow.inject, shadows, team: PL(u.owner).hex });
    scene.remove(old); u.mesh = p.root; u.rig = p; u.cre = null; u.tool = p.tool; u.nug = p.gold; u.log = p.log; u.kuOn = true; fitRing(u); p.root.visible = old.visible; scene.add(u.mesh); placeUnit(u);
    if (u.dead) p.play('Death01', 1, true); }
  let kuT = 0; const kuSweep = dt => { kuT -= dt; if (kuT > 0) return; kuT = .5; for (const u of units) if (!u.kuOn && KU[u.kind]) kuSpawn(u); };
  try { VX = makeVFX(THREE, scene, { cap: 520 }); } catch (e) { console.warn('vfx', e); }
  if (VX) VX = themedVX(VX);
  const gore = createGore(THREE, scene, { heightAt, isVisible: (x, z) => fow.isVisible(x, z), patch: m => fow.patch(m) });
  const goreKind = t => { if (t.type === 'building') return t.def.wall ? ((PL(t.owner).tech.wall || 0) ? 'stone' : 'wood') : (PL(t.owner).race === 'demon' ? 'stone' : 'wood');
    const k = t.kind; if (/skel|lich|banshee/.test(k)) return 'bone'; if (/golem|giant|gargoyle/.test(k)) return 'stone'; if (/wisp|treant|treants/.test(k)) return k === 'wisp' ? 'spark' : 'wood';
    return t.owner !== NEU && PL(t.owner).race === 'demon' ? 'dark' : 'blood'; };
  function goreHit(t, sx, sz, real) {
    const y = heightAt(t.x, t.z) + (t.type === 'building' ? Math.min(6, (t.final && t.final.userData.height || 8) * .45) : (t.def.flying ? 7 : 1.9) * (t.def.hero ? 1.1 : 1));
    const p = Math.min(1, real / Math.max(30, (t.maxHp || 100) * .18));
    gore.hit(t.x, y, t.z, t.x - sx, t.z - sz, t.type === 'building' ? p * .6 : p, goreKind(t));
  }
  function doCast(h, id, t) {
    if (h.def.kay && kayCast(h, id, t)) return true;
    const A = ABILITIES[id], lv = h.ab[id], v = f => abVal(A, f, lv), M = A.mech || id;
    h.mana -= A.mana; h.cds[id] = A.cd;
    if (h.rig) h.rig.play('Punch_Jab', 1.2, true); h.swingT = 0; h.hitDone = true;
    const foes = (x, z, r) => units.filter(e => !e.dead && !e.hidden && enemy(h.owner, e.owner) && !e.def.flying && Math.hypot(e.x - x, e.z - z) < r + e.def.radius);
    if (M === 'holy') { t.hp = Math.min(t.maxHp, t.hp + v('heal')); burst(t.x, t.z, '#fff0a0', 3); }
    else if (M === 'shield') { h.invulT = v('dur'); }
    else if (M === 'resurrect') {
      let n = 0;
      for (const g of grave) { if (n >= A.count || T - g.t > 45 || enemy(g.owner, h.owner) || Math.hypot(g.x - h.x, g.z - h.z) > A.radius || g.used) continue; g.used = true; n++;
        if (units.includes(g.u)) { scene.remove(g.u.mesh); scene.remove(g.u.ring); units.splice(units.indexOf(g.u), 1); }
        const u = spawnUnit(g.kind, g.x, g.z, g.owner); burst(u.x, u.z, '#fff0a0', 2.5); }
      if (!n && h.owner === 0) toast('ไม่มีศพทหารใกล้ ๆ'); burst(h.x, h.z, '#fff0a0', A.radius / 3);
    }
    else if (M === 'blizzard') { zones.push({ kind: 'blizzard', x: t.x, z: t.z, r: A.radius, waves: v('waves'), dmg: v('dmg'), next: .3, src: h, owner: h.owner, fx: [] }); h.state = 'channel'; h.path = []; }
    else if (M === 'nova') { damage(t, v('dmg'), h); t.slowT = v('dur'); for (const e of foes(t.x, t.z, A.radius)) if (e !== t) { damage(e, v('dmg') * .5, h); e.slowT = v('dur'); } burst(t.x, t.z, '#a8e0ff', A.radius / 2.2); }
    else if (M === 'meteor') { zones.push({ kind: 'meteor', x: t.x, z: t.z, r: A.radius, dmg: v('dmg'), delay: 1.3, src: h, owner: h.owner }); }
    else if (M === 'coil') { shoot(h, t, v('dmg'), 3.5, { missile: 'orbG' }); }
    else if (M === 'bolt') { shoot(h, t, v('dmg'), 3.5, { missile: A.missile || 'hammer', stun: v('stun') }); }
    else if (M === 'clap') { const r = v('radius'); for (const e of foes(h.x, h.z, r)) { damage(e, v('dmg'), h); e.slowT = v('dur'); } burst(h.x, h.z, '#e8d8a0', r / 2); }
    else if (M === 'windwalk') { h.invisT = v('dur'); h.wwBonus = v('bonus'); h.target = null; if (h.state === 'attack') h.state = 'idle'; burst(h.x, h.z, '#ffffff', 2); }
    else if (M === 'bladestorm') { h.invulT = v('dur'); zones.push({ kind: 'spin', x: h.x, z: h.z, r: A.radius, waves: Math.round(v('dur') / .5), dmg: v('dmg'), next: .1, src: h, owner: h.owner, fx: [] }); }
    else if (M === 'chain') { let cur = t, d0 = v('dmg'); const hit = new Set(), pts = [{ x: h.x, z: h.z }];
      for (let k = 0; k <= A.bounce && cur; k++) { hit.add(cur); pts.push({ x: cur.x, z: cur.z }); damage(cur, d0, h); d0 *= .85; cur = units.filter(e => !e.dead && !hit.has(e) && enemy(h.owner, e.owner) && !e.hidden && Math.hypot(e.x - cur.x, e.z - cur.z) < 20).sort((a, b) => Math.hypot(a.x - cur.x, a.z - cur.z) - Math.hypot(b.x - cur.x, b.z - cur.z))[0]; }
      bolt(pts); }
    else if (M === 'wolves') { for (let k = 0; k < v('count'); k++) { const f = grid.nearestFree(h.x + Math.cos(h.rot + k * 2) * 4, h.z + Math.sin(h.rot + k * 2) * 4, 8) || { x: h.x + 3, z: h.z }; const w = spawnUnit(A.summon || 'spiritwolf', f.x, f.z, h.owner); w.life = A.life; burst(w.x, w.z, '#5a9aff', 2); } }
    else if (M === 'farsight') { zones.push({ kind: 'sight', x: t.x, z: t.z, r: v('radius'), t: A.dur, owner: h.owner }); }
    else if (M === 'tranq') { zones.push({ kind: 'tranq', x: h.x, z: h.z, r: A.radius, waves: v('waves'), dmg: v('heal'), next: .2, src: h, owner: h.owner, fx: [] }); h.state = 'channel'; h.path = []; }
    else if (M === 'quake') { zones.push({ kind: 'quake', x: t.x, z: t.z, r: A.radius, waves: v('waves'), dmg: v('dmg'), next: .2, src: h, owner: h.owner, fx: [] }); h.state = 'channel'; h.path = []; }
    else if (M === 'shockwave') { const ang = Math.atan2(t.z - h.z, t.x - h.x), L = 34; h.rot = Math.atan2(t.x - h.x, t.z - h.z);
      for (const e of units) { if (e.dead || !enemy(h.owner, e.owner) || e.def.flying) continue; const dx = e.x - h.x, dz = e.z - h.z, along = dx * Math.cos(ang) + dz * Math.sin(ang), side = Math.abs(-dx * Math.sin(ang) + dz * Math.cos(ang)); if (along > 0 && along < L && side < 3.5 + e.def.radius) damage(e, v('dmg'), h); }
      for (let k = 1; k <= 8; k++) setTimeout(() => burst(h.x + Math.cos(ang) * k * 4, h.z + Math.sin(ang) * k * 4, '#d8b070', 1.6), k * 40); }
    else if (M === 'stomp') { const r = v('radius'); for (const e of foes(h.x, h.z, r)) { damage(e, v('dmg'), h); e.stunT = Math.max(e.stunT || 0, v('stun')); } burst(h.x, h.z, '#d8b070', r / 2); }
    else if (M === 'avatar') { h.avatarT = v('dur'); heroStats(h); h.hp = Math.min(h.maxHp, h.hp + 500); burst(h.x, h.z, '#f2c14e', 4); }
    snd({ holy: 'heal', tranq: 'heal', resurrect: 'heal', shield: 'shield', avatar: 'shield', blizzard: 'magic', nova: 'magic', windwalk: 'magic', wolves: 'magic', farsight: 'magic', bolt: 'zap', coil: 'zap', clap: 'quake', stomp: 'quake', shockwave: 'quake', quake: 'quake', chain: 'thunder', bladestorm: 'slash', meteor: 'fire' }[M] || 'magic', t && t.x != null ? t.x : h.x, t && t.z != null ? t.z : h.z);
    if (h.state === 'cast') { h.state = 'idle'; h.cast = null; }
    return true;
  }
  const zoneGeo = new THREE.RingGeometry(.92, 1, 40).rotateX(-Math.PI / 2), shardGeo = new THREE.OctahedronGeometry(.35, 0), shardMat = new THREE.MeshBasicMaterial({ color: '#d8f0ff' });
  function updateZones(dt) {
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i];
      if (!z.ring) { z.ring = new THREE.Mesh(zoneGeo, new THREE.MeshBasicMaterial({ color: { meteor: '#ff8a3a', spin: '#ff6a5a', sight: '#9be27a', quake: '#b08a5a', tranq: '#9be27a' }[z.kind] || '#a8e0ff', transparent: true, opacity: .7, depthTest: false })); z.ring.scale.setScalar(z.r); z.ring.renderOrder = 7; z.ring.position.set(z.x, Math.max(heightAt(z.x, z.z), 0) + .4, z.z); scene.add(z.ring);
        if (z.kind === 'meteor') { z.rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), new THREE.MeshBasicMaterial({ color: '#ff6a2a' })); scene.add(z.rock); } }
      let done = false;
      if (z.kind === 'spin') {
        if (z.src.dead) done = true; else { z.x = z.src.x; z.z = z.src.z; z.ring.position.set(z.x, Math.max(heightAt(z.x, z.z), 0) + .4, z.z); z.src.rot += dt * 18; z.next -= dt;
          if (z.next <= 0) { z.next = .5; z.waves--; for (const e of units) if (!e.dead && enemy(z.owner, e.owner) && !e.def.flying && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.def.radius) damage(e, z.dmg, z.src); if (z.waves <= 0) done = true; } }
      } else if (z.kind === 'tranq') {
        if (z.src.dead || z.src.state !== 'channel') done = true;
        else { z.next -= dt; if (z.next <= 0) { z.next = 1; z.waves--; for (const u of units) if (!u.dead && !enemy(z.owner, u.owner) && !u.def.siege && Math.hypot(u.x - z.x, u.z - z.z) < z.r) { u.hp = Math.min(u.maxHp, u.hp + z.dmg); } burst(z.x, z.z, '#9be27a', z.r / 2.5); if (z.waves <= 0) { done = true; z.src.state = 'idle'; } } }
      } else if (z.kind === 'sight') { z.t -= dt; z.ring.visible = z.owner === 0; if (z.t <= 0) done = true; }
      else if (z.kind === 'quake') {
        if (z.src.dead || z.src.state !== 'channel') done = true;
        else { z.next -= dt; if (z.next <= 0) { z.next = 1; z.waves--;
          for (const e of units) if (!e.dead && enemy(z.owner, e.owner) && !e.def.flying && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.def.radius) { damage(e, z.dmg, z.src); e.slowT = 1.2; }
          for (const b of buildings) if (enemy(z.owner, b.owner) && Math.hypot(b.x - z.x, b.z - z.z) < z.r + b.size / 2) damage(b, 50, z.src);
          burst(z.x + (Math.random() - .5) * z.r, z.z + (Math.random() - .5) * z.r, '#8a6a44', 3); if (z.waves <= 0) { done = true; z.src.state = 'idle'; } } }
      } else if (z.kind === 'blizzard') {
        if (z.src.dead || z.src.state !== 'channel') done = true;
        else { z.next -= dt; if (z.next <= 0) { z.next = .8; z.waves--;
          for (const e of units) if (!e.dead && enemy(z.owner, e.owner) && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.def.radius) damage(e, z.dmg, z.src);
          for (const b of buildings) if (enemy(z.owner, b.owner) && Math.hypot(b.x - z.x, b.z - z.z) < z.r + b.size / 2) damage(b, z.dmg * .5, z.src);
          for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * z.r, m = new THREE.Mesh(shardGeo, shardMat); m.position.set(z.x + Math.cos(a) * r, 18 + Math.random() * 6, z.z + Math.sin(a) * r); scene.add(m); z.fx.push(m); }
          if (z.waves <= 0) { done = true; z.src.state = 'idle'; } } }
        for (let k = z.fx.length - 1; k >= 0; k--) { const m = z.fx[k]; m.position.y -= dt * 40; if (m.position.y < heightAt(m.position.x, m.position.z)) { scene.remove(m); z.fx.splice(k, 1); } }
        if (done) for (const m of z.fx) scene.remove(m);
      } else if (z.kind === 'meteor') {
        z.delay -= dt; const k = Math.max(0, z.delay / 1.3);
        z.rock.position.set(z.x + k * 30, heightAt(z.x, z.z) + 2 + k * 60, z.z - k * 20);
        if (z.delay <= 0) { done = true; burst(z.x, z.z, '#ff8a3a', z.r / 1.6); snd('big', z.x, z.z);
          for (const e of units) if (!e.dead && enemy(z.owner, e.owner) && !e.def.flying && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.def.radius) { damage(e, z.dmg, z.src); e.stunT = 2; }
          for (const b of buildings) if (enemy(z.owner, b.owner) && Math.hypot(b.x - z.x, b.z - z.z) < z.r + b.size / 2) damage(b, z.dmg, z.src); }
      }
      if (done) { scene.remove(z.ring); if (z.rock) scene.remove(z.rock); zones.splice(i, 1); }
    }
  }
  const boltMat = new THREE.LineBasicMaterial({ color: '#bfe4ff' });
  function bolt(pts) { const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p.x, Math.max(heightAt(p.x, p.z), 0) + 4, p.z))); const l = new THREE.Line(g, boltMat); scene.add(l); setTimeout(() => scene.remove(l), 350); }
  let auraT = 0;
  function auras() {
    for (const u of units) { u.auraArmor = 0; u.auraRegen = 0; u.asAura = 0; u.msAura = 0; u.hpAura = 0; u.lsAura = 0; u.dmgAura = 0; }
    for (const b of buildings) if (b.done && b.def.wellHeal) for (const u of units) if (!u.dead && u.owner === b.owner && u.hp < u.maxHp && Math.hypot(u.x - b.x, u.z - b.z) < 18) u.hp = Math.min(u.maxHp, u.hp + b.def.wellHeal * .5);
    for (const h of units) { if (!h.def.hero || h.dead) continue;
      for (const id of h.def.abilities) { const A = ABILITIES[id], lv = h.ab[id], m = A.mech || id; if (!lv || A.target !== 'passive' || !A.radius) continue;
        for (const u of units) { if (u.dead || enemy(u.owner, h.owner) || Math.hypot(u.x - h.x, u.z - h.z) > A.radius) continue;
          if (m === 'devotion') u.auraArmor = Math.max(u.auraArmor, A.armor[lv - 1]);
          if (m === 'brilliance') u.auraRegen = Math.max(u.auraRegen, A.regen[lv - 1]);
          if (m === 'endurance') { u.asAura = Math.max(u.asAura, A.as[lv - 1]); u.msAura = Math.max(u.msAura, A.ms[lv - 1]); if (A.hpregen) u.hpAura = Math.max(u.hpAura, A.hpregen[lv - 1]); }
          if (m === 'trueshot' && atk(u) && atk(u).missile) u.dmgAura = Math.max(u.dmgAura, A.bonus[lv - 1]);
          if (m === 'vamp' && !(atk(u) && atk(u).missile)) u.lsAura = Math.max(u.lsAura, A.steal[lv - 1]); } }
    }
  }
  function buy(shop, item) {
    const I = ITEMS[item], pl = PL(shop.owner);
    const h = units.filter(u => u.def.hero && !u.dead && u.owner === shop.owner && Math.hypot(u.x - shop.x, u.z - shop.z) < 26 && u.items.includes(null)).sort((a, b) => Math.hypot(a.x - shop.x, a.z - shop.z) - Math.hypot(b.x - shop.x, b.z - shop.z))[0];
    if (!h) { if (shop.owner === 0) toast('ต้องมีฮีโร่ยืนใกล้ร้าน (และช่องของว่าง)'); return false; }
    if (pl.gold < I.gold) { if (shop.owner === 0) toast('ทองไม่พอ'); return false; }
    pl.gold -= I.gold; h.items[h.items.indexOf(null)] = item; heroStats(h); if (shop.owner === 0) toast(`${h.def.name} ได้ ${I.name}`); return true;
  }
  function useItem(h, slot) {
    const k = h.items[slot]; if (!k || h.dead) return false; const I = ITEMS[k];
    if (!I.use) { if (h.owner === 0) toast(I.desc + ' (ติดตัวอยู่แล้ว)'); return false; }
    if (I.use.heal) { h.hp = Math.min(h.maxHp, h.hp + I.use.heal); burst(h.x, h.z, '#ff8a8a', 2); }
    if (I.use.mana) { h.mana = Math.min(h.maxMana, h.mana + I.use.mana); burst(h.x, h.z, '#8ab0ff', 2); }
    if (I.use.tp) { const hall = buildings.find(b => b.owner === h.owner && b.done && HALLS.includes(b.kind)); if (!hall) return false;
      const group = units.filter(u => !u.dead && u.owner === h.owner && !u.hidden && Math.hypot(u.x - h.x, u.z - h.z) < 16);
      group.forEach((u, i) => { const f = grid.nearestFree(hall.x + hall.size / 2 + 6 + (i % 4) * 3.5, hall.z + Math.floor(i / 4) * 3.5, 12) || { x: hall.x + 14, z: hall.z }; burst(u.x, u.z, '#e8d8a0', 2); u.x = f.x; u.z = f.z; u.path = []; u.state = 'idle'; u.target = null; burst(u.x, u.z, '#e8d8a0', 2); }); }
    h.items[slot] = null; heroStats(h); return true;
  }
  const heroCount = o => units.filter(u => u.owner === o && u.def.hero && !u.dead).length + PL(o).fallen.length + buildings.reduce((n, b) => n + (b.owner === o ? b.queue.filter(q => UNITS[q.kind].hero).length : 0), 0);
  const hasHero = (o, k) => units.some(u => u.owner === o && u.kind === k && !u.dead) || PL(o).fallen.some(h => h.kind === k) || buildings.some(b => b.owner === o && b.queue.some(q => q.kind === k));
  function revive(b, h) {
    const pl = PL(b.owner), cost = { gold: 110 + h.level * 40, wood: 0 };
    if (!b.done || !b.def.trains || !b.def.trains.includes(h.kind) || !pl.fallen.includes(h) || b.queue.length >= (b.def.queueMax || 5)) return false;
    if (!canAfford(cost, b.owner, b.owner === 0)) return false;
    pay(cost, b.owner); pl.fallen.splice(pl.fallen.indexOf(h), 1); pl.popUsed += h.def.pop;
    b.queue.push({ kind: h.kind, t: 0, total: 25 + h.level * 4, revive: h, gold: cost.gold, wood: 0 }); return true;
  }
  /* bots: learn skills and cast on their own */
  function heroAI(h) {
    if (h.points) { const order = [h.def.abilities[4], h.def.abilities[3], h.def.abilities[0], h.def.abilities[1], h.def.abilities[2]].filter(Boolean); for (const id of order) if (learn(h, id)) break; }
    if (h.stunT > 0 || h.state === 'channel' || h.state === 'cast') return;
    const ok = id => h.ab[id] && (h.cds[id] || 0) <= 0 && h.mana >= ABILITIES[id].mana;
    let X = null; const ab = m => { X = h.def.abilities.find(id => (ABILITIES[id].mech || id) === m && ok(id)) || null; return !!X; };
    const near = units.filter(e => !e.dead && !e.hidden && enemy(h.owner, e.owner) && !e.def.flying && Math.hypot(e.x - h.x, e.z - h.z) < 28);
    const hurt = units.filter(a => !a.dead && a.owner === h.owner && !a.def.siege && a.hp < a.maxHp * .55 && Math.hypot(a.x - h.x, a.z - h.z) < 30).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (ab('holy') && hurt) return cast(h, X, hurt);
    if (ab('shield') && h.hp < h.maxHp * .3 && near.length) return cast(h, X);
    if (ab('resurrect') && grave.filter(g => !g.used && T - g.t < 40 && g.owner === h.owner && Math.hypot(g.x - h.x, g.z - h.z) < 40).length >= 4) return cast(h, X);
    if (ab('tranq') && units.filter(a => !a.dead && a.owner === h.owner && a.hp < a.maxHp * .6 && Math.hypot(a.x - h.x, a.z - h.z) < 25).length >= 5) return cast(h, X);
    if (!near.length) return;
    const tgt = near.find(e => e.def.hero) || near.sort((a, b) => b.hp - a.hp)[0];
    if (h.silT > 0) return;
    { const n = r => near.filter(e => Math.hypot(e.x - h.x, e.z - h.z) < r).length, P_ = { x: tgt.x, z: tgt.z };
      if (ab('skking') && h.hp < h.maxHp * .35) return cast(h, X); if (ab('sksoul') && n(16) >= 3) return cast(h, X, P_); if (ab('skscream') && n(12) >= 2) return cast(h, X);
      if (ab('skhook') && (tgt.def.hero || (atk(tgt) && atk(tgt).range > 5))) return cast(h, X, P_); if (ab('skbash') && Math.hypot(tgt.x - h.x, tgt.z - h.z) < 18) return cast(h, X, P_);
      if (ab('sksouls') && near.length >= 2) return cast(h, X); if (ab('skhands') && near.length >= 3) return cast(h, X, P_); if (ab('skcircle') && near.length >= 2) return cast(h, X, P_);
      if (ab('skdrain') && Math.hypot(tgt.x - h.x, tgt.z - h.z) < 24) return cast(h, X, tgt); if (ab('skskull')) return cast(h, X, P_);
      if (ab('skshadow') && n(18) >= 2) return cast(h, X); if (ab('skmark') && Math.hypot(tgt.x - h.x, tgt.z - h.z) < 20 && (tgt.def.hero || tgt.hp > 300)) return cast(h, X, tgt);
      if (ab('sksmoke') && h.hp < h.maxHp * .4) return cast(h, X); if (ab('skpierce') && Math.hypot(tgt.x - h.x, tgt.z - h.z) < 18) return cast(h, X, P_); if (ab('skknives')) return cast(h, X, P_);
      if (ab('tornado') && n(12) >= 3) return cast(h, X); if (ab('lroar') && n(14) >= 3) return cast(h, X); if (ab('sunburst') && near.length >= 4) return cast(h, X, P_);
      if (ab('stormcut') && near.length >= 3) return cast(h, X, P_); if (ab('lslam') && n(12) >= 3) return cast(h, X); if (ab('frain') && near.length >= 4) return cast(h, X, P_);
      if (ab('fortress') && n(12) >= 3) return cast(h, X); if (ab('axespin') && n(9) >= 2) return cast(h, X); if (ab('axeleap')) return cast(h, X, P_); if (ab('boomer')) return cast(h, X, P_);
      if (ab('lchain') && tgt.def.hero) return cast(h, X, P_); if (ab('lcharge')) return cast(h, X, P_); if (ab('fball')) return cast(h, X, P_); if (ab('phoenix') && near.length >= 2) return cast(h, X, P_); if (ab('fwall') && near.length >= 3) return cast(h, X, P_); if (ab('lchain')) return cast(h, X, P_); }
    if (ab('bolt')) return cast(h, X, tgt);
    if (ab('avatar') && near.length >= 4) return cast(h, X);
    if (ab('clap') && near.filter(e => Math.hypot(e.x - h.x, e.z - h.z) < 12).length >= 3) return cast(h, X);
    if (ab('meteor') && near.length >= 5) return cast(h, X, { x: tgt.x, z: tgt.z });
    if (ab('blizzard') && near.length >= 3 && h.mana > 140) return cast(h, X, { x: tgt.x, z: tgt.z });
    if (ab('nova')) return cast(h, X, tgt);
    if (ab('coil')) return cast(h, X, tgt);
    if (ab('bladestorm') && near.filter(e => Math.hypot(e.x - h.x, e.z - h.z) < 10).length >= 4) return cast(h, X);
    if (ab('windwalk') && h.hp < h.maxHp * .25) { cast(h, X); const home = buildings.find(b => b.owner === h.owner && HALLS.includes(b.kind)); if (home) moveTo([h], home.x, home.z); return; }
    if (ab('chain') && near.length >= 2) return cast(h, X, tgt);
    if (ab('wolves')) return cast(h, X);
    if (ab('stomp') && near.filter(e => Math.hypot(e.x - h.x, e.z - h.z) < 10).length >= 3) return cast(h, X);
    if (ab('shockwave') && near.length >= 2) return cast(h, X, { x: tgt.x, z: tgt.z });
    if (ab('quake') && near.length >= 6) return cast(h, X, { x: tgt.x, z: tgt.z });
  }
  /* neutral camps: guard the camp, chase a little, then walk home and heal */
  function creepAI(u, think, dt) {
    const leash = u.def.boss ? 34 : 30, d = Math.hypot(u.x - u.camp.x, u.z - u.camp.z);
    if (u.leash) { u.hp = Math.min(u.maxHp, u.hp + u.maxHp * .25 * dt); if (u.state === 'idle' || d < 3) { u.leash = false; u.state = 'idle'; } return; }
    if ((u.state === 'attack' && d > leash) || (u.state === 'idle' && d > 6)) { u.target = null; u.leash = u.state === 'attack'; goTo(u, { x: u.home.x, z: u.home.z, r: 1 }, 'move'); return; }
    if (u.state === 'idle' && think) { const e = findEnemy(u, 18); if (e && Math.hypot(e.x - u.camp.x, e.z - u.camp.z) < 22) { u.target = e; u.after = 'idle'; u.state = 'attack'; u.chaseT = 0; } }
  }
  function shoot(from, target, dmg, height = 3.2, a = from.def.attack) {
    if (from.kuOn && height === 3.2) height = (KU[from.kind].height || 3) * .7;
    const [geo, mat] = MIS[a.missile] || MIS.arrow; const m = new THREE.Mesh(geo, mat);
    const sy = (from.type === 'building' ? (from.final.userData.height || 10) * .85 : height) + heightAt(from.x, from.z);
    m.position.set(from.x, sy, from.z); scene.add(m);
    EV.push(['m', a.missile || 'arrow', Math.round(from.x * 10) / 10, Math.round(sy * 10) / 10, Math.round(from.z * 10) / 10, target.id]);
    const ms = { m, x0: from.x, y0: sy, z0: from.z, target, dmg, src: from, t: 0, owner: from.owner, splash: a.splash || 0, bld: a.bld || 1, slow: a.missile === 'rock' ? .7 : 1, stun: a.stun || 0, chill: a.chill || 0, kind: a.missile || 'arrow' };
    launch(ms, target); missiles.push(ms);
  }
  /* Dec 2026: an idle worker of a human player gets on with whatever is close by — a building site, a damaged building, a gold mine, trees */
  function autoWork(u, dt) {
    if (u.state !== 'idle' || u.hold || u.militia > 0) { u.idleT = 0; return; }
    const pl = PL(u.owner); if (!pl || pl.ai || pl.neutral) return;
    u.idleT = (u.idleT || 0) + dt; if (u.idleT < 1.2) return;
    u.autoT = (u.autoT || 0) - dt; if (u.autoT > 0) return; u.autoT = .8;
    const R = 24, d = e => Math.hypot(e.x - u.x, e.z - u.z) - (e.size || 0) / 2;
    let best = null, bd = R;
    for (const b of buildings) if (!b.dead && b.owner === u.owner && !b.done && d(b) < bd) { bd = d(b); best = b; }
    if (best) { u.idleT = 0; return build(u, best); }
    bd = R; for (const b of buildings) if (!b.dead && b.owner === u.owner && b.done && b.hp < b.maxHp * .97 && d(b) < bd) { bd = d(b); best = b; }
    if (best) { u.idleT = 0; return repair(u, best); }
    bd = 40; for (const m of mines) if (m.gold > 0 && d(m) < bd) { bd = d(m); best = m; }
    if (best) { u.idleT = 0; return gather(u, best); }
    const t = grid.nearestTree(u.x, u.z, 16); if (t && t.wood > 0) { u.idleT = 0; return gather(u, t); }
  }
  /* boss dragon: circles its island while nothing is near, comes back to its spot to fight; a fire breath sweeps a line */
  function bossCircle(u, dt) {
    const body = u.mesh.children[0]; if (!body) return;
    const calm = u.state === 'idle' && !u.dead;
    u.circK = Math.max(0, Math.min(1, (u.circK || 0) + (calm ? dt * .4 : -dt * 1.2)));
    u.circA = (u.circA || 0) + dt * .32;
    const R = 16 * u.circK, wx = Math.cos(u.circA) * R, wz = Math.sin(u.circA) * R, c = Math.cos(-u.mesh.rotation.y), sn = Math.sin(-u.mesh.rotation.y);
    if (!body.userData.y0) body.userData.y0 = body.position.y;
    body.position.x = wx * c - wz * sn; body.position.z = wx * sn + wz * c; body.position.y = body.userData.y0 + Math.sin(T * 1.3) * .8 + u.circK * 3;
    const tan = Math.atan2(-Math.sin(u.circA), Math.cos(u.circA)) ; body.rotation.y = (tan - u.mesh.rotation.y) * u.circK; body.rotation.z = -.25 * u.circK;
  }
  function bossBreath(u, t) {
    const B = u.def.breath, d = Math.hypot(t.x - u.x, t.z - u.z); if (d > B.len) return false;
    if (B.nova) {   /* leviathan's tidal wave / titan's ground slam: everything round the boss is hit */
      fxe('bossAtk', u.x, u.z, { k: u.def.bossK, r: B.radius }); snd('boom', u.x, u.z);
      KZ.push({ t: .35, f: () => { if (u.dead) return; for (const e of [...units, ...buildings]) { if (e.dead || !enemy(u.owner, e.owner) || (e.def && e.def.flying)) continue; if (Math.hypot(e.x - u.x, e.z - u.z) < B.radius + (e.type === 'building' ? e.size / 2 : 0)) damage(e, B.dmg, u); } } });
      return true; }
    const ux = (t.x - u.x) / (d || 1), uz = (t.z - u.z) / (d || 1);
    for (const e of [...units, ...buildings]) { if (e.dead || !enemy(u.owner, e.owner) || (e.def && e.def.flying)) continue; const rx = e.x - u.x, rz = e.z - u.z, along = rx * ux + rz * uz; if (along < 0 || along > B.len) continue; if (Math.abs(rx * uz - rz * ux) > B.width + (e.type === 'building' ? e.size / 2 : 0)) continue; damage(e, B.dmg, u); }
    if (B.slow) for (const e of units) { if (e.dead || !enemy(u.owner, e.owner)) continue; const rx = e.x - u.x, rz = e.z - u.z, along = rx * ux + rz * uz; if (along > 0 && along < B.len && Math.abs(rx * uz - rz * ux) < B.width + 1) e.slowT = Math.max(e.slowT || 0, B.slow); }
    if (B.meteors) for (let m = 0; m < B.meteors; m++) { const mx = t.x + (Math.random() - .5) * 16, mz = t.z + (Math.random() - .5) * 16; fxe('bossMet', mx, mz, { d: .5 + m * .35 }); KZ.push({ t: 1.1 + m * .35, f: () => { if (u.dead) return; for (const e of [...units, ...buildings]) if (!e.dead && enemy(u.owner, e.owner) && !(e.def && e.def.flying) && Math.hypot(e.x - mx, e.z - mz) < 5 + (e.type === 'building' ? e.size / 2 : 0)) damage(e, 45, u); } }); }
    fxe('bossAtk', u.x, u.z, { k: u.def.bossK, tx: Math.round(u.x + ux * B.len), tz: Math.round(u.z + uz * B.len) });
    snd('boom', u.x, u.z); fxe('cast', u.x + ux * B.len * .5, u.z + uz * B.len * .5, { col: 0, tx: u.x + ux * B.len, tz: u.z + uz * B.len });
    return true;
  }
  /* arrows, spears and boulders fly a real ballistic arc (gravity) aimed at where the target is; the end bends onto the target if it moved */
  const BAL = { arrow: { v: 62, g: 26 }, spear: { v: 52, g: 26 }, rock: { v: 36, g: 30 } };
  const aimY = t => heightAt(t.x, t.z) + (t.type === 'building' ? Math.min(6, (t.final && t.final.userData.height || 8) * .45) : (t.def && t.def.flying ? 7 : 1.9));
  function launch(s, t) {
    const B = BAL[s.kind]; if (!B || !t) return;
    const ax = t.x, az = t.z, ay = aimY(t), d = Math.hypot(ax - s.x0, az - s.z0), T = Math.max(.22, d / B.v);
    s.bal = { ax, ay, az, T, g: B.g, vx: (ax - s.x0) / T, vz: (az - s.z0) / T, vy: (ay - s.y0) / T + .5 * B.g * T };
  }
  function ballistic(s, t, dt) {
    const b = s.bal; s.t += dt / b.T; const k = Math.min(1, s.t), tt = k * b.T, kk = k * k;
    const tx = t ? t.x : b.ax, tz = t ? t.z : b.az, ty = t ? aimY(t) : b.ay;
    const x = s.x0 + b.vx * tt + (tx - b.ax) * kk, z = s.z0 + b.vz * tt + (tz - b.az) * kk, y = s.y0 + b.vy * tt - .5 * b.g * tt * tt + (ty - b.ay) * kk;
    const px = s.m.position.x, py = s.m.position.y, pz = s.m.position.z;
    s.m.position.set(x, y, z); if (Math.abs(x - px) + Math.abs(y - py) + Math.abs(z - pz) > 1e-4) s.m.lookAt(x + (x - px), y + (y - py), z + (z - pz));
    s.m.visible = fow.isVisible(x, z);
    return k;
  }
  /* an arrow that hit (or missed) stays where it landed for a while */
  function stickArrow(s, t, hitOk) {
    if (s.kind !== 'arrow' && s.kind !== 'spear') return;
    const p = s.m.position, dir = new THREE.Vector3(); s.m.getWorldDirection(dir);
    if (hitOk && t && t.type === 'unit' && t.mesh && !t.dead && !t.def.flying) gore.stick(t.mesh, p.clone().addScaledVector(dir, .4), dir, 3.5);
    else if (hitOk && t && t.type === 'building' && t.final) gore.stick(t.final, p.clone().addScaledVector(dir, .6), dir, 8);
    else { const gx = p.x + dir.x * 2, gz = p.z + dir.z * 2; gore.stick(null, new THREE.Vector3(gx, heightAt(gx, gz) + .5, gz), new THREE.Vector3(dir.x, -Math.max(.6, Math.abs(dir.y)), dir.z), 7); }
  }
  function updateMissiles(dt) {
    for (let i = missiles.length - 1; i >= 0; i--) {
      const s = missiles[i], t = s.target;
      if (s.bal) { const k = ballistic(s, alive(t) ? t : null, dt); if (k < 1) continue;
        const ok = alive(t) && !(pas(t, 'evasion') && !s.stun && Math.random() < ABILITIES.evasion.chance[pas(t, 'evasion') - 1]);
        if (ok) { damage(t, s.dmg * (t.type === 'building' ? s.bld : 1), s.src); if (s.stun && t.type === 'unit') t.stunT = s.stun; if (s.chill && t.type === 'unit') t.slowT = s.chill; }
        const tx = s.m.position.x, tz = s.m.position.z;
        if (s.splash || s.slow < 1) snd('boom', tx, tz);
        if (s.splash) { burst(tx, tz, '#ffb347', s.splash * .7); gore.hit(tx, heightAt(tx, tz) + .5, tz, 0, 0, .8, 'stone'); for (const e of units) if (e !== t && !e.dead && !e.def.flying && enemy(s.owner, e.owner) && Math.hypot(e.x - tx, e.z - tz) < s.splash) damage(e, s.dmg * .5, s.src); for (const b of buildings) if (b !== t && enemy(s.owner, b.owner) && Math.hypot(b.x - tx, b.z - tz) < s.splash + b.size / 2) damage(b, s.dmg * .5 * s.bld, s.src); }
        stickArrow(s, t, ok);
        scene.remove(s.m); missiles.splice(i, 1); continue; }
      const tx = t.x, tz = t.z, ty = heightAt(tx, tz) + (t.type === 'building' ? 5 : 2.8);
      const d = Math.hypot(tx - s.x0, tz - s.z0); const dur = Math.max(.15, d / (75 * s.slow)); s.t += dt / dur;
      const k = Math.min(1, s.t), x = s.x0 + (tx - s.x0) * k, z = s.z0 + (tz - s.z0) * k, y = s.y0 + (ty - s.y0) * k + Math.sin(Math.PI * k) * d * .08;
      const px = s.m.position.x, py = s.m.position.y, pz = s.m.position.z;
      s.m.position.set(x, y, z); s.m.lookAt(x + (x - px), y + (y - py), z + (z - pz));
      s.m.visible = fow.isVisible(x, z);
      if (k >= 1) {
        if (alive(t) && !(pas(t, 'evasion') && !s.stun && Math.random() < ABILITIES.evasion.chance[pas(t, 'evasion') - 1])) { damage(t, s.dmg * (t.type === 'building' ? s.bld : 1), s.src); if (s.stun && t.type === 'unit') t.stunT = s.stun; if (s.chill && t.type === 'unit') t.slowT = s.chill; }
        if (s.splash || s.slow < 1) snd('boom', tx, tz);
        if (s.splash) { burst(tx, tz, '#ffb347', s.splash * .7); for (const e of units) if (e !== t && !e.dead && !e.def.flying && enemy(s.owner, e.owner) && Math.hypot(e.x - tx, e.z - tz) < s.splash) damage(e, s.dmg * .5, s.src); for (const b of buildings) if (b !== t && enemy(s.owner, b.owner) && Math.hypot(b.x - tx, b.z - tz) < s.splash + b.size / 2) damage(b, s.dmg * .5 * s.bld, s.src); }
        scene.remove(s.m); missiles.splice(i, 1);
      }
    }
  }
  function swingAnim(u) { const a = atk(u).anim; return Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a; }
  /* one unit fighting its target; returns false when the target is gone */
  function fight(u, dt, holdGround) {
    const t = u.target;
    if (!alive(t) || (t.type === 'unit' && ((t.invisT > 0 && enemy(u.owner, t.owner)) || ((t.hidden || !visibleTo(u.owner, t)) && edgeDist(u, t) > 8)))) { u.target = null; return false; }
    const a = atk(u), d = edgeDist(u, t);
    if (u.swingT != null) {   // mid-swing: finish it
      u.swingT += dt; face(u, Math.atan2(t.x - u.x, t.z - u.z), dt);
      if (!u.hitDone && u.swingT >= a.hit) { u.hitDone = true; let dmg = (a.dmg[0] + Math.random() * (a.dmg[1] - a.dmg[0])) * (1 + (u.def.creep ? 0 : PL(u.owner).tech.weapon * .12)) * (PL(u.owner).blessed ? 1.1 : 1) * (1 + (u.dmgAura || 0)); if (pas(u, 'bash') && t.type === 'unit' && Math.random() < ABILITIES.bash.chance[pas(u, 'bash') - 1]) { dmg += ABILITIES.bash.bonus; t.stunT = Math.max(t.stunT || 0, ABILITIES.bash.stun); burst(t.x, t.z, '#e8d8a0', 1.5); } if (pas(u, 'crit') && Math.random() < ABILITIES.crit.chance) { dmg *= ABILITIES.crit.mult[pas(u, 'crit') - 1]; burst(t.x, t.z, '#ff4a3a', 1.6); } if (u.invisT > 0) { dmg += u.wwBonus || 0; u.invisT = 0; burst(t.x, t.z, '#ffffff', 1.6); } if (u.def.siege) u.mesh.userData.fire = 1; if (a.missile) shoot(u, t, dmg, 3.2, a); else if (pas(t, 'evasion') && Math.random() < ABILITIES.evasion.chance[pas(t, 'evasion') - 1]) { /* dodged */ } else if (d <= a.range + 1.2) { damage(t, dmg * (t.type === 'building' && a.bld ? a.bld : 1), u); if (u.lsAura > 0) u.hp = Math.min(u.maxHp, u.hp + dmg * u.lsAura);  if (a.splash) { burst(t.x, t.z, '#c9a2ff', a.splash / 2); for (const e of units) if (e !== t && !e.dead && !e.def.flying && enemy(u.owner, e.owner) && Math.hypot(e.x - t.x, e.z - t.z) < a.splash) damage(e, dmg * .6, u); } } }
      if (u.swingT >= Math.min(a.cd * .9, .9)) u.swingT = null;
      return true;
    }
    if (d <= a.range) {
      u.path = []; u.waiting = false; face(u, Math.atan2(t.x - u.x, t.z - u.z), dt);
      if (u.cd <= 0) { u.cd = a.cd / (1 + (u.asB || 0)); u.swingT = 0; u.hitDone = false; u.swingName = swingAnim(u); if (u.rig) u.rig.play(u.swingName, 1.15 * (1 + (u.asB || 0)), true); if (u.cre) u.cre.play('attack', 1.2, true); }
      return true;
    }
    if (holdGround) { u.target = null; return false; }
    // chase
    u.chaseT -= dt;
    if (u.chaseT <= 0 || (!u.waiting && (!u.path || !u.path.length))) {
      u.chaseT = .8;
      const goal = t.type === 'building' ? { x: t.x, z: t.z, half: t.size / 2, pad: a.range + u.def.radius - .3, near: true } : { x: t.x, z: t.z, r: Math.max(.5, a.range + u.def.radius + t.def.radius - .6), near: true };
      const keep = u.state; goTo(u, goal); u.state = keep;
    }
    step(u, dt);
    return true;
  }

  /* ---------- player orders ---------- */
  function moveTo(list, x, z) {
    const movers = list.filter(u => u.type === 'unit' && !u.dead); if (!movers.length) return;
    formation(movers, x, z, (u, gx, gz) => { leaveBuild(u); u.res = null; u.target = null; goTo(u, { x: gx, z: gz, r: movers.length > 1 ? 1.6 : 1 }, 'move'); });
  }
  function stop(list) { for (const u of list) if (u.type === 'unit' && !u.dead) { leaveBuild(u); u.res = null; u.target = null; u.state = 'idle'; u.path = []; if (u.hidden) { u.hidden = false; u.mesh.visible = true; } } }
  /* right-click: target is an enemy, a mine, a tree, a building of yours, or plain ground */
  function smartOrder(list, x, z, target) {
    const me = list.length ? list[0].owner : 0;
    const us = list.filter(u => u.type === 'unit' && u.owner === me && !u.dead);
    if (!us.length) {
      const trainers = list.filter(b => b.type === 'building' && b.def.trains && b.owner === me);
      for (const b of trainers) b.rally = { x, z, res: target && (target.type === 'mine' || target.type === 'tree') ? target : null };
      return trainers.length ? 'rally' : null;
    }
    if (target && (target.type === 'unit' || target.type === 'building') && !target.dead && enemy(me, target.owner)) {
      const fighters = us.filter(u => atk(u) && canHit(atk(u), target)); attack(fighters, target); const rest = us.filter(u => !fighters.includes(u)); if (rest.length) moveTo(rest, x, z); return 'attack';
    }
    const workers = us.filter(u => u.def.worker && !(u.militia > 0)), others = us.filter(u => !workers.includes(u));
    if (target && (target.type === 'mine' || target.type === 'tree') && workers.length) {
      workers.forEach((u, i) => { let r = target; if (target.type === 'tree' && i > 0) r = grid.nearestTree(target.x + (i % 3 - 1) * 5, target.z + (Math.floor(i / 3) % 3 - 1) * 5, 14) || target; gather(u, r); });
      if (others.length) moveTo(others, x, z);
      return target.type === 'mine' ? 'gold' : 'wood';
    }
    if (target && target.type === 'building' && target.owner === me && workers.length) {
      if (!target.done) { workers.forEach(u => build(u, target)); if (others.length) moveTo(others, x, z); return 'build'; }
      const carriers = workers.filter(u => u.carry && target.def.drop && target.def.drop.includes(u.carry.type));
      if (carriers.length) { carriers.forEach(u => { u.drop = target; goTo(u, { x: target.x, z: target.z, half: target.size / 2 }, 'toDrop'); }); const rest = workers.filter(u => !carriers.includes(u)); if (rest.length) target.hp < target.maxHp ? rest.forEach(u => repair(u, target)) : moveTo(rest, x, z); return 'return'; }
      if (target.hp < target.maxHp) { workers.forEach(u => repair(u, target)); if (others.length) moveTo(others, x, z); return 'repair'; }
    }
    moveTo(us, x, z); return 'move';
  }

  /* ---------- update ---------- */
  /* Dec 2026: match statistics for the end screen — totals per player, and every 15 s a sample of army size, gold gathered and kills for the graph */
  for (const p of players) p.st = { kills: 0, lost: 0, trained: 0, built: 0, razed: 0, lostB: 0, gold: 0, wood: 0 };
  const SER = []; let serT = 0, remoteStats = null;
  function sample() { SER.push({ t: Math.round(T), p: players.map(p => [p.popUsed || 0, p.st.gold, p.st.kills]) }); }
  function stats() { if (remoteStats) return remoteStats; if (!SER.length || T - SER[SER.length - 1].t > 1) sample(); return { T: Math.round(T), P: players.map(p => ({ id: p.id, hex: p.hex, team: p.team, ai: !!p.ai, remote: !!p.remote, neutral: !!p.neutral, race: p.race, st: { ...p.st } })), S: SER }; }
  function update(dt) {
    if (ended) return;
    T += dt;
    if (puppet) return puppetUpdate(dt);
    serT -= dt; if (serT <= 0) { serT = 15; sample(); }
    processPaths();
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i];
      u.anim += dt; u.cd -= dt * (u.slowT > 0 ? .6 : 1); if (u.slowT > 0) u.slowT -= dt;
      if (u.invulT > 0) u.invulT -= dt;
      if (u.hpAura > 0 && !u.dead && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.hpAura * dt);
      if (u.invisT > 0) { u.invisT -= dt; } if (u.lustT > 0) u.lustT -= dt;
      if (u.life != null) { u.life -= dt; if (u.life <= 0) { u.life = null; u.dead = true; u.state = 'dead'; u.deadT = 4; u.sel = false; if (u.cre) u.cre.play('death', 1, true); continue; } }
      u.asB = (u.asAura || 0) + (u.lustT > 0 ? .4 : 0); u.msB = (u.msAura || 0) + (u.lustT > 0 ? .25 : 0);
      if (u.def.hero && !u.dead) { u.mana = Math.min(u.maxMana, u.mana + (u.def.regen + (u.auraRegen || 0)) * dt); for (const k in u.cds) u.cds[k] -= dt; if (u.avatarT > 0) { u.avatarT -= dt; if (u.avatarT <= 0) heroStats(u); } if (!u.bubble) { u.bubble = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .25, depthWrite: false })); u.bubble.position.y = 3.2; u.mesh.add(u.bubble); } u.bubble.visible = u.invulT > 0; }
      else if (u.auraRegen && u.def.mana) {}
      if (u.dead) {
        u.deadT += dt; if (u.rig) u.rig.mixer.update(dt); if (u.cre) u.cre.mixer.update(dt);
        if (u.deadT > 3) u.sink = (u.deadT - 3) * 1.4;
        placeUnit(u);
        if (u.deadT > 5.5) { scene.remove(u.mesh); scene.remove(u.ring); if (u.vetS) scene.remove(u.vetS); units.splice(i, 1); }
        continue;
      }
      if (u.militia > 0) { u.militia -= dt; if (u.militia <= 0) { u.militia = 0; u.target = null; u.state = 'idle'; if (u.prevRes) gather(u, u.prevRes); u.prevRes = null; } }
      if (!puppet && u.def.worker) autoWork(u, dt);
      if (u.def.heal) { u.healT = (u.healT || 0) - dt; if (u.healT <= 0) { u.healT = u.def.heal.cd; const R = u.def.heal.range; let best = null, bf = .98, far = null, ff = .9, fd = 1e9;
        for (const o of units) { if (o.dead || o.hidden || o.owner !== u.owner || o.def.siege || o.hp >= o.maxHp || o === u && false) continue; const d = Math.hypot(o.x - u.x, o.z - u.z), f = o.hp / o.maxHp; if (d < R) { if (f < bf) { bf = f; best = o; } } else if (d < R + 18 && f < ff && d < fd) { fd = d; far = o; } }
        if (best) { const amt = Math.min(u.def.heal.amt, best.maxHp - best.hp); best.hp = Math.min(best.maxHp, best.hp + u.def.heal.amt); burst(best.x, best.z, '#9bff8a', 1.8); if (best !== u) vx('heal', u.id, best.id);
          if (!u.path || !u.path.length) { u.rot = Math.atan2(best.x - u.x, best.z - u.z); if (u.rig && u.rig.has && u.rig.has('Ranged_Magic_Spellcasting') && u.state !== 'attack') u.rig.play('Ranged_Magic_Spellcasting', 1.4, true); }
          if (best.owner === 0 && onHealPop) onHealPop(Math.round(amt), best.x, best.z);
          if (u.state === 'idle' && u.healMove) u.healMove = false; }
        else if (far && u.state === 'idle' && !u.hold) { u.healMove = true; goTo(u, { x: far.x, z: far.z, r: R - 5 }, 'move'); } } }
      if (u.def.raise) { u.raiseCd = (u.raiseCd || 0) - dt; if (u.raiseCd <= 0) { u.raiseCd = 1; const g = grave.find(g => !g.used && T - g.t < 60 && Math.hypot(g.x - u.x, g.z - u.z) < u.def.raise.range); if (g) { g.used = true; u.raiseCd = u.def.raise.cd; if (units.includes(g.u)) { scene.remove(g.u.mesh); scene.remove(g.u.ring); units.splice(units.indexOf(g.u), 1); } for (let k = 0; k < u.def.raise.count; k++) { const f = grid.nearestFree(g.x + k * 2, g.z, 6) || g; const sk = spawnUnit('skelsum', f.x, f.z, u.owner); sk.life = u.def.raise.life; burst(sk.x, sk.z, '#9aff8a', 1.8); } } } }
      if (u.def.lust) { u.lustCd = (u.lustCd || 0) - dt; if (u.lustCd <= 0) { u.lustCd = .8; const o = units.find(o => !o.dead && o.owner === u.owner && !(o.lustT > 0) && (o.state === 'attack' || o.target) && atk(o) && !o.def.siege && Math.hypot(o.x - u.x, o.z - u.z) < u.def.lust.range); if (o) { o.lustT = u.def.lust.dur; u.lustCd = u.def.lust.cd; burst(o.x, o.z, '#ff5a3a', 1.8); } } }
      if (u.def.slow) { u.slowCd = (u.slowCd || 0) - dt; if (u.slowCd <= 0) { const e = findEnemy(u, u.def.slow.range); if (e && e.type === 'unit' && !(e.slowT > 0)) { e.slowT = u.def.slow.dur; u.slowCd = u.def.slow.cd; burst(e.x, e.z, '#c08aff', 1.8); } else u.slowCd = .7; } }
      const a = atk(u);
      u.think -= dt;
      const think = u.think <= 0; if (think) u.think = .35 + Math.random() * .15;
      if (u.riseT > 0) { u.riseT -= dt; if (u.rig) u.rig.mixer.update(dt); placeUnit(u); continue; }
      if (u.rebirthT > 0) { u.rebirthT -= dt; if (u.rig) u.rig.mixer.update(dt); if (u.rebirthT <= 0) { u.hp = u.maxHp; u.mana = u.maxMana; u.stunT = 0; if (u.rig) u.rig.play('Idle_Loop'); burst(u.x, u.z, '#ffb347', 3.5); } placeUnit(u); continue; }
      if (u.stunT > 0) { u.stunT -= dt; u.swingT = null; if (u.rig) u.rig.play('Idle_Loop', .3); if (u.rig) u.rig.mixer.update(dt * .2); if (u.cre) u.cre.mixer.update(0); if (u.kind === 'golem') animateGolem(u.mesh, 0, false, false); if (u.owner !== 0 && !u.hidden) u.mesh.visible = fow.isVisible(u.x, u.z); continue; }
      if (u.camp) creepAI(u, think, dt);
      if (u.def.hero && think && u.owner !== 0) heroAI(u);
      switch (u.state) {
        case 'cast': {
          const c = u.cast, A = c && ABILITIES[c.id], t = c && c.target;
          if (!c || (t.type === 'unit' && (t.dead || !units.includes(t)))) { u.state = 'idle'; u.cast = null; break; }
          const d = t.type === 'unit' ? edgeDist(u, t) : Math.hypot(t.x - u.x, t.z - u.z);
          if (d <= A.range) { u.path = []; face(u, Math.atan2(t.x - u.x, t.z - u.z), 1); doCast(u, c.id, t); break; }
          u.chaseT -= dt; if (u.chaseT <= 0) { u.chaseT = .8; goTo(u, { x: t.x, z: t.z, r: A.range * .9, near: true }); u.state = 'cast'; }
          step(u, dt); break;
        }
        case 'channel': break;
        case 'idle':
          if (a && think && (!u.def.worker || u.militia > 0)) { const e = findEnemy(u, u.def.vision * .85); if (e) { u.target = e; u.after = 'idle'; u.state = 'attack'; u.chaseT = 0; } }
          break;
        case 'hold':
          if (u.target) { if (!fight(u, dt, true)) u.target = null; }
          else if (a && think) { const e = findEnemy(u, a.range + u.def.radius + 3); if (e) u.target = e; }
          break;
        case 'attack':
          if (u.def.breath && alive(u.target)) { u.breathCd = (u.breathCd == null ? 3 : u.breathCd) - dt; if (u.breathCd <= 0 && bossBreath(u, u.target)) u.breathCd = u.def.breath.cd; }
          if (u.target && u.target === u.wallAuto && !((u.blockedT || 0) > T) && think) { u.target = null; u.wallAuto = null; }
          else if (think && (u.blockedT || 0) > T && u.target && !(u.target.def && u.target.def.wall) && atk(u)) { let w = null, wd = 12; for (const o of buildings) if (o.def.wall && enemy(u.owner, o.owner) && !o.dead) { const d = Math.hypot(o.x - u.x, o.z - u.z); if (d < wd) { wd = d; w = o; } } if (w) { u.target = w; u.wallAuto = w; u.chaseT = 0; } }   /* walled off from what it wants: break through */   /* a wall picked up on the way stops mattering once there is a way past */
          if (!fight(u, dt, false)) {
            u.state = u.after || 'idle';
            if (u.state === 'amove' || u.state === 'patrol') goTo(u, { x: u.amove.x, z: u.amove.z, r: 1.6 });
            else if (u.militia <= 0 && u.def.worker && u.prevRes) { gather(u, u.prevRes); u.prevRes = null; }
          }
          break;
        case 'amove': case 'patrol': {
          if (a && think) { const e = findEnemy(u, u.def.vision * .85); if (e) { u.after = u.state; u.target = e; u.state = 'attack'; u.chaseT = 0; break; } }
          const s = step(u, dt);
          if (s !== 'go') {
            if (u.state === 'patrol') { u.pi = 1 - u.pi; u.amove = u.patrol[u.pi]; goTo(u, { x: u.amove.x, z: u.amove.z, r: 1.6 }); }
            else u.state = 'idle';
          }
          break;
        }
        case 'move': { const s = step(u, dt); if (s !== 'go') u.state = 'idle'; break; }
        case 'toRes': {
          const r = u.res;
          if (!r || (r.type === 'mine' && r.gold <= 0) || (r.type === 'tree' && r.wood <= 0)) { if (r && r.type === 'tree') gather(u, r); else u.carry ? returnCargo(u) : (u.state = 'idle'); break; }
          const s = step(u, dt);
          if (s === 'arrived') {
            if (r.type === 'mine') { u.state = 'inMine'; u.timer = MINE_TIME / PL(u.owner).mul; u.hidden = true; u.mesh.visible = false; }
            else { u.state = 'chop'; u.timer = CHOP_TIME / PL(u.owner).mul; u.rot = Math.atan2(r.x - u.x, r.z - u.z); }
          } else if (s === 'stuck') { if (r.type === 'tree') { const t = grid.nearestTree(u.x, u.z, 25, r); if (t && t !== r) gather(u, t); else u.state = 'idle'; } else u.state = 'idle'; }
          break;
        }
        case 'inMine': {
          u.timer -= dt;
          if (u.timer <= 0) {
            const m = u.res; u.hidden = false; u.mesh.visible = true;
            if (m.gold > 0) { const amt = Math.min(CARRY, m.gold); m.gold -= amt; u.carry = { type: 'gold', amt }; if (m.gold <= 0) exhaustMine(m); }
            returnCargo(u);
          }
          break;
        }
        case 'chop': {
          const t = u.res; u.timer -= dt;
          if (t.wood <= 0) { if (u.carry && u.carry.amt > 0) returnCargo(u); else gather(u, t); break; }
          if (u.timer <= 0) {
            snd('chop', u.x, u.z);
            const amt = Math.min(CARRY + PL(u.owner).tech.lumber * 2, t.wood); t.wood -= amt; u.carry = { type: 'wood', amt };
            if (t.wood <= 0) { world.fellTree(t); grid.stampTree(t, false); for (const o of buildings) if (o.def.wall && Math.hypot(o.x - t.x, o.z - t.z) < 7) stampWall(o); onTreeFell && onTreeFell(t); EV.push(['f', Math.round(t.x * 10) / 10, Math.round(t.z * 10) / 10]); }
            returnCargo(u);
          }
          break;
        }
        case 'toDrop': {
          const s = step(u, dt);
          if (!u.drop || !buildings.includes(u.drop)) { returnCargo(u); break; }
          if (s === 'arrived') {
            if (u.carry) { PL(u.owner)[u.carry.type] += u.carry.amt; { const st = PL(u.owner).st; if (st) st[u.carry.type] += u.carry.amt; } if (u.owner === 0) { onGain && onGain(u.carry.type, u.carry.amt, u.x, u.z); if (u.carry.type === 'gold') onSound && onSound('coin', u.x, u.z); } u.carry = null; }
            if (u.res) gather(u, u.res); else u.state = 'idle';
          } else if (s === 'stuck') u.state = 'idle';
          break;
        }
        case 'toBuild': case 'toRepair': {
          const b = u.site; if (!b || !buildings.includes(b) || (u.state === 'toBuild' && b.done)) { u.state = 'idle'; u.site = null; break; }
          const s = step(u, dt);
          if (s === 'arrived') { u.state = u.state === 'toBuild' ? 'building' : 'repairing'; b.builders.add(u); u.rot = Math.atan2(b.x - u.x, b.z - u.z); }
          else if (s === 'stuck') u.state = 'idle';
          break;
        }
        case 'building': if (!u.site || u.site.done || !buildings.includes(u.site)) { u.state = 'idle'; u.site = null; } break;
        case 'repairing': {
          const b = u.site; if (!b || !buildings.includes(b) || b.hp >= b.maxHp) { leaveBuild(u); u.state = 'idle'; break; }
          const rate = b.maxHp / (b.def.time * 1.5) * dt, frac = rate / b.maxHp, pl = PL(u.owner);
          const cg = b.def.gold * .35 * frac, cw = (b.def.wood || 0) * .35 * frac;
          if (pl.gold >= cg && pl.wood >= cw) { pl.gold -= cg; pl.wood -= cw; b.hp = Math.min(b.maxHp, b.hp + rate); } else { if (u.owner === 0) toast('ทรัพยากรไม่พอสำหรับซ่อม'); leaveBuild(u); u.state = 'idle'; }
          break;
        }
      }
      if (u.swingT != null && !u.target && u.state !== 'attack' && u.state !== 'hold') { u.swingT += dt; if (u.swingT > .7) u.swingT = null; }
      // visuals
      if (u.nug) { u.nug.visible = !!u.carry && u.carry.type === 'gold' && !u.hidden; u.log.visible = !!u.carry && u.carry.type === 'wood'; }
      if (u.def.siege) animateCatapult(u.mesh, dt, !u.waiting && u.path && u.path.length > 0, u.def.speed);
      else if (u.cre) { const mv = !u.waiting && u.path && u.path.length && ['move', 'amove', 'patrol', 'attack', 'cast'].includes(u.state); if (u.swingT == null) u.cre.play(u.def.flying ? 'fly' : mv ? 'run' : 'idle', mv ? 1.2 : 1); if (u.mesh.visible) u.cre.mixer.update(dt); if (u.def.boss && u.def.hover) bossCircle(u, dt); }
      else if (u.kind === 'golem' && !u.cre) animateGolem(u.mesh, dt, !u.waiting && u.path && u.path.length > 0 && u.state !== 'attack' || (u.state === 'attack' && u.swingT == null && u.path && u.path.length), u.swingT != null);
      else if (u.def.flying) {
        const turn = u.prevRot != null ? Math.atan2(Math.sin(u.rot - u.prevRot), Math.cos(u.rot - u.prevRot)) / Math.max(dt, 1e-3) : 0; u.prevRot = u.rot;
        u.bank += (Math.max(-.6, Math.min(.6, -turn * .25)) - u.bank) * Math.min(1, dt * 4);
        u.flap = (u.flap || 0) + (((u.state === 'move' || u.state === 'amove' || u.state === 'attack') && u.path && u.path.length && Math.hypot(u.path[0].x - u.x, u.path[0].z - u.z) > 30 ? .25 : u.state === 'move' ? .8 : (Math.sin(u.anim * .7) > .85 ? .6 : 0)) - (u.flap || 0)) * Math.min(1, dt * 2);
        animateHawk(u.mesh, u.anim, u.flap, u.bank);
      } else if (u.rig) {
        const st = u.state, moving = !u.waiting && u.path && u.path.length && ['move', 'toRes', 'toDrop', 'toBuild', 'toRepair', 'amove', 'patrol', 'attack'].includes(st);
        if (u.swingT != null) { /* attack clip already playing */ }
        else u.rig.play(moving ? 'Jog_Fwd_Loop' : workAnim(u, st), moving ? 1.05 : (st === 'building' || st === 'repairing') ? HAM_SPD : 1);
        if (u.def.worker) workGear(u, st, !moving, dt);
        if (u.tool && u.tool.userData.back) { const shooting = st === 'attack' || st === 'hold' && u.target; u.tool.visible = !!shooting; u.tool.userData.back.visible = !shooting; }
        if (!u.hidden && u.mesh.visible) u.rig.mixer.update(dt); else if (!u.hidden) u.rig.mixer.update(0);
      }
      // enemies are only drawn where you can see them
      if (u.owner !== 0 && !u.hidden) u.mesh.visible = fow.isVisible(u.x, u.z) && !(u.invisT > 0 && enemy(0, u.owner));
      if (VIEW && (Math.abs(u.x - VIEW.x) > VIEW.r || Math.abs(u.z - VIEW.z) > VIEW.r * .8)) u.mesh.visible = false; else if (u.owner === 0 && !u.hidden && !u.mesh.visible) u.mesh.visible = true;
    }
    separate(dt);
    for (const u of units) if (!u.dead) placeUnit(u);

    for (const b of buildings.slice()) {
      if (b.owner !== 0) { if (!b.seen && fow.isVisible(b.x, b.z)) b.seen = true; const show = b.seen; b.final.visible = show && (b.done || b.def.wall); b.decor.visible = show && b.done; if (b.stage) b.stage.visible = show; }
      if (!b.done) {
        const n = b.builders.size;
        if (n) { const rate = (1 + .6 * (n - 1)) / b.def.time * PL(b.owner).mul; b.progress = Math.min(1, b.progress + rate * dt); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * .9 * rate * dt); setStage(b, Math.min(3, Math.floor(b.progress * 4))); if (b.progress >= 1) finish(b); }
      } else if (b.upgrading) {
        const up = b.upgrading; up.t += dt;
        if (up.t >= up.time) { const frac = b.hp / b.maxHp; b.upgrading = null; b.kind = up.to; b.def = BUILDINGS[up.to]; b.maxHp = fortHp(b.def, b.owner); b.hp = b.maxHp * frac; setModel(b); recalcPop(b.owner); b.final.visible = b.decor.visible = true; if (b.owner === 0) toast('ยกระดับเสร็จ: ' + b.def.name); }
      } else if (b.researching) {
        const r = b.researching; r.t += dt;
        if (r.t >= r.time) { PL(b.owner).tech[r.id] = r.lvl; b.researching = null; fxe('research', b.x, b.z, { owner: b.owner }); if (r.id === 'fort' || r.id === 'wall') for (const o of buildings) if (o.owner === b.owner) { const f = o.hp / o.maxHp; o.maxHp = fortHp(o.def, o.owner); o.hp = o.maxHp * f; if (r.id === 'wall' && o.def.wall) wallModel(o); } if (b.owner === 0) toast(`วิจัยเสร็จ: ${r.name} ระดับ ${r.lvl}`); }
      } else if (b.queue.length) {
        const q = b.queue[0]; q.t += dt * PL(b.owner).mul * (b.def.trainMul || 1);
        if (q.t >= q.total) { b.queue.shift(); if (q.revive) reviveHero(b, q.revive); else spawnFrom(b, q.kind); }
      }
      if (b.done && b.def.gate) gateTick(b, dt);
      if (b.def.wall && b.tierSeen !== (PL(b.owner).tech.wall || 0)) { const f = b.hp / b.maxHp; b.maxHp = fortHp(b.def, b.owner); b.hp = b.maxHp * f; wallModel(b); }
      if (b.done && b.def.attack) {   // towers
        b.cd -= dt;
        if (b.cd <= 0) { const t = (b.target && alive(b.target) && Math.hypot(b.target.x - b.x, b.target.z - b.z) < b.def.attack.range + 4 && !b.target.dead) ? b.target : findEnemyFrom(b, b.def.attack.range); b.target = t; if (t) { b.cd = b.def.attack.cd; const a = b.def.attack; shoot(b, t, a.dmg[0] + Math.random() * (a.dmg[1] - a.dmg[0])); } }
      }
      b.ring.visible = b.sel || markOn(b);
      if (b.done && b.smoke) tickSmoke(b.smoke, dt);
    }
    updateMissiles(dt); gore.update(dt); updateZones(dt); kayTick(dt); for (const u of units) if (u.def.kay && !u.kayOn) kaySpawn(u); kuSweep(dt);
    auraT -= dt; if (auraT <= 0) { auraT = .5; auras(); updateTowers(.5); }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.m.scale.setScalar(f.r * (.4 + f.t * 1.6)); f.m.material.opacity = Math.max(0, 1 - f.t / .6); if (f.t > .6) { scene.remove(f.m); fx.splice(i, 1); } }
    for (let i = rubble.length - 1; i >= 0; i--) { const r = rubble[i]; r.t -= dt; if (r.t <= 0) { scene.remove(r.mesh); rubble.splice(i, 1); } }
  }
  function findEnemyFrom(b, range) {
    let best = null, bd = 1e9;
    for (const e of units) { if (e.dead || e.hidden || e.invisT > 0 || !enemy(b.owner, e.owner) || !canHit(b.def.attack, e)) continue; const d = Math.hypot(e.x - b.x, e.z - b.z); if (d < range && d < bd) { bd = d; best = e; } }
    return best;
  }
  function separate(dt) {
    for (let i = 0; i < units.length; i++) {
      const a = units[i]; if (a.hidden || a.def.flying || a.dead) continue;
      for (let j = i + 1; j < units.length; j++) {
        const b = units[j]; if (b.hidden || b.def.flying || b.dead) continue;
        const dx = b.x - a.x, dz = b.z - a.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue;
        const d = Math.hypot(dx, dz), m = a.def.radius + b.def.radius;
        if (d >= m || d < 1e-4) continue;
        const push = (m - d) * .5 * Math.min(1, dt * 8), nx = dx / d, nz = dz / d;
        const busy = u => u.state === 'chop' || u.state === 'building' || u.state === 'repairing' || u.swingT != null;
        const fa = busy(a) ? 0 : busy(b) ? 2 : 1, fb = busy(b) ? 0 : busy(a) ? 2 : 1;
        const ax = a.x - nx * push * fa, az = a.z - nz * push * fa, bx = b.x + nx * push * fb, bz = b.z + nz * push * fb;
        if (grid.isWalkable(ax, az)) { a.x = ax; a.z = az; }
        if (grid.isWalkable(bx, bz)) { b.x = bx; b.z = bz; }
      }
    }
  }
  function checkEnd() {
    if (ended) return;
    for (const p of players) if (p.alive && !p.neutral && !buildings.some(b => b.owner === p.id && !b.def.wall)) { p.alive = false; if (p.id !== 0) toast('ฝ่ายศัตรูถูกกำจัดแล้ว!'); }
    const teamsLeft = new Set(players.filter(p => p.alive && !p.neutral).map(p => p.team));
    if (teamsLeft.size <= 1 && players.length > 2) { ended = true; endWin = teamsLeft.has(PL(0).team); onEnd && onEnd(endWin); }
  }

  /* ---------- queries ---------- */
  const idleWorkers = (o = 0) => units.filter(u => u.owner === o && u.def.worker && u.state === 'idle' && !u.dead && !(u.militia > 0));
  function status(u) {
    if (u.dead) return 'ตายแล้ว';
    if (u.def.flying) return u.state === 'move' ? 'กำลังบิน' : 'บินรออยู่';
    if (u.militia > 0 && u.state === 'idle') return `อาสาสมัคร (อีก ${Math.ceil(u.militia)} วิ)`;
    return { idle: 'ว่าง', move: 'กำลังเดิน', amove: 'เดินบุก (ตีทุกอย่างที่เจอ)', patrol: 'ลาดตระเวน', hold: 'ยืนเฝ้า', attack: 'กำลังต่อสู้', toRes: u.res && u.res.type === 'mine' ? 'กำลังไปเหมืองทอง' : 'กำลังไปตัดไม้', inMine: 'กำลังขุดทอง', chop: 'กำลังตัดไม้', toDrop: 'กำลังแบกของกลับ', toBuild: 'กำลังไปที่จุดก่อสร้าง', building: 'กำลังก่อสร้าง', toRepair: 'กำลังไปซ่อม', repairing: 'กำลังซ่อม' }[u.state] || '';
  }
  const visionSources = () => {
    const s = [];
    const ally = o => o === 0 || (!PL(o).neutral && PL(o).team === PL(0).team);
    for (const u of units) if (ally(u.owner) && !u.hidden && !u.dead) s.push({ x: u.x, z: u.z, r: u.def.vision });
    for (const b of buildings) if (ally(b.owner)) s.push({ x: b.x, z: b.z, r: b.done ? b.def.vision : 14 });
    for (const t of towers) if (t.team === PL(0).team) s.push({ x: t.x, z: t.z, r: 60 });
    for (const z of zones) if (z.kind === 'sight' && !enemy(z.owner, 0)) s.push({ x: z.x, z: z.z, r: z.r });
    return s;
  };

  /* ---------- start: each player gets a town hall + 5 peasants ---------- */
  for (const pl of players) {
    pl.race = pl.race || 'human'; pl.kit = RACE_KIT[pl.race];
    if (pl.neutral || puppet) continue;
    const bx = pl.base.x, bz = pl.base.z, sx = Math.sign(bx), sz = Math.sign(bz);
    pl.race = pl.race || 'human'; pl.kit = RACE_KIT[pl.race];
    const hall = addBuilding(pl.kit.hall, bx - sx * 8, bz - sz * 10, true, pl.id);
    pl.hall = hall;
    pl.mine = mines.filter(m => m.kind === 'main').sort((a, b) => Math.hypot(a.x - bx, a.z - bz) - Math.hypot(b.x - bx, b.z - bz))[0];
    const mdx = Math.sign(pl.mine.x - hall.x);
    for (let i = 0; i < START.peasants; i++) {
      const f = grid.nearestFree(hall.x + mdx * 17, hall.z - 6 + i * 3.4, 8);
      const u = spawnUnit(pl.kit.worker, f.x, f.z, pl.id); u.rot = mdx * Math.PI / 2;
    }
  }
  let scout = null;
  if (!puppet) for (const pl of players) if (!pl.ai && !pl.neutral) { const sc = spawnUnit('scout', pl.base.x - Math.sign(pl.base.x) * 34, pl.base.z - Math.sign(pl.base.z) * 30, pl.id); if (pl.id === 0) scout = sc; }
  if (!puppet) for (const c of CAMPS) { const camp = { x: c.x, z: c.z }; CAMP_UNITS[c.level].forEach((k, i) => { const a = i / 3 * 6.28 + .5, f = grid.nearestFree(c.x + Math.cos(a) * 4.5, c.z + Math.sin(a) * 4.5, 6) || { x: c.x, z: c.z }; const u = spawnUnit(k, f.x, f.z, NEU); u.camp = camp; u.home = { x: f.x, z: f.z }; u.rot = Math.atan2(c.x - f.x, c.z - f.z) + Math.PI; }); }
  if (!puppet) { const f = grid.nearestFree(BOSS.x, BOSS.z + 12, 10) || { x: BOSS.x, z: BOSS.z + 12 }; const b = spawnUnit('golem', f.x, f.z, NEU); b.camp = { x: BOSS.x, z: BOSS.z }; b.home = { x: f.x, z: f.z }; }
  const flagGeo = new THREE.PlaneGeometry(3.2, 2).translate(1.6, 0, 0);
  const towers = TOWERS.map(t => { const m = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color: '#ddd8c8', side: THREE.DoubleSide })); m.position.set(t.x, Math.max(heightAt(t.x, t.z), 0) + 21, t.z); m.visible = false; scene.add(m); return { x: t.x, z: t.z, team: 0, prog: 0, by: 0, flag: m }; });
  function updateTowers(dt) {
    for (const tw of towers) {
      const teams = new Set(units.filter(u => !u.dead && !u.hidden && !u.def.flying && !PL(u.owner).neutral && Math.hypot(u.x - tw.x, u.z - tw.z) < 15).map(u => PL(u.owner).team));
      if (teams.size === 1) { const tm = [...teams][0]; if (tm !== tw.team) { if (tw.by !== tm) { tw.by = tm; tw.prog = 0; } tw.prog += dt;
        if (tw.prog >= 5) { tw.team = tm; tw.prog = 0; const own = players.find(p => p.team === tm && !p.neutral); tw.flag.material.color.set(own.hex); tw.flag.visible = true;
          toast(tm === PL(0).team ? 'ยึดหอสังเกตการณ์ได้แล้ว' : 'ศัตรูยึดหอสังเกตการณ์!'); } } else tw.prog = 0; }
      else tw.prog = Math.max(0, tw.prog - dt);
      tw.flag.rotation.y = Math.sin(T * 1.3 + tw.x) * .3;
    }
  }


  /* ================= online: the host simulates, the guest is a puppet that mirrors snapshots ================= */
  const r1 = v => Math.round(v * 10) / 10;
  const FL = u => (u.path && u.path.length && !u.waiting ? 1 : 0) | (u.swingT != null ? 2 : 0) | (u.hidden ? 4 : 0) | (u.dead ? 8 : 0) | (u.carry ? (u.carry.type === 'gold' ? 16 : 32) : 0) | (u.slowT > 0 ? 64 : 0) | (u.stunT > 0 ? 128 : 0) | (u.invisT > 0 ? 256 : 0) | (u.invulT > 0 ? 512 : 0) | (u.militia > 0 ? 1024 : 0);
  function snapshot() {
    const U = units.map(u => [u.id, u.kind, u.owner, r1(u.x), r1(u.z), Math.round(u.rot * 100) / 100, Math.round(u.hp), u.maxHp, u.state, FL(u),
      u.def.hero ? [u.level, Math.floor(u.xp), u.points, Math.round(u.mana), u.items, u.def.abilities.map(a => u.ab[a]), u.def.abilities.map(a => Math.max(0, Math.round(u.cds[a] || 0)))] : 0, u.vet || 0]);
    const B = buildings.map(b => [b.id, b.kind, b.owner, b.x, b.z, Math.round(b.hp), b.maxHp, b.done ? 1 : 0, Math.round(b.progress * 100), b.queue.map(q => [q.kind, Math.round(q.t), q.total, q.revive ? q.revive.id : 0]), b.upgrading ? [b.upgrading.to, Math.round(b.upgrading.t), b.upgrading.time] : 0, b.researching ? [b.researching.id, b.researching.name, b.researching.lvl, Math.round(b.researching.t), b.researching.time] : 0, b.rally ? 1 : 0, b.def.wall ? [...b.seg.map(r1), b.endPost ? 1 : 0, b.group, b.gateK > .5 ? 1 : 0] : 0]);
    const Pl = players.map(p => [p.gold | 0, p.wood | 0, p.popCap, p.popUsed, p.tech, p.blessed ? 1 : 0, p.fallen.map(h => [h.id, h.kind, h.level, h.items, h.def.abilities.map(a => h.ab[a])]), p.alive ? 1 : 0]);
    const out = { t: 's', T: r1(T), U, B, P: Pl, M: mines.map(m => m.gold), W: towers.map(t => t.team), E: EV.splice(0), end: ended ? (endWin ? 1 : 2) : 0 }; if (ended) out.st = stats();
    return out;
  }
  let endWin = null;
  const pmis = [];
  function applySnap(s, perm) {
    const L = o => perm[o] != null ? perm[o] : o;
    T = s.T;
    const seenU = new Set(), seenB = new Set();
    for (const a of s.B) {
      const [id, kind, ho, x, z, hp, maxHp, done, prog, queue, up, res, rally, wseg] = a; const owner = L(ho); seenB.add(id);
      let b = buildings.find(o => o.id === id);
      if (!b && wseg) { b = addWall(kind, wseg.slice(0, 4), !!done, owner, { endPost: !!wseg[4], group: wseg[5] }); b.id = id; }
      if (!b) { b = addBuilding(kind, x, z, !!done, owner); b.id = id; if (owner === 0 && HALLS.includes(kind) && !PL(0).hall) PL(0).hall = b; }
      if (b.def.wall && b.kind !== kind) { unstampWall(b); b.kind = kind; b.def = BUILDINGS[kind]; stampWall(b); wallModel(b); }
      if (wseg && b.def.gate) b.gateWant = wseg[6];
      if (b.kind !== kind) { b.kind = kind; b.def = BUILDINGS[kind]; setModel(b); b.final.visible = b.decor.visible = b.done; if (owner === 0) toast('ยกระดับเสร็จ: ' + b.def.name); }
      b.hp = hp; b.maxHp = maxHp; b.progress = prog / 100;
      if (done && !b.done) finish(b); else if (!b.done) setStage(b, Math.min(3, Math.floor(b.progress * 4)));
      b.queue = queue.map(q => ({ kind: q[0], t: q[1], total: q[2], revive: q[3] ? { id: q[3] } : null }));
      b.upgrading = up ? { to: up[0], t: up[1], time: up[2] } : null;
      b.researching = res ? { id: res[0], name: res[1], lvl: res[2], t: res[3], time: res[4] } : null;
      b.rally = rally ? (b.rally || { x: b.x, z: b.z + b.size }) : null;
    }
    for (const b of buildings.slice()) if (!seenB.has(b.id)) removeBuilding(b, b.hp <= b.maxHp * .05 || b.hp <= 5);
    for (const a of s.U) {
      const [id, kind, ho, x, z, rot, hp, maxHp, st, fl, ex] = a; const owner = L(ho); seenU.add(id);
      let u = units.find(o => o.id === id);
      if (!u) { u = spawnUnit(kind, x, z, owner); u.id = id; u.rot = rot; if (kind === 'scout' && owner === 0) scout = u; }
      if (u.dead && !(fl & 8)) { u.dead = false; u.deadT = 0; u.sink = 0; if (u.rig) { u.rig.mixer.stopAllAction(); u.rig.play('Idle_Loop'); } }
      u.tx = x; u.tz = z; u.trot = rot; u.hp = hp; u.maxHp = maxHp; u.state = st; u.fl = fl;
      u.hidden = !!(fl & 4); u.slowT = fl & 64 ? 1 : 0; u.stunT = fl & 128 ? 1 : 0; u.invisT = fl & 256 ? 1 : 0; u.invulT = fl & 512 ? 1 : 0; u.militia = fl & 1024 ? 1 : 0;
      u.carry = fl & 16 ? { type: 'gold', amt: 10 } : fl & 32 ? { type: 'wood', amt: 10 } : null; if (a[11]) setVet(u, a[11]);
      if ((fl & 8) && !u.dead) { u.dead = true; u.deadT = 0; u.sel = false; if (u.cre) u.cre.play('death', 1, true); if (u.rig) { u.rig.play('Death01', 1, true); if (u.nug) { u.nug.visible = false; u.log.visible = false; } } }
      if ((fl & 2) && u.swingT == null) { u.swingT = 0; const an = swingAnim(u); if (u.rig && an) u.rig.play(an, 1.15, true); if (u.cre) u.cre.play('attack', 1.2, true); if (u.def.siege) u.mesh.userData.fire = 1; }
      if (!(fl & 2)) u.swingT = null;
      if (ex) { const [lv, xp, pts, mana, items, abl, cds] = ex; const ch = lv !== u.level || items.join() !== u.items.join(); u.level = lv; u.xp = xp; u.points = pts; u.mana = mana; u.items = items; u.def.abilities.forEach((k, i) => { u.ab[k] = abl[i]; u.cds[k] = cds[i]; }); if (ch) heroStats(u); u.maxMana = Math.round(u.def.mana + u.def.grow.mana * (u.level - 1)); }
    }
    for (let i = units.length - 1; i >= 0; i--) { const u = units[i]; if (!seenU.has(u.id)) { scene.remove(u.mesh); scene.remove(u.ring); if (u.vetS) scene.remove(u.vetS); units.splice(i, 1); } }
    s.P.forEach((p, hi) => { const pl = PL(L(hi)); if (!pl) return; [pl.gold, pl.wood, pl.popCap, pl.popUsed, pl.tech] = p; pl.blessed = !!p[5]; pl.alive = !!p[7];
      pl.fallen = p[6].map(f => { const d = UNITS[f[1]], ab = {}; d.abilities.forEach((k, i) => ab[k] = f[4][i]); return { id: f[0], kind: f[1], def: d, level: f[2], items: f[3], ab }; }); });
    s.M.forEach((g, i) => { if (mines[i]) { mines[i].gold = g; if (g <= 0 && !mines[i].gone) { mines[i].gone = true; exhaustMine(mines[i]); } } });
    s.W.forEach((tm, i) => { const tw = towers[i]; if (tw.team !== tm) { tw.team = tm; const own = players.find(p => p.team === tm && !p.neutral); if (own) { tw.flag.material.color.set(own.hex); tw.flag.visible = true; } } });
    for (const e of s.E) {
      if (e[0] === 'b') burst(e[1], e[2], e[3], e[4]);
      else if (e[0] === 's') onSound && onSound(e[1], e[2], e[3]);
      else if (e[0] === 'v') vx(e[1], ...e.slice(2));
      else if (e[0] === 'g') { const t = UB(e[1]) || buildings.find(b => b.id === e[1]); if (t) goreHit(t, e[2], e[3], e[4]); }
      else if (e[0] === 'G') gore.death(e[1], e[2], e[3], e[4]);
      else if (e[0] === 'x') { if (onFx) try { onFx(e[1], e[2], e[3], e[4] || {}); } catch (er) { } }
      else if (e[0] === 'f') { const t = grid.treeAt(e[1], e[2], 4) || world.trees.find(t => Math.hypot(t.x - e[1], t.z - e[2]) < 3 && t.wood > 0); if (t && t.wood > 0) { t.wood = 0; world.fellTree(t); grid.stampTree(t, false); onTreeFell && onTreeFell(t); } }
      else if (e[0] === 'm') { const [geo, mat] = MIS[e[1]] || MIS.arrow; const m = new THREE.Mesh(geo, mat); m.position.set(e[2], e[3], e[4]); scene.add(m); const ps = { m, x0: e[2], y0: e[3], z0: e[4], tid: e[5], t: 0, slow: e[1] === 'rock' ? .7 : 1, kind: e[1] }; launch(ps, units.find(u => u.id === e[5]) || buildings.find(b => b.id === e[5])); pmis.push(ps); }
    }
    if (s.st) { const S = s.st, P = []; S.P.forEach((p, i) => { const li = L(i); P[li] = { ...p, id: li }; }); remoteStats = { T: S.T, P, S: S.S.map(r => { const q = []; r.p.forEach((v, i) => q[L(i)] = v); return { t: r.t, p: q }; }) }; }
    if (s.end && !ended) { ended = true; onEnd && onEnd(s.end === 1); }
  }
  function puppetUpdate(dt) {
    gore.update(dt);
    if (VX) VX.tick(dt); for (const u of units) if (u.def.kay && !u.kayOn) kaySpawn(u); kuSweep(dt);
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i]; u.anim += dt;
      if (u.tx != null) { const dx = u.tx - u.x, dz = u.tz - u.z; if (Math.hypot(dx, dz) > 25) { u.x = u.tx; u.z = u.tz; } else { const k = Math.min(1, dt * 7); u.x += dx * k; u.z += dz * k; } let dr = u.trot - u.rot; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); u.rot += dr * Math.min(1, dt * 10); }
      if (u.dead) { u.deadT += dt; if (u.rig) u.rig.mixer.update(dt); if (u.cre) u.cre.mixer.update(dt); if (u.deadT > 3) u.sink = (u.deadT - 3) * 1.4; placeUnit(u); continue; }
      if (u.swingT != null) u.swingT += dt;
      const moving = !!(u.fl & 1);
      u.mesh.visible = !u.hidden;
      if (u.nug) { u.nug.visible = !!u.carry && u.carry.type === 'gold' && !u.hidden; u.log.visible = !!u.carry && u.carry.type === 'wood'; }
      if (u.def.siege) animateCatapult(u.mesh, dt, moving, u.def.speed);
      else if (u.cre) { if (u.swingT == null || u.swingT > .8) u.cre.play(u.def.flying ? 'fly' : moving ? 'run' : 'idle', moving ? 1.2 : 1); if (u.mesh.visible) u.cre.mixer.update(dt); }
      else if (u.kind === 'golem' && !u.cre) animateGolem(u.mesh, dt, moving, u.swingT != null);
      else if (u.def.flying) { u.flap = moving ? .8 : (Math.sin(u.anim * .7) > .85 ? .6 : 0); animateHawk(u.mesh, u.anim, u.flap, 0); }
      else if (u.rig) {
        const st = u.state;
        if (u.swingT == null || u.swingT > 1) u.rig.play(moving ? 'Jog_Fwd_Loop' : workAnim(u, st), moving ? 1.05 : (st === 'building' || st === 'repairing') ? HAM_SPD : 1);
        if (u.def.worker) workGear(u, st, !moving, dt);
        if (u.tool && u.tool.userData.back) { const sh = st === 'attack' || st === 'hold'; u.tool.visible = sh; u.tool.userData.back.visible = !sh; }
        if (!u.hidden) u.rig.mixer.update(dt);
      }
      if (u.bubble) u.bubble.visible = u.invulT > 0;
      if (u.owner !== 0 && !u.hidden) u.mesh.visible = fow.isVisible(u.x, u.z) && !(u.invisT > 0 && enemy(0, u.owner));
      if (VIEW && (Math.abs(u.x - VIEW.x) > VIEW.r || Math.abs(u.z - VIEW.z) > VIEW.r * .8)) u.mesh.visible = false;
      placeUnit(u);
    }
    for (const b of buildings) {
      if (b.owner !== 0) { if (!b.seen && fow.isVisible(b.x, b.z)) b.seen = true; const show = b.seen; b.final.visible = show && (b.done || b.def.wall); b.decor.visible = show && b.done; if (b.stage) b.stage.visible = show; }
      if (b.smoke) tickSmoke(b.smoke, dt);
      if (b.def.wall) { if (b.tierSeen !== (PL(b.owner).tech.wall || 0)) { b.tierSeen = PL(b.owner).tech.wall || 0; wallModel(b); } if (b.def.gate) { const k = b.gateK || 0, w = b.gateWant || 0; if (k !== w) { b.gateK = w > k ? Math.min(1, k + dt * 2.5) : Math.max(0, k - dt * 2.5); setDoor(b.final, b.gateK); } } }
    }
    for (let i = pmis.length - 1; i >= 0; i--) { const s = pmis[i], t = units.find(u => u.id === s.tid) || buildings.find(b => b.id === s.tid);
      if (s.bal) { if (ballistic(s, t && !t.dead ? t : null, dt) >= 1) { stickArrow(s, t, !!t); scene.remove(s.m); pmis.splice(i, 1); } continue; }
      const tx = t ? t.x : s.x0, tz = t ? t.z : s.z0, ty = (t ? heightAt(tx, tz) : 0) + 2.5, d = Math.hypot(tx - s.x0, tz - s.z0); s.t += dt / Math.max(.15, d / (75 * s.slow));
      const k = Math.min(1, s.t); s.m.position.set(s.x0 + (tx - s.x0) * k, s.y0 + (ty - s.y0) * k + Math.sin(k * Math.PI) * d * .12, s.z0 + (tz - s.z0) * k); s.m.lookAt(tx, ty, tz);
      if (k >= 1 || !t) { scene.remove(s.m); pmis.splice(i, 1); } }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.m.scale.setScalar(f.r * (.4 + f.t * 1.6)); f.m.material.opacity = Math.max(0, 1 - f.t / .6); if (f.t > .6) { scene.remove(f.m); fx.splice(i, 1); } }
    for (let i = rubble.length - 1; i >= 0; i--) { const r = rubble[i]; r.t -= dt; if (r.t <= 0) { scene.remove(r.mesh); rubble.splice(i, 1); } }
    for (const tw of towers) tw.flag.rotation.y = Math.sin(T * 1.3 + tw.x) * .3;
  }
  /* host: run a guest's command as its own player (index rp); returns nothing */
  const OPS = ['smartOrder', 'moveTo', 'stop', 'gather', 'returnCargo', 'place', 'cancel', 'train', 'cancelQueue', 'build', 'repair', 'upgrade', 'research', 'callToArms', 'attack', 'attackMove', 'patrol', 'hold', 'learn', 'cast', 'buy', 'useItem', 'revive', 'placeWall', 'setGate', 'demolish'];
  function runRemote(rp, op, args) {
    if (!OPS.includes(op)) return;
    const find = id => units.find(u => u.id === id) || buildings.find(b => b.id === id) || PL(rp).fallen.find(h => h.id === id);
    const de = a => a == null ? a : Array.isArray(a) ? a.map(de) : typeof a !== 'object' ? a : a.e != null ? find(a.e) : a.mi != null ? mines[a.mi] : a.tr ? (grid.treeAt(a.tr[0], a.tr[1], 4) || grid.nearestTree(a.tr[0], a.tr[1], 8)) : a;
    let A = args.map(de);
    const mine = e => e && e.owner === rp;
    if (Array.isArray(A[0])) { A[0] = A[0].filter(mine); if (!A[0].length) return; }
    else if (op !== 'place') { if (!mine(A[0])) return; }
    if (op === 'place') { A[3] = (A[3] || []).filter(mine); A[4] = rp; }
    if (op === 'placeWall') A[2] = rp;
    if (op === 'revive' && !PL(rp).fallen.includes(A[1])) return;
    API[op](...A);
  }
  let onTreeFell = null, onGain = null, onHealPop = null;
  const API = {
    spawn: spawnUnit, players, P: players[0], units, buildings, mines, hall: players[0].hall, scout, mainMine: players[0].mine,
    update, smartOrder, moveTo, stop, gather, returnCargo, place, cancel, train, cancelQueue, build, repair, upgrade, callToArms,
    mark, stats, damage, attack, attackMove, patrol, hold, enemy, alive, atk, research, tier, hasDone, canHit, _add: addBuilding, NEU, towers, learn, canLearn, cast, buy, useItem, revive, heroCount, hasHero, idleWorkers, status, visionSources, canAfford, findEnemy, planWall, placeWall, setGate, demolish, spotFree,
    get time() { return T; }, get ended() { return ended; },
    onHit: fn => hitListeners.push(fn),
    set onTreeFell(f) { onTreeFell = f; }, set onGain(f) { onGain = f; }, set onHealPop(f) { onHealPop = f; }, set onSound(f) { onSound = f; }, set onFx(f) { onFx = f; }, set view(v) { VIEW = v; },
    snapshot, applySnap, runRemote, get puppet() { return puppet; }, unitModel, _iconBuilding: (k, o = 0) => makeFinal(k, o)
  };
  Object.defineProperty(API, 'hall', { get: () => PL(0).hall });
  Object.defineProperty(API, 'scout', { get: () => scout || PL(0).hall });
  if (puppet) {
    const ser = a => a == null ? a : Array.isArray(a) ? a.map(ser) : typeof a !== 'object' ? a : a.type === 'tree' ? { tr: [r1(a.x), r1(a.z)] } : a.type === 'mine' ? { mi: mines.indexOf(a) } : (a.type === 'unit' || a.type === 'building' || a.def) && a.id != null ? { e: a.id } : a;
    for (const op of OPS) { const local = API[op]; API[op] = (...args) => { send && send({ t: 'cmd', op, a: args.map(ser) });
      if (op === 'smartOrder') { const tg = args[3]; return tg && tg.owner != null && enemy(0, tg.owner) ? 'attack' : 'move'; }
      return true; }; }
  }
  return API;
}
