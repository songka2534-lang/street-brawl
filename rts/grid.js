/* Walkability grid (2-unit cells over the 900 x 900 map) and A* pathfinding.
   Blocked: trees, buildings, gold mines, the deep middle of the river (bridges stay open), the rim. */

import { HALF } from './layout.js?v=26';
export const CELL = 2, N = 450;
export const FREE = 0, TREE = 1, BUILDING = 2, WATER = 3, ROCK = 4, WALL = 5, GATE = 6;

export function createGrid({ waterMask, bridges, trees, mines }) {
  const block = new Uint8Array(N * N), gateTeam = new Uint8Array(N * N);   // gates: only their own team walks through
  const ci = x => Math.floor((x + 450) / CELL), cx = i => -450 + (i + .5) * CELL;
  const inside = (i, j) => i >= 0 && j >= 0 && i < N && j < N;
  const idx = (i, j) => j * N + i;

  // river + rim
  const onBridge = (x, z) => bridges.some(b => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot), s = Math.sin(b.rot); const u = dx * c - dz * s, v = dx * s + dz * c; return Math.abs(u) < b.len / 2 + 2 && Math.abs(v) < b.w / 2 - .5; });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = cx(i), z = cx(j);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 6) { block[idx(i, j)] = ROCK; continue; }
    if (waterMask(x, z) > .5 && !onBridge(x, z)) block[idx(i, j)] = WATER;
  }
  // trees: spatial hash for fast lookups, cells within 2.4 units of a trunk are blocked
  const TH = 8, TN = 113, tHash = Array.from({ length: TN * TN }, () => []);
  const th = (x, z) => Math.min(TN - 1, Math.max(0, Math.floor((x + 450) / TH))) + Math.min(TN - 1, Math.max(0, Math.floor((z + 450) / TH))) * TN;
  const TR = 2.4;
  function stampTree(t, on) {
    const i0 = ci(t.x - TR), i1 = ci(t.x + TR), j0 = ci(t.z - TR), j1 = ci(t.z + TR);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!inside(i, j)) continue; const k = idx(i, j);
      if (Math.hypot(cx(i) - t.x, cx(j) - t.z) > TR) continue;
      if (on) { if (block[k] === FREE) block[k] = TREE; }
      else if (block[k] === TREE && !treesNear(cx(i), cx(j), TR)) block[k] = FREE;
    }
  }
  function treesNear(x, z, r) {
    const a = Math.floor((x + 450) / TH), b = Math.floor((z + 450) / TH);
    for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) {
      if (p < 0 || q < 0 || p >= TN || q >= TN) continue;
      for (const t of tHash[q * TN + p]) if (t.wood > 0 && Math.hypot(t.x - x, t.z - z) <= r) return t;
    }
    return null;
  }
  for (const t of trees) { tHash[th(t.x, t.z)].push(t); stampTree(t, true); }
  function nearestTree(x, z, maxR = 40, skip) {
    let best = null, bd = 1e9; const R = Math.ceil(maxR / TH), a = Math.floor((x + 450) / TH), b = Math.floor((z + 450) / TH);
    for (let q = b - R; q <= b + R; q++) for (let p = a - R; p <= a + R; p++) {
      if (p < 0 || q < 0 || p >= TN || q >= TN) continue;
      for (const t of tHash[q * TN + p]) { if (t.wood <= 0 || t === skip) continue; const d = Math.hypot(t.x - x, t.z - z); if (d < bd && d <= maxR) { bd = d; best = t; } }
    }
    return best;
  }
  function treeAt(x, z, r = 3.2) { return treesNear(x, z, r); }

  // rectangles (buildings, mines)
  function stampRect(x, z, size, val) {
    const h = size / 2, i0 = ci(x - h + .01), i1 = ci(x + h - .01), j0 = ci(z - h + .01), j1 = ci(z + h - .01);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (inside(i, j)) {
      const k = idx(i, j);
      if (val === FREE) { if (block[k] === BUILDING) block[k] = FREE; } else block[k] = val;
    }
  }
  function rectFree(x, z, size) {
    const h = size / 2, i0 = ci(x - h + .01), i1 = ci(x + h - .01), j0 = ci(z - h + .01), j1 = ci(z + h - .01);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!inside(i, j) || block[idx(i, j)] !== FREE) return false; }
    return true;
  }
  for (const m of mines) stampRect(m.x, m.z, 14, BUILDING);
  /* wall segments: every cell whose centre lies within r of the segment (r = 1.45 keeps a diagonal line sealed) */
  function segCells(x1, z1, x2, z2, r, fn) {
    const i0 = ci(Math.min(x1, x2) - r), i1 = ci(Math.max(x1, x2) + r), j0 = ci(Math.min(z1, z2) - r), j1 = ci(Math.max(z1, z2) + r);
    const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz || 1e-6;
    const cap = .7 / Math.sqrt(L2);   // short end caps: a broken segment leaves a real gap, joints still seal
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!inside(i, j)) continue; const x = cx(i), z = cx(j), tr = ((x - x1) * dx + (z - z1) * dz) / L2; if (tr < -cap || tr > 1 + cap) continue; const t = Math.max(0, Math.min(1, tr)); if (Math.hypot(x - x1 - dx * t, z - z1 - dz * t) <= r) fn(idx(i, j)); }
  }
  function stampSeg(x1, z1, x2, z2, val, team = 0, r = 1.45) { segCells(x1, z1, x2, z2, r, k => { if (val === FREE) { if (block[k] === WALL || block[k] === GATE) { block[k] = FREE; gateTeam[k] = 0; } } else if (block[k] === FREE || block[k] === WALL || block[k] === GATE) { block[k] = val; gateTeam[k] = val === GATE ? team : 0; } }); }
  function wallAt(x, z, team) { const i = ci(x), j = ci(z); if (!inside(i, j)) return false; const k = idx(i, j), v = block[k]; return v === WALL || (v === GATE && gateTeam[k] !== team); }
  function segFree(x1, z1, x2, z2, r = 1.45) { let ok = true; segCells(x1, z1, x2, z2, r, k => { if (block[k] !== FREE) ok = false; }); return ok; }


  const walk = (i, j) => inside(i, j) && block[idx(i, j)] === FREE;
  function nearestFree(x, z, maxR = 12) {
    const i0 = ci(x), j0 = ci(z); if (walk(i0, j0)) return { x, z };
    for (let r = 1; r <= maxR; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
      if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue;
      if (walk(i, j)) return { x: cx(i), z: cx(j) };
    }
    return null;
  }

  /* line of sight across free cells */
  function los(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / (CELL * .5));
    for (let s = 1; s < n; s++) { const t = s / n; if (!walk(ci(x0 + (x1 - x0) * t), ci(z0 + (z1 - z0) * t))) return false; }
    return true;
  }

  /* A*: goal = { x, z, r } (reach within r) or { x, z, half } (touch a square of half-size `half`) */
  const g = new Float32Array(N * N), came = new Int32Array(N * N), stamp = new Uint32Array(N * N), closed = new Uint32Array(N * N);
  let gen = 1;
  const heap = new Int32Array(N * N), hf = new Float32Array(N * N); let hn = 0;
  function push(k, f) { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; heap[i] = heap[p]; hf[i] = hf[p]; i = p; } heap[i] = k; hf[i] = f; }
  function pop() { const top = heap[0]; hn--; if (hn > 0) { const k = heap[hn], f = hf[hn]; let i = 0; for (;;) { const l = 2 * i + 1; if (l >= hn) break; const r = l + 1, m = r < hn && hf[r] < hf[l] ? r : l; if (hf[m] >= f) break; heap[i] = heap[m]; hf[i] = hf[m]; i = m; } heap[i] = k; hf[i] = f; } return top; }
  const DI = [1, -1, 0, 0, 1, -1, 1, -1], DJ = [0, 0, 1, -1, 1, 1, -1, -1], OFF = DI.map((d, i) => d + DJ[i] * N), COST = DI.map((d, i) => (d && DJ[i] ? Math.SQRT2 : 1) * CELL);
  const HW = 1.18;   // a little greedier than exact A*: far fewer cells searched, paths stay natural after smoothing

  function findPath(sx, sz, goal, maxNodes = 40000, team = 0) {
    const open = k => block[k] === 0 || (block[k] === GATE && gateTeam[k] === team && team !== 0);
    const gx0 = goal.x, gz0 = goal.z, gh = goal.half != null ? goal.half + 1.6 : -1, gr2 = (goal.r || 1.2) ** 2;
    // aim the search at the nearest open cell when the goal itself is blocked (a tree, a wall of forest): no flood-filling the map looking for it
    let gx = gx0, gz = gz0, alt = -1;
    if (gh < 0 && block[idx(ci(gx0), ci(gz0))] !== 0) { const f = nearestFree(gx0, gz0, 14); if (f) { gx = f.x; gz = f.z; alt = idx(ci(f.x), ci(f.z)); } }
    const reached = (x, z) => gh >= 0 ? (Math.abs(x - gx0) <= gh && Math.abs(z - gz0) <= gh) : (x - gx0) * (x - gx0) + (z - gz0) * (z - gz0) <= gr2;
    if (reached(sx, sz)) return [];
    const st = nearestFree(sx, sz, 6); if (!st) return null;
    gen++; hn = 0;
    const s = idx(ci(st.x), ci(st.z)); g[s] = 0; stamp[s] = gen; came[s] = -1; push(s, 0);
    let best = s, bestH = 1e18, nodes = 0;
    while (hn > 0 && nodes++ < maxNodes) {
      const k = pop(); if (closed[k] === gen) continue; closed[k] = gen;
      const i = k % N, j = (k - i) / N, x = -450 + (i + .5) * CELL, z = -450 + (j + .5) * CELL;
      if (k === alt || reached(x, z)) { best = k; bestH = 0; break; }
      const ddx = x - gx, ddz = z - gz, hcur = ddx * ddx + ddz * ddz; if (hcur < bestH) { bestH = hcur; best = k; }
      const gk = g[k];
      for (let d = 0; d < 8; d++) {
        const nk = k + OFF[d]; if (!open(nk)) continue;
        if (d >= 4 && (!open(k + DI[d]) || !open(k + DJ[d] * N))) continue;
        const ng = gk + COST[d];
        if (stamp[nk] === gen && ng >= g[nk]) continue;
        stamp[nk] = gen; g[nk] = ng; came[nk] = k;
        const ax = Math.abs(x + DI[d] * CELL - gx), az = Math.abs(z + DJ[d] * CELL - gz);
        push(nk, ng + (ax > az ? ax + .4142 * az : az + .4142 * ax) * HW);
      }
    }
    // rebuild + smooth
    const pts = []; for (let k = best; k !== -1; k = came[k]) pts.push({ x: cx(k % N), z: cx((k / N) | 0) });
    pts.reverse();
    const out = []; let cur = { x: sx, z: sz }, a = 0;
    while (a < pts.length) { let b = pts.length - 1; while (b > a && !los(cur.x, cur.z, pts[b].x, pts[b].z)) b--; out.push(pts[b]); cur = pts[b]; a = b + 1; }
    return out;
  }

  return { block, ci, cx, idx, walk, findPath, nearestFree, stampRect, rectFree, stampSeg, segFree, segCells, wallAt, stampTree, nearestTree, treeAt, los, inside,
    isWalkable: (x, z) => walk(ci(x), ci(z)) };
}
