/* Asni Wars — game simulation: economy, building, training, and combat for several players.
   Player 0 is you (blue, team 1); bots are other owners (red, team 2). */
import { BUILDINGS, UNITS, START, CARRY, POP_MAX, MILITIA, armorCut } from './data.js?v=8';
import { model } from './assets.js?v=8';
import { makePerson } from './people.js?v=8';
import { makeHawk, animateHawk } from './hawk.js?v=8';
import { decorate, tickSmoke, BUILDING_FIT } from './decor.js?v=8';
import { MINES, BASES, RACES, heightAt } from './layout.js?v=8';

const MINE_SIZE = 14, MINE_TIME = 1.6, CHOP_TIME = 3.2, STAGES = ['neutral/building_scaffolding', 'neutral/building_stage_A', 'neutral/building_stage_B', 'neutral/building_stage_C'];
const TEAMHEX = { blue: '#4f8fe6', red: '#e0533f' };

/* setup.players: [{ corner:'human'|'demon'|'elf'|'orc', color:'blue'|'red', team, ai, difficulty }] */
export function createGame(THREE, { scene, grid, world, fow, toast, shadows = true, setup, onAlert, onEnd }) {
  const players = setup.players.map((s, i) => ({ id: i, ...s, hex: TEAMHEX[s.color], gold: START.gold, wood: START.wood, popCap: 0, popUsed: 0, alive: true, base: BASES.find(b => b.race === s.corner), mul: s.mul || 1 }));
  const units = [], buildings = [], mines = [], missiles = [], rubble = [];
  let nextId = 1, T = 0, lastAlert = -99, ended = false;
  for (const t of world.trees) t.type = 'tree';
  const PL = o => players[o];
  const enemy = (a, b) => PL(a).team !== PL(b).team;
  const alive = e => e && !e.dead && (e.type === 'unit' ? units.includes(e) : buildings.includes(e));

  /* ---------- shared meshes ---------- */
  const ringGeo = new THREE.RingGeometry(1, 1.18, 32).rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#9be27a', transparent: true, opacity: .9, depthTest: false });
  const ringMatE = new THREE.MeshBasicMaterial({ color: '#ff5a4a', transparent: true, opacity: .9, depthTest: false });
  const squareGeo = (() => { const s = new THREE.Shape(); s.moveTo(-1, -1); s.lineTo(1, -1); s.lineTo(1, 1); s.lineTo(-1, 1); s.lineTo(-1, -1); const h = new THREE.Path(); h.moveTo(-.94, -.94); h.lineTo(-.94, .94); h.lineTo(.94, .94); h.lineTo(.94, -.94); h.lineTo(-.94, -.94); s.holes.push(h); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
  const goldMat = fow.patch(new THREE.MeshStandardMaterial({ color: '#f2c14e', emissive: '#7a5208', emissiveIntensity: .4, flatShading: true }));
  const nuggetGeo = new THREE.OctahedronGeometry(.5, 0);
  const arrowGeo = new THREE.CylinderGeometry(.05, .05, 2.2, 4).rotateX(Math.PI / 2), arrowMat = new THREE.MeshBasicMaterial({ color: '#3a2a1a' });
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

  /* ---------- units ---------- */
  function spawnUnit(kind, x, z, owner = 0) {
    const def = UNITS[kind], pl = PL(owner);
    const u = { id: nextId++, type: 'unit', kind, def, owner, x, z, rot: 0, hp: def.hp, maxHp: def.hp, path: [], state: 'idle', carry: null, timer: 0, hidden: false, sel: false, anim: Math.random() * 6, cd: 0, think: Math.random() * .4, lastHit: -99 };
    if (kind === 'scout') { u.mesh = makeHawk(THREE, m => fow.patch(m)); u.mesh.scale.setScalar(.95); u.bank = 0; }
    else {
      const p = makePerson(THREE, def.role, { team: pl.hex, inject: fow.inject, shadows });
      u.mesh = p.root; u.rig = p; u.tool = p.tool; u.nug = p.gold; u.log = p.log;
    }
    u.ring = makeRing(def.radius * (def.flying ? 1.7 : 2), false, owner); scene.add(u.ring);
    scene.add(u.mesh);
    pl.popUsed += def.pop || 0;
    units.push(u); placeUnit(u);
    return u;
  }
  function placeUnit(u) {
    const gy = Math.max(heightAt(u.x, u.z), 0);
    u.mesh.position.set(u.x, gy + (u.def.flying ? 13 + Math.sin(u.anim * 1.1) * .6 : 0) - (u.sink || 0), u.z);
    u.mesh.rotation.y = u.rot;
    u.ring.position.set(u.x, gy + .2, u.z); u.ring.visible = u.sel && !u.hidden && !u.dead && u.mesh.visible;
  }
  const atk = u => u.militia > 0 ? MILITIA : u.def.attack;
  const armorOf = e => e.type === 'unit' ? (e.militia > 0 ? MILITIA.armor : e.def.armor || 0) : e.def.armor || 0;

  /* ---------- buildings ---------- */
  function addBuilding(kind, x, z, done, owner = 0) {
    const def = BUILDINGS[kind], pl = PL(owner);
    const b = { id: nextId++, type: 'building', kind, def, owner, x, z, size: def.size, hp: done ? def.hp : def.hp * .1, maxHp: def.hp, progress: done ? 1 : 0, done, queue: [], rally: null, builders: new Set(), sel: false, stageIdx: -1, cd: 0, lastHit: -99, seen: owner === 0 };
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
    const def = b.def, col = PL(b.owner).color;
    if (b.final) { scene.remove(b.final); scene.remove(b.decor); }
    const mdl = Array.isArray(def.model) ? def.model[Math.floor(Math.random() * def.model.length)] : def.model;
    b.final = model(THREE, `${col}/building_${mdl}_${col}`, def.size * BUILDING_FIT);
    b.final.position.set(b.x, heightAt(b.x, b.z), b.z); scene.add(b.final); b.final.visible = b.done;
    const dec = decorate(THREE, { kind: b.kind, size: def.size, height: b.final.userData.height, team: col, patch: m => fow.patch(m) });
    b.decor = dec.group; b.smoke = dec.smoke; b.decor.position.copy(b.final.position); b.decor.visible = b.done; scene.add(b.decor);
  }
  function setStage(b, i) {
    if (b.stageIdx === i) return;
    if (b.stage) scene.remove(b.stage);
    b.stage = model(THREE, STAGES[i], b.size * .95); b.stage.position.set(b.x, heightAt(b.x, b.z), b.z); scene.add(b.stage);
    b.stageIdx = i;
  }
  function finish(b) {
    b.done = true; b.progress = 1; b.hp = Math.max(b.hp, b.maxHp * .99); b.hp = b.maxHp;
    if (b.stage) { scene.remove(b.stage); b.stage = null; }
    b.final.visible = true; b.decor.visible = true;
    const pl = PL(b.owner); pl.popCap = Math.min(POP_MAX, pl.popCap + (b.def.pop || 0));
    if (b.owner === 0) toast('สร้างเสร็จ: ' + b.def.name);
    for (const u of b.builders) if (u.state === 'building') { u.state = 'idle'; }
    b.builders.clear();
  }
  function removeBuilding(b, destroyed) {
    scene.remove(b.final); scene.remove(b.decor); if (b.stage) scene.remove(b.stage); scene.remove(b.ring);
    grid.stampRect(b.x, b.z, b.size, 0);
    const pl = PL(b.owner);
    if (b.done) pl.popCap -= b.def.pop || 0;
    for (const q of b.queue) pl.popUsed -= UNITS[q.kind].pop || 0;
    buildings.splice(buildings.indexOf(b), 1);
    b.dead = true;
    if (destroyed) {
      const r = model(THREE, 'neutral/building_destroyed', b.size * .9); r.position.set(b.x, heightAt(b.x, b.z), b.z); r.visible = b.final.visible || b.seen; scene.add(r); rubble.push({ mesh: r, t: 60 });
    }
    checkEnd();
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
      u.path = grid.findPath(u.x, u.z, u.goal, u.goal.near ? 12000 : 60000) || []; u.waiting = false;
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
    const sp = u.def.speed * dt;
    if (d <= sp) { u.x = p.x; u.z = p.z; u.path.shift(); }
    else { u.x += dx / d * sp; u.z += dz / d * sp; }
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
    if (!canAfford(def, owner)) return null;
    if (!grid.rectFree(x, z, def.size)) { if (owner === 0) toast('วางตรงนี้ไม่ได้'); return null; }
    pay(def, owner);
    const b = addBuilding(kind, x, z, false, owner);
    const w = workers.filter(u => u.def.worker && !u.dead).sort((a, c) => Math.hypot(a.x - x, a.z - z) - Math.hypot(c.x - x, c.z - z))[0];
    if (w) build(w, b);
    return b;
  }
  function cancel(b) {
    if (b.upgrading) { refund(b.upgrading, 1, b.owner); b.upgrading = null; return; }
    if (b.done) { if (b.queue.length) cancelQueue(b, b.queue.length - 1); return; }
    refund(b.def, .75, b.owner); for (const u of b.builders) { u.state = 'idle'; u.site = null; }
    removeBuilding(b, false); if (b.owner === 0) toast('ยกเลิกการสร้าง คืนเงิน 75%');
  }
  function train(b, kind) {
    const def = UNITS[kind], pl = PL(b.owner);
    if (!b.done || b.upgrading) return false;
    const warn = b.owner === 0;
    if (b.queue.length >= 5) { warn && toast('คิวเต็มแล้ว (สูงสุด 5)'); return false; }
    if (pl.popUsed + (def.pop || 0) > pl.popCap) { warn && toast(pl.popCap >= POP_MAX ? 'ประชากรเต็มเพดานแล้ว' : 'ประชากรเต็ม: สร้างบ้านเพิ่ม'); return false; }
    if (!canAfford(def, b.owner, warn)) return false;
    pay(def, b.owner); pl.popUsed += def.pop || 0;
    b.queue.push({ kind, t: 0, total: def.time });
    return true;
  }
  function cancelQueue(b, i) { const q = b.queue[i]; if (!q) return; b.queue.splice(i, 1); refund(UNITS[q.kind], 1, b.owner); PL(b.owner).popUsed -= UNITS[q.kind].pop || 0; }
  function upgrade(b, idx = 0) {
    const up = b.def.upgrades && b.def.upgrades[idx]; if (!up || !b.done || b.upgrading || b.queue.length) return false;
    if (!canAfford(up, b.owner, b.owner === 0)) return false;
    pay(up, b.owner); b.upgrading = { ...up, t: 0 }; return true;
  }
  function spawnFrom(b, kind) {
    const tgt = b.rally || { x: b.x, z: b.z + b.size };
    const ang = Math.atan2(tgt.z - b.z, tgt.x - b.x), d = b.size / 2 + 2.5;
    const f = grid.nearestFree(b.x + Math.cos(ang) * d, b.z + Math.sin(ang) * d, 10) || { x: b.x, z: b.z + d };
    PL(b.owner).popUsed -= UNITS[kind].pop || 0;
    const u = spawnUnit(kind, f.x, f.z, b.owner);
    if (b.rally) { if (b.rally.res && u.def.worker) gather(u, b.rally.res); else if (u.def.worker) moveTo([u], b.rally.x, b.rally.z); else attackMove([u], b.rally.x, b.rally.z); }
    return u;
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
      if (e.dead || e.hidden || e.def.flying || !enemy(u.owner, e.owner)) continue;
      const d = Math.hypot(e.x - u.x, e.z - u.z); if (d > radius) continue;
      const w = d - (e.def.attack ? 6 : 0);   // prefer fighters
      if (w < bd && visibleTo(u.owner, e)) { bd = w; best = e; }
    }
    if (best) return best;
    for (const b of buildings) { if (!enemy(u.owner, b.owner)) continue; const d = Math.hypot(b.x - u.x, b.z - u.z) - b.size / 2; if (d < radius && d < bd && visibleTo(u.owner, b)) { bd = d; best = b; } }
    return best;
  }
  function attack(list, target) {
    for (const u of list) {
      if (u.type !== 'unit' || u.dead || !atk(u) || !enemy(u.owner, target.owner)) continue;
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
  function damage(t, amt, src) {
    if (t.dead) return;
    const real = Math.max(1, Math.round(amt * (1 - armorCut(armorOf(t)))));
    t.hp -= real; t.lastHit = T;
    if (src && t.type === 'unit' && !t.dead && src.owner != null) {
      // fight back if idle, or if a soldier on hold/amove with nothing better to do
      const a = atk(t);
      if (a && (t.state === 'idle' || ((t.state === 'amove' || t.state === 'patrol') && !t.target)) && !(t.def.worker && !t.militia && src.type === 'unit' && src.def.attack && src.def.attack.range > 5)) { t.after = t.state === 'idle' ? 'idle' : t.state; t.target = src; t.state = 'attack'; t.chaseT = 0; }
    }
    if (src && t.owner === 0 && onAlert && T - lastAlert > 10) { lastAlert = T; onAlert(t.x, t.z, t.type === 'building'); }
    if (src) for (const fn of hitListeners) fn(t, src);
    if (t.hp <= 0) kill(t);
  }
  const hitListeners = [];
  function kill(e) {
    if (e.dead) return;
    if (e.type === 'building') { removeBuilding(e, true); return; }
    e.dead = true; e.state = 'dead'; e.deadT = 0; e.sel = false; leaveBuild(e); e.target = null;
    PL(e.owner).popUsed -= e.def.pop || 0;
    if (e.hidden) { e.hidden = false; }
    if (e.rig) { e.rig.play('Death01', 1, true); if (e.nug) { e.nug.visible = false; e.log.visible = false; } }
    checkEnd();
  }
  function shoot(from, target, dmg, height = 3.2) {
    const m = new THREE.Mesh(arrowGeo, arrowMat);
    const sy = (from.type === 'building' ? (from.final.userData.height || 10) * .85 : height) + heightAt(from.x, from.z);
    m.position.set(from.x, sy, from.z); scene.add(m);
    missiles.push({ m, x0: from.x, y0: sy, z0: from.z, target, dmg, src: from, t: 0, owner: from.owner });
  }
  function updateMissiles(dt) {
    for (let i = missiles.length - 1; i >= 0; i--) {
      const s = missiles[i], t = s.target;
      const tx = t.x, tz = t.z, ty = heightAt(tx, tz) + (t.type === 'building' ? 5 : 2.8);
      const d = Math.hypot(tx - s.x0, tz - s.z0); const dur = Math.max(.15, d / 75); s.t += dt / dur;
      const k = Math.min(1, s.t), x = s.x0 + (tx - s.x0) * k, z = s.z0 + (tz - s.z0) * k, y = s.y0 + (ty - s.y0) * k + Math.sin(Math.PI * k) * d * .08;
      const px = s.m.position.x, py = s.m.position.y, pz = s.m.position.z;
      s.m.position.set(x, y, z); s.m.lookAt(x + (x - px), y + (y - py), z + (z - pz));
      s.m.visible = fow.isVisible(x, z);
      if (k >= 1) { if (alive(t)) damage(t, s.dmg, s.src); scene.remove(s.m); missiles.splice(i, 1); }
    }
  }
  function swingAnim(u) { const a = atk(u).anim; return Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a; }
  /* one unit fighting its target; returns false when the target is gone */
  function fight(u, dt, holdGround) {
    const t = u.target;
    if (!alive(t) || (t.type === 'unit' && (t.hidden || !visibleTo(u.owner, t)) && edgeDist(u, t) > 8)) { u.target = null; return false; }
    const a = atk(u), d = edgeDist(u, t);
    if (u.swingT != null) {   // mid-swing: finish it
      u.swingT += dt; face(u, Math.atan2(t.x - u.x, t.z - u.z), dt);
      if (!u.hitDone && u.swingT >= a.hit) { u.hitDone = true; const dmg = a.dmg[0] + Math.random() * (a.dmg[1] - a.dmg[0]); if (a.missile) shoot(u, t, dmg); else if (d <= a.range + 1.2) damage(t, dmg, u); }
      if (u.swingT >= Math.min(a.cd * .9, .9)) u.swingT = null;
      return true;
    }
    if (d <= a.range) {
      u.path = []; u.waiting = false; face(u, Math.atan2(t.x - u.x, t.z - u.z), dt);
      if (u.cd <= 0) { u.cd = a.cd; u.swingT = 0; u.hitDone = false; u.swingName = swingAnim(u); if (u.rig) u.rig.play(u.swingName, 1.15, true); }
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
    const us = list.filter(u => u.type === 'unit' && u.owner === 0 && !u.dead);
    if (!us.length) {
      const trainers = list.filter(b => b.type === 'building' && b.def.trains && b.owner === 0);
      for (const b of trainers) b.rally = { x, z, res: target && (target.type === 'mine' || target.type === 'tree') ? target : null };
      return trainers.length ? 'rally' : null;
    }
    if (target && (target.type === 'unit' || target.type === 'building') && !target.dead && enemy(0, target.owner)) {
      const fighters = us.filter(u => atk(u)); attack(fighters, target); const rest = us.filter(u => !atk(u)); if (rest.length) moveTo(rest, x, z); return 'attack';
    }
    const workers = us.filter(u => u.def.worker && !(u.militia > 0)), others = us.filter(u => !workers.includes(u));
    if (target && (target.type === 'mine' || target.type === 'tree') && workers.length) {
      workers.forEach((u, i) => { let r = target; if (target.type === 'tree' && i > 0) r = grid.nearestTree(target.x + (i % 3 - 1) * 5, target.z + (Math.floor(i / 3) % 3 - 1) * 5, 14) || target; gather(u, r); });
      if (others.length) moveTo(others, x, z);
      return target.type === 'mine' ? 'gold' : 'wood';
    }
    if (target && target.type === 'building' && target.owner === 0 && workers.length) {
      if (!target.done) { workers.forEach(u => build(u, target)); if (others.length) moveTo(others, x, z); return 'build'; }
      const carriers = workers.filter(u => u.carry && target.def.drop && target.def.drop.includes(u.carry.type));
      if (carriers.length) { carriers.forEach(u => { u.drop = target; goTo(u, { x: target.x, z: target.z, half: target.size / 2 }, 'toDrop'); }); const rest = workers.filter(u => !carriers.includes(u)); if (rest.length) target.hp < target.maxHp ? rest.forEach(u => repair(u, target)) : moveTo(rest, x, z); return 'return'; }
      if (target.hp < target.maxHp) { workers.forEach(u => repair(u, target)); if (others.length) moveTo(others, x, z); return 'repair'; }
    }
    moveTo(us, x, z); return 'move';
  }

  /* ---------- update ---------- */
  function update(dt) {
    if (ended) return;
    T += dt;
    processPaths();
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i];
      u.anim += dt; u.cd -= dt;
      if (u.dead) {
        u.deadT += dt; if (u.rig) u.rig.mixer.update(dt);
        if (u.deadT > 3) u.sink = (u.deadT - 3) * 1.4;
        placeUnit(u);
        if (u.deadT > 5.5) { scene.remove(u.mesh); scene.remove(u.ring); units.splice(i, 1); }
        continue;
      }
      if (u.militia > 0) { u.militia -= dt; if (u.militia <= 0) { u.militia = 0; u.target = null; u.state = 'idle'; if (u.prevRes) gather(u, u.prevRes); u.prevRes = null; } }
      const a = atk(u);
      u.think -= dt;
      const think = u.think <= 0; if (think) u.think = .35 + Math.random() * .15;
      switch (u.state) {
        case 'idle':
          if (a && think && (!u.def.worker || u.militia > 0)) { const e = findEnemy(u, u.def.vision * .85); if (e) { u.target = e; u.after = 'idle'; u.state = 'attack'; u.chaseT = 0; } }
          break;
        case 'hold':
          if (u.target) { if (!fight(u, dt, true)) u.target = null; }
          else if (a && think) { const e = findEnemy(u, a.range + u.def.radius + 3); if (e) u.target = e; }
          break;
        case 'attack':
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
            const amt = Math.min(CARRY, t.wood); t.wood -= amt; u.carry = { type: 'wood', amt };
            if (t.wood <= 0) { world.fellTree(t); grid.stampTree(t, false); onTreeFell && onTreeFell(t); }
            returnCargo(u);
          }
          break;
        }
        case 'toDrop': {
          const s = step(u, dt);
          if (!u.drop || !buildings.includes(u.drop)) { returnCargo(u); break; }
          if (s === 'arrived') {
            if (u.carry) { PL(u.owner)[u.carry.type] += u.carry.amt; if (u.owner === 0) onGain && onGain(u.carry.type, u.carry.amt, u.x, u.z); u.carry = null; }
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
      // visuals
      if (u.nug) { u.nug.visible = !!u.carry && u.carry.type === 'gold' && !u.hidden; u.log.visible = !!u.carry && u.carry.type === 'wood'; }
      if (u.def.flying) {
        const turn = u.prevRot != null ? Math.atan2(Math.sin(u.rot - u.prevRot), Math.cos(u.rot - u.prevRot)) / Math.max(dt, 1e-3) : 0; u.prevRot = u.rot;
        u.bank += (Math.max(-.6, Math.min(.6, -turn * .25)) - u.bank) * Math.min(1, dt * 4);
        u.flap = (u.flap || 0) + ((u.state === 'move' && u.path && u.path.length && Math.hypot(u.path[0].x - u.x, u.path[0].z - u.z) > 30 ? .25 : u.state === 'move' ? .8 : (Math.sin(u.anim * .7) > .85 ? .6 : 0)) - (u.flap || 0)) * Math.min(1, dt * 2);
        animateHawk(u.mesh, u.anim, u.flap, u.bank);
      } else if (u.rig) {
        const st = u.state, moving = !u.waiting && u.path && u.path.length && ['move', 'toRes', 'toDrop', 'toBuild', 'toRepair', 'amove', 'patrol', 'attack'].includes(st);
        if (u.swingT != null) { /* attack clip already playing */ }
        else u.rig.play(moving ? 'Jog_Fwd_Loop' : (st === 'chop' || st === 'building' || st === 'repairing') ? 'Sword_Regular_A' : 'Idle_Loop', moving ? 1.05 : 1);
        if (u.def.role === 'peasant' && u.tool) u.tool.visible = st === 'chop' || st === 'building' || st === 'repairing' || u.militia > 0 || u.swingT != null;
        if (u.def.role === 'archer' && u.tool) { const shooting = st === 'attack' || st === 'hold' && u.target; u.tool.visible = !!shooting; u.tool.userData.back.visible = !shooting; }
        if (!u.hidden && u.mesh.visible) u.rig.mixer.update(dt); else if (!u.hidden) u.rig.mixer.update(0);
      }
      // enemies are only drawn where you can see them
      if (u.owner !== 0 && !u.hidden) u.mesh.visible = fow.isVisible(u.x, u.z);
    }
    separate(dt);
    for (const u of units) if (!u.dead) placeUnit(u);

    for (const b of buildings.slice()) {
      if (b.owner !== 0) { if (!b.seen && fow.isVisible(b.x, b.z)) b.seen = true; const show = b.seen; b.final.visible = show && b.done; b.decor.visible = show && b.done; if (b.stage) b.stage.visible = show; }
      if (!b.done) {
        const n = b.builders.size;
        if (n) { const rate = (1 + .6 * (n - 1)) / b.def.time * PL(b.owner).mul; b.progress = Math.min(1, b.progress + rate * dt); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * .9 * rate * dt); setStage(b, Math.min(3, Math.floor(b.progress * 4))); if (b.progress >= 1) finish(b); }
      } else if (b.upgrading) {
        const up = b.upgrading; up.t += dt;
        if (up.t >= up.time) { const frac = b.hp / b.maxHp; b.upgrading = null; b.kind = up.to; b.def = BUILDINGS[up.to]; b.maxHp = b.def.hp; b.hp = b.maxHp * frac; setModel(b); b.final.visible = b.decor.visible = true; if (b.owner === 0) toast('ยกระดับเสร็จ: ' + b.def.name); }
      } else if (b.queue.length) {
        const q = b.queue[0]; q.t += dt * PL(b.owner).mul;
        if (q.t >= q.total) { b.queue.shift(); spawnFrom(b, q.kind); }
      }
      if (b.done && b.def.attack) {   // towers
        b.cd -= dt;
        if (b.cd <= 0) { const t = (b.target && alive(b.target) && Math.hypot(b.target.x - b.x, b.target.z - b.z) < b.def.attack.range + 4 && !b.target.dead) ? b.target : findEnemyFrom(b, b.def.attack.range); b.target = t; if (t) { b.cd = b.def.attack.cd; const a = b.def.attack; shoot(b, t, a.dmg[0] + Math.random() * (a.dmg[1] - a.dmg[0])); } }
      }
      b.ring.visible = b.sel;
      if (b.done && b.smoke) tickSmoke(b.smoke, dt);
    }
    updateMissiles(dt);
    for (let i = rubble.length - 1; i >= 0; i--) { const r = rubble[i]; r.t -= dt; if (r.t <= 0) { scene.remove(r.mesh); rubble.splice(i, 1); } }
  }
  function findEnemyFrom(b, range) {
    let best = null, bd = 1e9;
    for (const e of units) { if (e.dead || e.hidden || !enemy(b.owner, e.owner)) continue; const d = Math.hypot(e.x - b.x, e.z - b.z); if (d < range && d < bd) { bd = d; best = e; } }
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
    for (const p of players) if (p.alive && !buildings.some(b => b.owner === p.id)) { p.alive = false; if (p.id !== 0) toast('ฝ่ายศัตรูถูกกำจัดแล้ว!'); }
    const teamsLeft = new Set(players.filter(p => p.alive).map(p => p.team));
    if (teamsLeft.size <= 1 && players.length > 1) { ended = true; onEnd && onEnd(teamsLeft.has(PL(0).team)); }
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
    for (const u of units) if (u.owner === 0 && !u.hidden && !u.dead) s.push({ x: u.x, z: u.z, r: u.def.vision });
    for (const b of buildings) if (b.owner === 0) s.push({ x: b.x, z: b.z, r: b.done ? b.def.vision : 14 });
    return s;
  };

  /* ---------- start: each player gets a town hall + 5 peasants ---------- */
  for (const pl of players) {
    const bx = pl.base.x, bz = pl.base.z, sx = Math.sign(bx), sz = Math.sign(bz);
    const hall = addBuilding('hall', bx - sx * 8, bz - sz * 10, true, pl.id);
    pl.hall = hall;
    pl.mine = mines.filter(m => m.kind === 'main').sort((a, b) => Math.hypot(a.x - bx, a.z - bz) - Math.hypot(b.x - bx, b.z - bz))[0];
    const mdx = Math.sign(pl.mine.x - hall.x);
    for (let i = 0; i < START.peasants; i++) {
      const f = grid.nearestFree(hall.x + mdx * 17, hall.z - 6 + i * 3.4, 8);
      const u = spawnUnit('peasant', f.x, f.z, pl.id); u.rot = mdx * Math.PI / 2;
    }
  }
  const scout = spawnUnit('scout', PL(0).base.x + 34, PL(0).base.z + 30, 0);

  let onTreeFell = null, onGain = null;
  return {
    spawn: spawnUnit, players, P: players[0], units, buildings, mines, hall: players[0].hall, scout, mainMine: players[0].mine,
    update, smartOrder, moveTo, stop, gather, returnCargo, place, cancel, train, cancelQueue, build, repair, upgrade, callToArms,
    attack, attackMove, patrol, hold, enemy, alive, atk, idleWorkers, status, visionSources, canAfford, findEnemy,
    get time() { return T; }, get ended() { return ended; },
    onHit: fn => hitListeners.push(fn),
    set onTreeFell(f) { onTreeFell = f; }, set onGain(f) { onGain = f; }
  };
}
