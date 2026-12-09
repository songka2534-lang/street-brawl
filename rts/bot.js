/* Asni Wars — a human bot. Plays the same rules as you: gathers, builds, trains, attacks in waves, defends.
   difficulty: 'easy' | 'normal' | 'hard' */
import { BUILDINGS, UNITS } from './data.js?v=8';

const LEVEL = {
  easy:   { workers: 12, goldWorkers: 6, firstWave: 300, waveEvery: 170, waveSize: 5, grow: 1, barracks: 1, towers: 0, think: 2.2, armyCap: 14 },
  normal: { workers: 16, goldWorkers: 8, firstWave: 230, waveEvery: 140, waveSize: 7, grow: 2, barracks: 1, towers: 1, think: 1.4, armyCap: 24 },
  hard:   { workers: 20, goldWorkers: 10, firstWave: 190, waveEvery: 120, waveSize: 9, grow: 3, barracks: 2, towers: 2, think: .9, armyCap: 34 }
};

export function createBot(game, grid, owner, difficulty = 'normal') {
  const L = LEVEL[difficulty] || LEVEL.normal;
  const me = game.players[owner];
  let thinkT = 3, nextWave = L.firstWave, wave = 0, defendT = 0;
  const mine = () => game.units.filter(u => u.owner === owner && !u.dead);
  const blds = () => game.buildings.filter(b => b.owner === owner);
  const count = k => blds().filter(b => b.kind === k).length;
  const hall = () => blds().find(b => b.kind === 'hall');

  // defend: anything of ours hit by an enemy pulls the army there
  game.onHit((t, src) => {
    if (t.owner !== owner || !src || src.owner === owner || src.dead) return;
    if (game.time < defendT) return; defendT = game.time + 4;
    const army = mine().filter(u => !u.def.worker && !u.def.flying && u.state !== 'attack');
    const near = army.filter(u => Math.hypot(u.x - t.x, u.z - t.z) < 160);
    if (near.length) game.attackMove(near, src.x, src.z);
    if (t.type === 'building' && t.kind === 'hall' && near.length < 3 && t.hp < t.maxHp * .5) { const h = hall(); if (h && !h.militiaUsed) { h.militiaUsed = game.time; game.callToArms(h); } }
  });

  /* find a free spot for a building near the hall, keeping the hall-mine lane and edges clear */
  function spot(kind) {
    const h = hall(); if (!h) return null;
    const size = BUILDINGS[kind].size, m = me.mine;
    for (let r = 16 + size / 2; r < 70; r += 3) {
      const tries = Math.ceil(r * .5);
      for (let i = 0; i < tries; i++) {
        const a = Math.random() * Math.PI * 2;
        let x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r;
        x = Math.round((x - size / 2 + 300) / 2) * 2 - 300 + size / 2; z = Math.round((z - size / 2 + 300) / 2) * 2 - 300 + size / 2;
        if (m && segDist(x, z, h.x, h.z, m.x, m.z) < size / 2 + 9) continue;     // keep the mining lane open
        if (Math.max(Math.abs(x), Math.abs(z)) > 285) continue;
        if (grid.rectFree(x, z, size + 4)) return { x, z };
      }
    }
    return null;
  }
  function segDist(x, z, x1, z1, x2, z2) { const dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x1 - dx * t, z - z1 - dz * t); }
  function builder() {
    const ws = mine().filter(u => u.def.worker && !(u.militia > 0));
    return ws.find(u => u.state === 'idle') || ws.find(u => u.res && u.res.type === 'tree' && !u.carry) || ws.find(u => u.res && u.res.type === 'tree') || ws[0];
  }
  function tryBuild(kind) {
    if (!game.canAfford(BUILDINGS[kind], owner, false)) return false;
    const s = spot(kind), w = builder(); if (!s || !w) return false;
    return !!game.place(kind, s.x, s.z, [w], owner);
  }
  function nearestTree(x, z) { return grid.nearestTree(x, z, 90); }

  function think() {
    const h = hall(); if (!h) return;
    const units = mine(), workers = units.filter(u => u.def.worker), army = units.filter(u => !u.def.worker && !u.def.flying);
    const sites = blds().filter(b => !b.done);
    // keep construction sites staffed
    for (const b of sites) if (!b.builders.size && !units.some(u => u.site === b)) { const w = builder(); if (w) game.build(w, b); }
    // jobs: gold first, then wood
    const onGold = workers.filter(u => u.res && u.res.type === 'mine' || u.state === 'inMine').length;
    for (const w of workers) {
      if (w.state !== 'idle' || w.militia > 0) continue;
      if (onGold < L.goldWorkers && me.mine && me.mine.gold > 0) game.gather(w, me.mine);
      else { const lm = blds().find(b => b.kind === 'lumber' && b.done); const t = nearestTree(lm ? lm.x : h.x, lm ? lm.z : h.z); if (t) game.gather(w, t); }
    }
    // supply first
    const free = me.popCap - me.popUsed, building = sites.some(b => b.kind === 'house');
    if (free < 4 && me.popCap < 100 && !building) { if (tryBuild('house')) return; }
    // workers
    if (workers.length + h.queue.length < L.workers && h.queue.length < 2) game.train(h, 'peasant');
    // tech: barracks, lumber mill, towers, smith
    const nB = count('barracks');
    if (nB < 1 && workers.length >= 7) { tryBuild('barracks'); return; }
    if (count('lumber') < 1 && workers.length >= 9 && nB >= 1) { tryBuild('lumber'); return; }
    if (nB < L.barracks && workers.length >= 12) { tryBuild('barracks'); return; }
    if (count('tower') + count('guard') < L.towers && nB >= 1 && workers.length >= 10) { tryBuild('tower'); return; }
    for (const t of blds().filter(b => b.kind === 'tower' && b.done && !b.upgrading)) game.upgrade(t, 0);
    if (count('smith') < 1 && workers.length >= 13 && difficulty !== 'easy') { tryBuild('smith'); }
    // army
    if (army.length < L.armyCap) for (const b of blds().filter(b => b.kind === 'barracks' && b.done && b.queue.length < 2)) {
      const archers = army.filter(u => u.kind === 'archer').length;
      game.train(b, archers < army.length * .45 ? 'archer' : 'footman');
    }
    for (const b of blds().filter(b => b.def.trains && !b.rally)) b.rally = { x: h.x + (Math.sign(-h.x) * 30), z: h.z + Math.sign(-h.z) * 30 };
    // attack waves
    const ready = army.filter(u => u.state === 'idle' || u.state === 'move');
    if (game.time > nextWave && ready.length >= L.waveSize + wave * L.grow) {
      wave++; nextWave = game.time + L.waveEvery;
      const tgt = target(ready[0]); if (tgt) game.attackMove(ready, tgt.x, tgt.z);
    }
    // stragglers that finished an attack-move with nothing around: push on to the next enemy building
    for (const u of army) if (u.state === 'idle' && Math.hypot(u.x - h.x, u.z - h.z) > 90) { const t = target(u); if (t) game.attackMove([u], t.x, t.z); }
  }
  function target(from) {
    let best = null, bd = 1e9;
    for (const b of game.buildings) if (game.enemy(owner, b.owner)) { const d = Math.hypot(b.x - from.x, b.z - from.z) + (b.kind === 'hall' ? 0 : 20); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  return { update(dt) { if (!me.alive || game.ended) return; thinkT -= dt; if (thinkT <= 0) { thinkT = L.think; think(); } }, owner, difficulty };
}
