/* Asni Wars — game simulation (step 2, round 1): peasants gather gold and wood, build, the town hall trains.
   One human player (owner 0). Combat and bots come in later rounds. */
import { BUILDINGS, UNITS, START, CARRY, POP_MAX } from './data.js?v=5';
import { model } from './assets.js?v=5';
import { MINES, BASES, PLAYER_RACE, RACES, heightAt } from './layout.js?v=5';

const MINE_SIZE = 14, MINE_TIME = 1.6, CHOP_TIME = 3.2, STAGES = ['neutral/building_scaffolding', 'neutral/building_stage_A', 'neutral/building_stage_B', 'neutral/building_stage_C'];

export function createGame(THREE, { scene, grid, world, fow, mergeGeometries, toast, team = 'blue' }) {
  const P = { gold: START.gold, wood: START.wood, popCap: 0, popUsed: 0 };
  const units = [], buildings = [], mines = [];
  let nextId = 1;
  const own = BASES.find(b => b.race === PLAYER_RACE);
  for (const t of world.trees) t.type = 'tree';
  const teamCol = new THREE.Color(RACES[PLAYER_RACE].color);

  /* ---------- shared meshes ---------- */
  const colored = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3), col = new THREE.Color(c); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
  const peasantGeo = mergeGeometries([
    colored(new THREE.BoxGeometry(.9, 1, .6).translate(0, .5, 0), '#5a4430'),
    colored(new THREE.CylinderGeometry(.55, .72, 1.3, 7).translate(0, 1.6, 0), '#b08a5a'),
    colored(new THREE.CylinderGeometry(.74, .74, .22, 7).translate(0, 1.15, 0), teamCol),
    colored(new THREE.BoxGeometry(.26, .95, .26).translate(.78, 1.65, 0), '#a07c50'),
    colored(new THREE.BoxGeometry(.26, .95, .26).translate(-.78, 1.65, 0), '#a07c50'),
    colored(new THREE.SphereGeometry(.46, 8, 6).translate(0, 2.55, 0), '#f0c8a0'),
    colored(new THREE.ConeGeometry(.8, .5, 8).translate(0, 2.98, 0), '#d8b860'),
    colored(new THREE.CylinderGeometry(.8, .8, .06, 8).translate(0, 2.75, 0), '#c8a850')
  ]);
  const unitMat = fow.patch(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85 }));
  const goldMat = fow.patch(new THREE.MeshStandardMaterial({ color: '#f2c14e', emissive: '#7a5208', emissiveIntensity: .4, flatShading: true }));
  const woodMat = fow.patch(new THREE.MeshStandardMaterial({ color: '#8a5a32', flatShading: true }));
  const toolMat = fow.patch(new THREE.MeshStandardMaterial({ color: '#8a8f99', flatShading: true }));
  const nuggetGeo = new THREE.OctahedronGeometry(.5, 0), logGeo = new THREE.CylinderGeometry(.22, .22, 1.8, 6).rotateZ(Math.PI / 2);
  const toolGeo = mergeGeometries([new THREE.CylinderGeometry(.07, .07, 1.5, 5).translate(0, .75, 0), new THREE.BoxGeometry(.7, .18, .14).translate(.1, 1.45, 0)]);
  const ringGeo = new THREE.RingGeometry(1, 1.18, 32).rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#9be27a', transparent: true, opacity: .9, depthTest: false });
  const squareGeo = (() => { const s = new THREE.Shape(); s.moveTo(-1, -1); s.lineTo(1, -1); s.lineTo(1, 1); s.lineTo(-1, 1); s.lineTo(-1, -1); const h = new THREE.Path(); h.moveTo(-.94, -.94); h.lineTo(-.94, .94); h.lineTo(.94, .94); h.lineTo(.94, -.94); h.lineTo(-.94, -.94); s.holes.push(h); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })();

  function makeRing(r, square) { const m = new THREE.Mesh(square ? squareGeo : ringGeo, ringMat); m.scale.setScalar(r); m.renderOrder = 6; m.visible = false; return m; }

  /* ---------- mines (KayKit model replaces the placeholder) ---------- */
  for (const g of world.mineMeshes) g.visible = false;
  for (const m of MINES) {
    const mesh = model(THREE, team + '/building_mine_' + team, MINE_SIZE + 2);
    const y = heightAt(m.x, m.z); mesh.position.set(m.x, y, m.z); mesh.rotation.y = Math.atan2(-m.x, -m.z);
    // a few gold crystals so it reads as a gold mine
    for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(nuggetGeo, goldMat); const a = k * 1.05 + .3; c.position.set(Math.cos(a) * 4.5, 2.5 + (k % 3), Math.sin(a) * 3.5); c.scale.set(1.2, 2, 1.2); c.rotation.set(k, k * 2, .3); mesh.add(c); }
    scene.add(mesh);
    mines.push({ type: 'mine', x: m.x, z: m.z, kind: m.kind, gold: m.gold, max: m.gold, mesh, size: MINE_SIZE });
  }

  /* ---------- units ---------- */
  function spawnUnit(kind, x, z, owner = 0) {
    const def = UNITS[kind];
    const u = { id: nextId++, type: 'unit', kind, def, owner, x, z, rot: 0, hp: def.hp, maxHp: def.hp, path: [], state: 'idle', carry: null, timer: 0, hidden: false, sel: false, anim: Math.random() * 6 };
    if (kind === 'peasant') {
      const g = new THREE.Group(); const body = new THREE.Mesh(peasantGeo, unitMat); body.castShadow = true; g.add(body); u.body = body;
      const nug = new THREE.Mesh(nuggetGeo, goldMat); nug.position.set(0, 3.6, 0); nug.visible = false; g.add(nug); u.nug = nug;
      const log = new THREE.Mesh(logGeo, woodMat); log.position.set(0, 2.1, -.7); log.visible = false; g.add(log); u.log = log;
      const tool = new THREE.Mesh(toolGeo, toolMat); tool.position.set(.85, 1.3, .2); tool.visible = false; g.add(tool); u.tool = tool;
      g.scale.setScalar(1.45); u.mesh = g;
    } else u.mesh = scoutMesh();
    u.ring = makeRing(def.radius * (def.flying ? 1.7 : 2)); scene.add(u.ring);
    scene.add(u.mesh);
    P.popUsed += def.pop || 0;
    units.push(u); placeUnit(u);
    return u;
  }
  function scoutMesh() {
    const g = new THREE.Group(), white = fow.patch(new THREE.MeshStandardMaterial({ color: '#e9eef7', flatShading: true })), blue = fow.patch(new THREE.MeshStandardMaterial({ color: teamCol, flatShading: true }));
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), white); body.scale.set(1, .8, 2.2); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.75, 8, 6), white); head.position.set(0, .4, 2); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 5), goldMat); beak.rotation.x = Math.PI / 2; beak.position.set(0, .3, 2.9); g.add(beak);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.4, .15, 1.4), blue); tail.position.set(0, 0, -2.4); g.add(tail);
    for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * .8, .2, 0); const w = new THREE.Mesh(new THREE.BoxGeometry(3.6, .14, 1.5), blue); w.position.x = s * 1.8; p.add(w); g.add(p); g.userData[s < 0 ? 'wl' : 'wr'] = p; }
    g.traverse(o => { o.castShadow = true; }); g.scale.setScalar(1.5);
    return g;
  }
  function placeUnit(u) {
    const gy = Math.max(heightAt(u.x, u.z), 0);
    const bob = u.state === 'move' || u.state === 'toRes' || u.state === 'toDrop' || u.state === 'toBuild' ? Math.abs(Math.sin(u.anim * 9)) * .35 : 0;
    u.mesh.position.set(u.x, gy + (u.def.flying ? 12 + Math.sin(u.anim * 2.2) * .5 : bob), u.z);
    u.mesh.rotation.y = u.rot;
    u.ring.position.set(u.x, gy + .2, u.z); u.ring.visible = u.sel && !u.hidden;
  }

  /* ---------- buildings ---------- */
  function addBuilding(kind, x, z, done, owner = 0) {
    const def = BUILDINGS[kind];
    const b = { id: nextId++, type: 'building', kind, def, owner, x, z, size: def.size, hp: done ? def.hp : def.hp * .1, maxHp: def.hp, progress: done ? 1 : 0, done, queue: [], rally: null, builders: new Set(), sel: false, stageIdx: -1 };
    const mdl = Array.isArray(def.model) ? def.model[Math.floor(Math.random() * def.model.length)] : def.model;
    b.final = model(THREE, team + '/building_' + mdl + '_' + team, def.size);
    b.final.position.set(x, heightAt(x, z), z); scene.add(b.final);
    b.final.visible = done;
    b.ring = makeRing(def.size / 2 + 1, true); b.ring.position.set(x, heightAt(x, z) + .25, z); scene.add(b.ring);
    grid.stampRect(x, z, def.size, 2);
    buildings.push(b);
    if (done) { P.popCap = Math.min(POP_MAX, P.popCap + (def.pop || 0)); }
    else setStage(b, 0);
    // nudge units out of the new footprint
    for (const u of units) if (!u.def.flying && !grid.isWalkable(u.x, u.z)) { const f = grid.nearestFree(u.x, u.z, 14); if (f) { u.x = f.x; u.z = f.z; } }
    return b;
  }
  function setStage(b, i) {
    if (b.stageIdx === i) return;
    if (b.stage) scene.remove(b.stage);
    b.stage = model(THREE, STAGES[i], b.size * .95); b.stage.position.set(b.x, heightAt(b.x, b.z), b.z); scene.add(b.stage);
    b.stageIdx = i;
  }
  function finish(b) {
    b.done = true; b.progress = 1; b.hp = b.maxHp;
    if (b.stage) { scene.remove(b.stage); b.stage = null; }
    b.final.visible = true;
    P.popCap = Math.min(POP_MAX, P.popCap + (b.def.pop || 0));
    toast('สร้างเสร็จ: ' + b.def.name);
    for (const u of b.builders) if (u.state === 'building') { u.state = 'idle'; u.tool.visible = false; }
    b.builders.clear();
  }
  function removeBuilding(b) {
    scene.remove(b.final); if (b.stage) scene.remove(b.stage); scene.remove(b.ring);
    grid.stampRect(b.x, b.z, b.size, 0);
    if (b.done) P.popCap -= b.def.pop || 0;
    buildings.splice(buildings.indexOf(b), 1);
  }

  /* ---------- costs ---------- */
  function canAfford(def, warn = true) {
    if (P.gold < def.gold) { warn && toast('ทองไม่พอ'); return false; }
    if (P.wood < (def.wood || 0)) { warn && toast('ไม้ไม่พอ'); return false; }
    return true;
  }
  const pay = def => { P.gold -= def.gold; P.wood -= def.wood || 0; };
  const refund = (def, f) => { P.gold += Math.floor(def.gold * f); P.wood += Math.floor((def.wood || 0) * f); };

  /* ---------- paths: computed a few per frame so big group orders don't freeze the game ---------- */
  const pathQ = [];
  function goTo(u, goal, state) {
    u.goal = goal; u.state = state; u.path = null; u.waiting = true;
    if (u.def.flying) { u.path = [{ x: goal.x, z: goal.z }]; u.waiting = false; return; }
    if (!pathQ.includes(u)) pathQ.push(u);
  }
  function processPaths() {
    const t0 = performance.now();
    while (pathQ.length && performance.now() - t0 < 6) {
      const u = pathQ.shift(); if (!u.goal || u.dead) continue;
      u.path = grid.findPath(u.x, u.z, u.goal) || []; u.waiting = false;
    }
  }
  const reached = (u, g) => g.half != null ? (Math.abs(u.x - g.x) <= g.half + 2 && Math.abs(u.z - g.z) <= g.half + 2) : Math.hypot(u.x - g.x, u.z - g.z) <= (g.r || 1.2) + .6;
  function step(u, dt) {   // returns 'go' | 'arrived' | 'stuck'
    if (u.waiting) return 'go';
    if (reached(u, u.goal)) return 'arrived';
    if (!u.path || !u.path.length) return 'stuck';
    const p = u.path[0], dx = p.x - u.x, dz = p.z - u.z, d = Math.hypot(dx, dz);
    const sp = u.def.speed * dt;
    if (d <= sp) { u.x = p.x; u.z = p.z; u.path.shift(); }
    else { u.x += dx / d * sp; u.z += dz / d * sp; }
    const want = Math.atan2(dx, dz); let dr = want - u.rot; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); u.rot += dr * Math.min(1, dt * 12);
    return 'go';
  }

  /* ---------- resources ---------- */
  const goalFor = res => res.type === 'mine' ? { x: res.x, z: res.z, half: res.size / 2 } : { x: res.x, z: res.z, r: 3.4 };
  function dropFor(u, type) {
    let best = null, bd = 1e9;
    for (const b of buildings) if (b.owner === u.owner && b.done && b.def.drop && b.def.drop.includes(type)) { const d = Math.hypot(b.x - u.x, b.z - u.z); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  function gather(u, res) {
    if (!u.def.worker) return;
    if (res.type === 'tree' && res.wood <= 0) res = grid.nearestTree(res.x, res.z, 30);
    if (!res || (res.type === 'mine' && res.gold <= 0)) { u.state = 'idle'; return; }
    u.res = res; leaveBuild(u);
    if (u.carry && u.carry.type !== (res.type === 'mine' ? 'gold' : 'wood')) u.carry = null;
    if (u.carry && u.carry.amt >= CARRY) return returnCargo(u);
    goTo(u, goalFor(res), 'toRes');
  }
  function returnCargo(u) {
    if (!u.carry) { u.state = 'idle'; return; }
    const d = dropFor(u, u.carry.type);
    if (!d) { toast('ไม่มีอาคารรับของ: สร้างศาลากลางหรือโรงเลื่อย'); u.state = 'idle'; return; }
    u.drop = d; goTo(u, { x: d.x, z: d.z, half: d.size / 2 }, 'toDrop');
  }
  function exhaustMine(m) {
    m.gold = 0; scene.remove(m.mesh);
    m.mesh = model(THREE, 'neutral/building_destroyed', m.size); m.mesh.position.set(m.x, heightAt(m.x, m.z), m.z); scene.add(m.mesh);
    toast('เหมืองทองหมดแล้ว');
  }

  /* ---------- building orders ---------- */
  function leaveBuild(u) { if (u.site) { u.site.builders.delete(u); u.site = null; } }
  function build(u, b) { if (!u.def.worker || b.done) return; leaveBuild(u); u.site = b; u.res = null; goTo(u, { x: b.x, z: b.z, half: b.size / 2 }, 'toBuild'); }
  function place(kind, x, z, workers) {
    const def = BUILDINGS[kind];
    if (!canAfford(def)) return null;
    if (!grid.rectFree(x, z, def.size)) { toast('วางตรงนี้ไม่ได้'); return null; }
    pay(def);
    const b = addBuilding(kind, x, z, false);
    // the nearest selected worker goes to build
    const w = workers.filter(u => u.def.worker).sort((a, c) => Math.hypot(a.x - x, a.z - z) - Math.hypot(c.x - x, c.z - z))[0];
    if (w) build(w, b);
    return b;
  }
  function cancel(b) {
    if (b.done) { if (b.queue.length) { const q = b.queue.pop(); refund(UNITS[q.kind], 1); P.popUsed -= UNITS[q.kind].pop || 0; } return; }
    refund(b.def, .75); for (const u of b.builders) { u.state = 'idle'; u.site = null; u.tool.visible = false; }
    removeBuilding(b); toast('ยกเลิกการสร้าง คืนเงิน 75%');
  }
  function train(b, kind) {
    const def = UNITS[kind];
    if (!b.done) return;
    if (b.queue.length >= 5) { toast('คิวเต็มแล้ว (สูงสุด 5)'); return; }
    if (P.popUsed + (def.pop || 0) > P.popCap) { toast(P.popCap >= POP_MAX ? 'ประชากรเต็มเพดานแล้ว' : 'ประชากรเต็ม: สร้างบ้านเพิ่ม'); return; }
    if (!canAfford(def)) return;
    pay(def); P.popUsed += def.pop || 0;
    b.queue.push({ kind, t: 0, total: def.time });
  }
  function cancelQueue(b, i) { const q = b.queue[i]; if (!q) return; b.queue.splice(i, 1); refund(UNITS[q.kind], 1); P.popUsed -= UNITS[q.kind].pop || 0; }
  function spawnFrom(b, kind) {
    const tgt = b.rally || { x: b.x, z: b.z + b.size };
    const ang = Math.atan2(tgt.z - b.z, tgt.x - b.x), d = b.size / 2 + 2.5;
    const f = grid.nearestFree(b.x + Math.cos(ang) * d, b.z + Math.sin(ang) * d, 10) || { x: b.x, z: b.z + d };
    P.popUsed -= UNITS[kind].pop || 0;   // spawnUnit counts it again
    const u = spawnUnit(kind, f.x, f.z);
    if (b.rally) { if (b.rally.res && u.def.worker) gather(u, b.rally.res); else moveTo([u], b.rally.x, b.rally.z); }
    return u;
  }

  /* ---------- player orders ---------- */
  function moveTo(list, x, z) {
    const movers = list.filter(u => u.type === 'unit'); if (!movers.length) return;
    const cols = Math.ceil(Math.sqrt(movers.length)), sp = 3.2;
    movers.forEach((u, i) => {
      const ox = (i % cols - (cols - 1) / 2) * sp, oz = (Math.floor(i / cols) - (cols - 1) / 2) * sp;
      leaveBuild(u); u.res = null; u.tool && (u.tool.visible = false);
      goTo(u, { x: x + ox, z: z + oz, r: movers.length > 1 ? 1.6 : 1 }, 'move');
    });
  }
  function stop(list) { for (const u of list) if (u.type === 'unit') { leaveBuild(u); u.res = null; u.state = 'idle'; u.path = []; u.hidden = false; u.mesh.visible = true; u.tool && (u.tool.visible = false); } }
  /* right-click: target is a mine, tree, building, or plain ground */
  function smartOrder(list, x, z, target) {
    const us = list.filter(u => u.type === 'unit' && u.owner === 0);
    if (!us.length) {   // a building: set rally point
      for (const b of list) if (b.type === 'building' && b.def.trains) b.rally = { x, z, res: target && (target.type === 'mine' || target.type === 'tree') ? target : null };
      return list.some(b => b.type === 'building' && b.def.trains) ? 'rally' : null;
    }
    const workers = us.filter(u => u.def.worker), others = us.filter(u => !u.def.worker);
    if (target && (target.type === 'mine' || target.type === 'tree') && workers.length) {
      // spread workers over nearby trees so they don't all queue at one
      workers.forEach((u, i) => { let r = target; if (target.type === 'tree' && i > 0) r = grid.nearestTree(target.x + (i % 3 - 1) * 5, target.z + (Math.floor(i / 3) % 3 - 1) * 5, 14) || target; gather(u, r); });
      if (others.length) moveTo(others, x, z);
      return target.type === 'mine' ? 'gold' : 'wood';
    }
    if (target && target.type === 'building' && target.owner === 0 && workers.length) {
      if (!target.done) { workers.forEach(u => build(u, target)); if (others.length) moveTo(others, x, z); return 'build'; }
      if (target.def.drop) { let any = false; workers.forEach(u => { if (u.carry && target.def.drop.includes(u.carry.type)) { u.drop = target; goTo(u, { x: target.x, z: target.z, half: target.size / 2 }, 'toDrop'); any = true; } else moveTo([u], x, z); }); if (any) return 'return'; }
    }
    moveTo(us, x, z); return 'move';
  }

  /* ---------- update ---------- */
  function update(dt) {
    processPaths();
    for (const u of units) {
      u.anim += dt;
      switch (u.state) {
        case 'move': { const s = step(u, dt); if (s !== 'go') { u.state = 'idle'; } break; }
        case 'toRes': {
          const r = u.res;
          if (!r || (r.type === 'mine' && r.gold <= 0) || (r.type === 'tree' && r.wood <= 0)) { if (r && r.type === 'tree') { gather(u, r); } else { u.carry ? returnCargo(u) : (u.state = 'idle'); } break; }
          const s = step(u, dt);
          if (s === 'arrived') {
            if (r.type === 'mine') { u.state = 'inMine'; u.timer = MINE_TIME; u.hidden = true; u.mesh.visible = false; }
            else { u.state = 'chop'; u.timer = CHOP_TIME; u.tool.visible = true; u.rot = Math.atan2(r.x - u.x, r.z - u.z); }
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
          u.tool.rotation.x = -Math.abs(Math.sin(u.anim * 6)) * 1.4;
          if (t.wood <= 0) { u.tool.visible = false; if (u.carry && u.carry.amt > 0) returnCargo(u); else gather(u, t); break; }
          if (u.timer <= 0) {
            const amt = Math.min(CARRY, t.wood); t.wood -= amt; u.carry = { type: 'wood', amt }; u.tool.visible = false;
            if (t.wood <= 0) { world.fellTree(t); grid.stampTree(t, false); onTreeFell && onTreeFell(t); }
            returnCargo(u);
          }
          break;
        }
        case 'toDrop': {
          const s = step(u, dt);
          if (!u.drop || !buildings.includes(u.drop)) { returnCargo(u); break; }
          if (s === 'arrived') {
            if (u.carry) { P[u.carry.type] += u.carry.amt; onGain && onGain(u.carry.type, u.carry.amt, u.x, u.z); u.carry = null; }
            if (u.res) gather(u, u.res); else u.state = 'idle';
          } else if (s === 'stuck') u.state = 'idle';
          break;
        }
        case 'toBuild': {
          const b = u.site; if (!b || b.done || !buildings.includes(b)) { u.state = 'idle'; u.site = null; break; }
          const s = step(u, dt);
          if (s === 'arrived') { u.state = 'building'; b.builders.add(u); u.tool.visible = true; u.rot = Math.atan2(b.x - u.x, b.z - u.z); }
          else if (s === 'stuck') u.state = 'idle';
          break;
        }
        case 'building': { u.tool.rotation.x = -Math.abs(Math.sin(u.anim * 7)) * 1.2; if (!u.site || u.site.done) { u.state = 'idle'; u.tool.visible = false; } break; }
      }
      if (u.state === 'idle' && u.tool) u.tool.visible = false;
      if (u.nug) { u.nug.visible = !!u.carry && u.carry.type === 'gold' && !u.hidden; u.log.visible = !!u.carry && u.carry.type === 'wood'; }
      if (u.def.flying) { const fl = u.state === 'move' ? Math.sin(u.anim * 12) * .55 : Math.sin(u.anim * 3) * .15 + .1; u.mesh.userData.wl.rotation.z = fl; u.mesh.userData.wr.rotation.z = -fl; }
    }
    separate(dt);
    for (const u of units) placeUnit(u);

    for (const b of buildings) {
      if (!b.done) {
        const n = b.builders.size;
        if (n) { const rate = (1 + .6 * (n - 1)) / b.def.time; b.progress = Math.min(1, b.progress + rate * dt); b.hp = Math.min(b.maxHp, b.maxHp * (.1 + .9 * b.progress)); setStage(b, Math.min(3, Math.floor(b.progress * 4))); if (b.progress >= 1) finish(b); }
      } else if (b.queue.length) {
        const q = b.queue[0]; q.t += dt;
        if (q.t >= q.total) { b.queue.shift(); spawnFrom(b, q.kind); }
      }
      b.ring.visible = b.sel;
    }
  }
  /* soft push between walking units */
  function separate(dt) {
    for (let i = 0; i < units.length; i++) {
      const a = units[i]; if (a.hidden || a.def.flying) continue;
      for (let j = i + 1; j < units.length; j++) {
        const b = units[j]; if (b.hidden || b.def.flying) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = a.def.radius + b.def.radius;
        if (d >= m || d < 1e-4) continue;
        const push = (m - d) * .5 * Math.min(1, dt * 8), nx = dx / d, nz = dz / d;
        const aBusy = a.state === 'chop' || a.state === 'building', bBusy = b.state === 'chop' || b.state === 'building';
        const fa = aBusy ? 0 : bBusy ? 2 : 1, fb = bBusy ? 0 : aBusy ? 2 : 1;
        const ax = a.x - nx * push * fa, az = a.z - nz * push * fa, bx = b.x + nx * push * fb, bz = b.z + nz * push * fb;
        if (grid.isWalkable(ax, az)) { a.x = ax; a.z = az; }
        if (grid.isWalkable(bx, bz)) { b.x = bx; b.z = bz; }
      }
    }
  }

  /* ---------- queries ---------- */
  const idleWorkers = () => units.filter(u => u.owner === 0 && u.def.worker && u.state === 'idle');
  function status(u) {
    if (u.def.flying) return u.state === 'move' ? 'กำลังบิน' : 'บินรออยู่';
    return { idle: 'ว่าง', move: 'กำลังเดิน', toRes: u.res && u.res.type === 'mine' ? 'กำลังไปเหมืองทอง' : 'กำลังไปตัดไม้', inMine: 'กำลังขุดทอง', chop: 'กำลังตัดไม้', toDrop: 'กำลังแบกของกลับ', toBuild: 'กำลังไปที่จุดก่อสร้าง', building: 'กำลังก่อสร้าง' }[u.state] || '';
  }
  const visionSources = () => {
    const s = [];
    for (const u of units) if (u.owner === 0 && !u.hidden) s.push({ x: u.x, z: u.z, r: u.def.vision });
    for (const b of buildings) if (b.owner === 0) s.push({ x: b.x, z: b.z, r: b.done ? b.def.vision : 14 });
    return s;
  };

  /* ---------- start of game: town hall + 5 peasants ---------- */
  const hallPos = { x: own.x + 8, z: own.z + 10 };
  const hall = addBuilding('hall', hallPos.x, hallPos.z, true);
  const mainMine = mines.find(m => m.kind === 'main' && Math.hypot(m.x - own.x, m.z - own.z) < 100);
  for (let i = 0; i < START.peasants; i++) {
    const f = grid.nearestFree(hall.x - 17, hall.z - 6 + i * 3.4, 8);
    const u = spawnUnit('peasant', f.x, f.z); u.rot = -Math.PI / 2;
  }
  const scout = spawnUnit('scout', own.x + 34, own.z + 30);

  let onTreeFell = null, onGain = null;
  return {
    P, units, buildings, mines, hall, scout, mainMine,
    update, smartOrder, moveTo, stop, gather, returnCargo, place, cancel, train, cancelQueue, build,
    idleWorkers, status, visionSources, canAfford,
    set onTreeFell(f) { onTreeFell = f; }, set onGain(f) { onGain = f; }
  };
}
