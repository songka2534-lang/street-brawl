/* Asni Wars — a human bot. Plays the same rules as you: gathers, builds, trains, attacks in waves, defends.
   difficulty: 'easy' | 'normal' | 'hard' */
import { BUILDINGS, UNITS, HALLS, POP_MAX } from './data.js?v=31';

const LEVEL = {
  easy:   { creepParty: 3, boss: false, workers: 12, goldWorkers: 6, firstWave: 300, waveEvery: 170, waveSize: 5, grow: 1, barracks: 1, towers: 0, think: 2.2, armyCap: 14, tier: 1 },
  normal: { creepParty: 4, boss: true, workers: 16, goldWorkers: 8, firstWave: 230, waveEvery: 140, waveSize: 7, grow: 2, barracks: 1, towers: 1, think: 1.4, armyCap: 24, tier: 2 },
  hard:   { creepParty: 6, boss: true, workers: 20, goldWorkers: 10, firstWave: 190, waveEvery: 120, waveSize: 9, grow: 3, barracks: 2, towers: 2, think: .9, armyCap: 34, tier: 3 },
  /* Dec 2026 — hell: faster, bigger, and every wave splits to hit you from two or three sides at once */
  hell:   { creepParty: 6, boss: true, workers: 22, goldWorkers: 11, firstWave: 160, waveEvery: 100, waveSize: 10, grow: 3, barracks: 3, towers: 2, think: .7, armyCap: 44, tier: 3, split: 3 }
};

export function createBot(game, grid, owner, difficulty = 'normal') {
  const L = LEVEL[difficulty] || LEVEL.normal;
  const me = game.players[owner];
  let thinkT = 3, nextWave = L.firstWave, wave = 0, defendT = 0;
  let creep = null;                                  // { camp, party[] } while the hero is out levelling on a neutral camp
  const mine = () => game.units.filter(u => u.owner === owner && !u.dead);
  const blds = () => game.buildings.filter(b => b.owner === owner);
  const count = k => blds().filter(b => b.kind === k || b.def.base === k).length;
  const K = me.kit; const HALLK = HALLS; const hall = () => blds().find(b => HALLK.includes(b.kind));

  // defend: anything of ours hit by an enemy pulls the army there
  game.onHit((t, src) => {
    if (t.owner !== owner || !src || src.owner === owner || src.dead) return;
    if (game.time < defendT) return; defendT = game.time + 4;
    if (creep && t.type === 'building') endCreep(false);     // base under attack: the creeping party comes home to fight
    const army = mine().filter(u => !u.def.worker && u.kind !== 'scout' && u.state !== 'attack' && !u.creeping);
    const near = army.filter(u => Math.hypot(u.x - t.x, u.z - t.z) < 160);
    if (near.length) game.attackMove(near, src.x, src.z);
    if (t.type === 'building' && HALLK.includes(t.kind) && near.length < 3 && t.hp < t.maxHp * .5) { const h = hall(); if (h && !h.militiaUsed) { h.militiaUsed = game.time; game.callToArms(h); } }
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
        x = Math.round((x - size / 2 + 450) / 2) * 2 - 450 + size / 2; z = Math.round((z - size / 2 + 450) / 2) * 2 - 450 + size / 2;
        if (m && segDist(x, z, h.x, h.z, m.x, m.z) < size / 2 + 9) continue;     // keep the mining lane open
        if (Math.max(Math.abs(x), Math.abs(z)) > 435) continue;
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

  /* ---------- creeping: take the hero (plus a few soldiers) to the neutral camps on our side of the map for XP and gold ---------- */
  function camps() {
    const by = new Map();
    for (const u of game.units) if (u.camp && !u.dead && u.owner === game.NEU) { let c = by.get(u.camp); if (!c) by.set(u.camp, c = { camp: u.camp, hp: 0, boss: false, n: 0 }); c.hp += u.hp; c.n++; if (u.def.boss) c.boss = true; }
    return [...by.values()];
  }
  const campAlive = camp => game.units.some(u => u.camp === camp && !u.dead);
  const halls = () => game.buildings.filter(b => HALLK.includes(b.kind));
  function endCreep(goHome) {
    if (!creep) return; const party = creep.party.filter(u => !u.dead); creep = null;
    for (const u of party) u.creeping = false;
    const h = hall(); if (goHome && h && party.length) game.moveTo(party, h.x + Math.sign(-h.x) * 26, h.z + Math.sign(-h.z) * 26);
  }
  function creepThink(heroes, army) {
    const h = hall(); if (!h) return;
    if (creep) {
      creep.party = creep.party.filter(u => !u.dead);
      const hero = creep.party.filter(u => u.def.hero).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];   // the most hurt hero decides
      // hero gone, or hurt: pull back (drink a potion first if we have one)
      if (!hero) return endCreep(true);
      if (hero.hp < hero.maxHp * .4) { const slot = hero.items.indexOf('potion'); if (slot >= 0) game.useItem(hero, slot); }
      if (hero.hp < hero.maxHp * .3) return endCreep(true);
      if (!campAlive(creep.camp)) { const next = pickCamp(creep.party); if (!next || game.time > nextWave - 15) return endCreep(true); creep.camp = next.camp; game.attackMove(creep.party, next.camp.x, next.camp.z); return; }
      // anyone standing about (creeps ran home on the leash, or the order got lost): go again
      const lazy = creep.party.filter(u => u.state === 'idle' || (u.state === 'move' && Math.hypot(u.x - creep.camp.x, u.z - creep.camp.z) < 8));
      if (lazy.length) game.attackMove(lazy, creep.camp.x, creep.camp.z);
      if (game.time - creep.t0 > 150) endCreep(true);          // took too long: give up on this camp
      return;
    }
    if (game.time > nextWave - 30) return;                     // the next attack wave is close: keep everyone for it
    const hs = heroes.filter(u => u.hp > u.maxHp * .7 && u.state !== 'attack' && Math.hypot(u.x - h.x, u.z - h.z) < 110);
    if (!hs.length) return;
    const escort = army.filter(u => !u.def.hero && !u.def.siege && !u.def.flying && u.state !== 'attack' && u.hp > u.maxHp * .6)
      .sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z)).slice(0, L.creepParty);
    const party = [...hs, ...escort], c = pickCamp(party);
    if (!c) return;
    creep = { camp: c.camp, party, t0: game.time };
    for (const u of party) u.creeping = true;
    game.attackMove(party, c.camp.x, c.camp.z);
  }
  /* the nearest camp on our half of the map that this party can beat; the boss only with a big, levelled party */
  function pickCamp(party) {
    const h = hall(); if (!h) return null;
    const power = party.reduce((s, u) => s + u.hp, 0), lvl = Math.max(...party.filter(u => u.def.hero).map(u => u.level), 0);
    const foes = halls().filter(b => game.enemy(owner, b.owner));
    let best = null, bd = 1e9;
    for (const c of camps()) {
      if (c.boss && !(L.boss && lvl >= 6 && party.length >= 8 && power > c.hp * 2.2)) continue;
      if (!c.boss && power < c.hp * (lvl >= 3 ? 1.1 : 1.5)) continue;
      const d = Math.hypot(c.camp.x - h.x, c.camp.z - h.z);
      if (!c.boss && foes.some(f => Math.hypot(c.camp.x - f.x, c.camp.z - f.z) < d - 10)) continue;    // closer to an enemy base: theirs
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }

  function think() {
    const h = hall(); if (!h) return;
    const units = mine(), workers = units.filter(u => u.def.worker), army = units.filter(u => !u.def.worker && u.kind !== 'scout');
    // creeping between waves (a bigger party for the boss once the hero is level 6+)
    const heroes = army.filter(u => u.def.hero);
    if (!creep && L.boss && heroes.some(u => u.level >= 6)) { const bossParty = army.filter(u => !u.def.siege && u.state !== 'attack' && u.hp > u.maxHp * .6); if (bossParty.length >= 8) { const c = pickCamp(bossParty); if (c && c.boss && game.time < nextWave - 40) { creep = { camp: c.camp, party: bossParty, t0: game.time }; for (const u of bossParty) u.creeping = true; game.attackMove(bossParty, c.camp.x, c.camp.z); } } }
    creepThink(heroes, army);
    const sites = blds().filter(b => !b.done);
    // keep construction sites staffed
    const onWalls = units.filter(u => u.site && u.site.def && u.site.def.wall && !u.dead).length;
    for (const b of sites) if (!b.builders.size && !units.some(u => u.site === b) && (!b.def.wall || onWalls < 3)) { const w = builder(); if (w) { game.build(w, b); if (b.def.wall) break; } }
    // jobs: gold first, then wood
    const onGold = workers.filter(u => u.res && u.res.type === 'mine' || u.state === 'inMine').length;
    for (const w of workers) {
      if (w.state !== 'idle' || w.militia > 0) continue;
      if (onGold < L.goldWorkers + (me.wood > 500 ? 4 : 0) + (me.wood > 1000 ? 4 : 0) && me.mine && me.mine.gold > 0) game.gather(w, me.mine);
      else { const lm = blds().find(b => b.kind === K.lumber && b.done); const t = nearestTree(lm ? lm.x : h.x, lm ? lm.z : h.z); if (t) game.gather(w, t); }
    }
    // supply first
    const free = me.popCap - me.popUsed, building = sites.some(b => b.kind === K.house);
    if (free < 4 && me.popCap < POP_MAX && !building) { if (tryBuild(K.house)) return; }
    // workers
    if (workers.length + h.queue.length < L.workers && h.queue.length < 2) game.train(h, K.worker);
    // tech: barracks, lumber mill, towers, smith
    const nB = count(K.barracks);
    if (nB < 1 && workers.length >= 7) { tryBuild(K.barracks); return; }
    if (count(K.lumber) < 1 && workers.length >= 9 && nB >= 1) { tryBuild(K.lumber); return; }
    if (nB < L.barracks && workers.length >= 12) { tryBuild(K.barracks); return; }
    if (count(K.tower) + count('guard') + count('cannon') + count('arcane') < L.towers && nB >= 1 && workers.length >= 10) { tryBuild(K.tower); return; }
    for (const t of blds().filter(b => b.kind === K.tower && b.done && !b.upgrading)) game.upgrade(t, 0);
    if (count(K.smith) < 1 && workers.length >= 13 && difficulty !== 'easy') { tryBuild(K.smith); }
    // heroes: altar after the first barracks, one hero per tier, revive the fallen
    if (count(K.altar) < 1 && nB >= 1 && workers.length >= 10) { tryBuild(K.altar); return; }
    const alt = blds().find(b => b.kind === K.altar && b.done);
    if (alt && !alt.queue.length) {
      if (me.fallen.length) game.revive(alt, me.fallen[0]);
      else if (game.heroCount(owner) < Math.max(1, game.tier(owner))) { const pick = K.heroes.find(k => !game.hasHero(owner, k)); if (pick) game.train(alt, pick); }
    }
    // tech up: keep -> church/workshop -> castle -> aviary, plus smith research
    const T = game.tier(owner), busyHall = h.upgrading || h.queue.length > 1;
    const upNext = T < L.tier && count(K.smith) && game.time > 300 && h.def.upgrades && h.def.upgrades[0];
    const altB = blds().find(b => b.kind === K.altar && b.done), heroSave = altB && !altB.queue.length && (me.fallen.length || game.heroCount(owner) < Math.max(1, T)) && me.gold < 480;
    const saving = heroSave || (upNext && !h.upgrading && me.gold < upNext.gold + 60);
    if (T < L.tier && !busyHall && workers.length >= L.workers - 2 && count(K.smith) && game.time > 300 && (T < 2 || count(K.caster))) { const up = h.def.upgrades && h.def.upgrades[0]; if (up && game.canAfford(up, owner, false)) game.upgrade(h, 0); }
    if (T >= 2) {
      if (count(K.caster) < 1) tryBuild(K.caster);
      else if (difficulty === 'hard' && count(K.siege) < 1) tryBuild(K.siege);
      for (const t of blds().filter(b => b.kind === K.tower && b.done && !b.upgrading)) game.upgrade(t, 1);
    }
    if (T >= 3 && count(K.air) < 1) tryBuild(K.air);
    // building upgrades: bigger houses (saves building more), a faster barracks, fortify research at the lumber mill
    if (T >= 2 && !saving && army.length >= 6) {
      const spare = me.gold > (difficulty === 'hard' ? 280 : 450) && me.wood > 150;
      const brk = blds().find(b => b.kind === K.barracks && b.done && !b.queue.length && !b.upgrading);
      if (brk && spare && difficulty !== 'easy') game.upgrade(brk, 0);
      const hs = blds().find(b => b.kind === K.house && b.done && !b.upgrading);
      if (hs && spare && me.popCap < POP_MAX && !blds().some(b => b.upgrading && b.def.pop)) game.upgrade(hs, 0);
      const lm = blds().find(b => b.kind === K.lumber && b.done && !b.researching);
      const fi = lm ? lm.def.research.findIndex(r => r.id === 'fort') : -1;
      if (lm && fi >= 0 && spare && difficulty !== 'easy' && (me.tech.fort || 0) < T) game.research(lm, fi);
      // walls (Dec 2026): a ring round the base once the army is up, gates facing the map centre and the lumber mill, then wall research
      const c = me.base;
      if (difficulty !== 'easy' && !me.wallPts && army.length >= 8) { me.wallPts = []; for (let a = 0; a <= 360; a += 5) me.wallPts.push([c.x + Math.cos(a * Math.PI / 180) * 60, c.z + Math.sin(a * Math.PI / 180) * 60]); }
      if (me.wallPts && !me.wallDone && me.gold > 220 && me.wood > 320 && blds().filter(o => o.def.wall && !o.done).length < 4) {
        const ws = mine().filter(u => u.def.worker && !(u.militia > 0) && (u.state === 'idle' || (u.res && u.res.type === 'tree'))).slice(0, 2);
        if (ws.length) { const got = game.placeWall(ws, me.wallPts, owner, 8); if (!got.length) me.wallDone = true; }
      }
      const wl = blds().filter(o => o.def.wall && o.done);
      if (wl.length > 10 && wl.filter(o => o.def.gate).length < 2) {
        const want = [{ x: 0, z: 0 }, lm || h].slice(0, 2);
        for (const t of want) { if (wl.some(o => o.def.gate && Math.hypot(o.x - t.x, o.z - t.z) < Math.hypot(c.x - t.x, c.z - t.z) - 30)) continue; const g = wl.filter(o => !o.def.gate).sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z))[0]; if (g && game.canAfford({ gold: 15, wood: 10 }, owner, false)) { game.setGate(g); break; } }
      }
      const wi = lm ? lm.def.research.findIndex(r => r.id === 'wall') : -1;
      if (lm && !lm.researching && wi >= 0 && wl.length > 10 && spare && (me.tech.wall || 0) < T - 1) game.research(lm, wi);
    }
    const sm = blds().find(b => b.kind === K.smith && b.done && !b.researching);
    if (sm && army.length >= 6 && !saving) game.research(sm, (me.tech.weapon <= me.tech.armor) ? 0 : 1);
    // army (hold back while saving for the next tier)
    if (army.length < L.armyCap + 6) for (const b of blds().filter(b => [K.caster, K.siege, K.air].includes(b.kind) && b.done && !b.queue.length)) {
      const k = b.kind === K.caster ? (army.filter(u => u.kind === K.healer).length <= army.filter(u => u.kind === K.support).length ? K.healer : K.support) : b.kind === K.siege ? K.siegeU : K.airU;
      const cnt = army.filter(u => u.kind === k).length;
      if (cnt < (k === K.siegeU ? 3 : k === K.airU ? 6 : 4)) game.train(b, k);
    }
    if (army.length < L.armyCap && !saving) for (const b of blds().filter(b => (b.kind === K.barracks || b.kind === K.barracks2) && b.done && b.queue.length < 2)) {
      const archers = army.filter(u => u.kind === K.ranged).length;
      game.train(b, game.tier(owner) >= 3 && game.hasDone(owner, K.smith) && Math.random() < .4 ? K.heavy : archers < army.length * .45 ? K.ranged : K.melee);
    }

    for (const b of blds().filter(b => b.def.trains && !b.rally)) b.rally = { x: h.x + (Math.sign(-h.x) * 30), z: h.z + Math.sign(-h.z) * 30 };
    // attack waves
    const ready = army.filter(u => !u.creeping && (u.state === 'idle' || u.state === 'move'));
    if (game.time > nextWave && ready.length >= L.waveSize + wave * L.grow) {
      wave++; nextWave = game.time + L.waveEvery;
      const tgt = target(ready[0]);
      if (tgt && L.split && ready.length >= 6) {   /* pincer: the wave splits and swings round to come at the base from different sides */
        const n = Math.min(L.split, Math.floor(ready.length / 3)), dx = tgt.x - h.x, dz = tgt.z - h.z, dl = Math.hypot(dx, dz) || 1, px = -dz / dl, pz = dx / dl;
        ready.sort((a, b) => (a.x - h.x) * px + (a.z - h.z) * pz - ((b.x - h.x) * px + (b.z - h.z) * pz));
        for (let g = 0; g < n; g++) { const grp = ready.slice(Math.floor(g * ready.length / n), Math.floor((g + 1) * ready.length / n)), side = n === 1 ? 0 : (g / (n - 1)) * 2 - 1;
          const wx = tgt.x - dx / dl * 45 + px * side * 75, wz = tgt.z - dz / dl * 45 + pz * side * 75;
          if (side === 0) game.attackMove(grp, tgt.x, tgt.z); else game.attackMove(grp, wx, wz); }
      } else if (tgt) game.attackMove(ready, tgt.x, tgt.z);
    }
    // stragglers that finished an attack-move with nothing around: push on to the next enemy building
    for (const u of army) if (!u.creeping && u.state === 'idle' && Math.hypot(u.x - h.x, u.z - h.z) > 90) { const t = target(u); if (t) game.attackMove([u], t.x, t.z); }
  }
  function target(from) {
    let best = null, bd = 1e9;
    for (const b of game.buildings) if (game.enemy(owner, b.owner)) { const d = Math.hypot(b.x - from.x, b.z - from.z) + (b.def.drop && b.def.trains ? 0 : 20); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  return { update(dt) { if (!me.alive || game.ended) return; thinkT -= dt; if (thinkT <= 0) { thinkT = L.think; think(); } }, owner, difficulty };
}
