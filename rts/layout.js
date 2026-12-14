/* Asni Wars — map layout (world units). x = east, z = south. Map is 900 x 900 (Dec 2026: 1.5x the first 600 map), centre (0,0).
   Built from the approved 4-corner plan: cross-shaped river, ring road + diagonal roads,
   a base in each corner, 8 expansion mines, 8 creep camps, 4 bridges with watchtowers, boss island. */

/* map size is chosen on the start menu (small / medium / large) and kept in localStorage; changing it reloads the page.
   Every layout point scales with the map; radii (bases, clearings, island, bridges) stay the same size. */
export const MAP_SIZES = { s: 600, m: 740, l: 900 };   // half-sizes stay even so building snapping matches the 2-unit grid
let mapKey = 'l';
try { mapKey = new URLSearchParams(location.search).get('map') || localStorage.getItem('asniwars-map') || 'l'; } catch (e) { }
if (!MAP_SIZES[mapKey]) mapKey = 'l';
export const MAP_KEY = mapKey;
/* Dec 2026: map type — the same 4-corner plan dressed five ways.
   classic = forest + cross river; islands = each base on its own island, long bridges across wide straits;
   canyon = a mountain ridge splits the map between the two teams, crossed only at three passes;
   volcano = desert and ash, the rivers run with lava, a volcano on the boss island; snow = always winter, a frozen land. */
export const MAP_TYPES = ['classic', 'islands', 'canyon', 'volcano', 'snow', 'demon'];
let mapType = 'classic';
try { mapType = new URLSearchParams(location.search).get('mapt') || localStorage.getItem('asniwars-mapt') || 'classic'; } catch (e) { }
if (!MAP_TYPES.includes(mapType)) mapType = 'classic';
export const MAP_TYPE = mapType;
const ISL = mapType === 'islands', CAN = mapType === 'canyon', DEM = mapType === 'demon';
export const SIZE = MAP_SIZES[mapKey], HALF = SIZE / 2;   // playable area
export const WORLD = SIZE + 120, WHALF = WORLD / 2;      // terrain incl. mountain rim
const F = SIZE / 900;                                     // scale over the 900 map
const K = 1.5 * F;                                        // scale over the original 600 plan
const S = v => Math.round(v * F);
/* Dec 2026 — demon forest (ป่าปีศาจ), the 2-lane map like Asni Valley's: one long leaf-shaped island floating over the abyss,
   your team at the left tip, the enemy at the right tip, a lane along each long edge, a dark forest full of giant rocks between them
   and one boss in the middle. Outside the leaf is the void. */
/* the leaf lies on a slant like the sketch: u runs tip to tip, v across it; world = rotate(u, v + spine bend) */
const LEAF_L = S(478), LEAF_W = S(250), LA = -.46, LC = Math.cos(LA), LS = Math.sin(LA);
export const leafMid = u => S(34) * Math.sin(Math.PI * u / LEAF_L);
export const leafHalf = u => { const t = 1 - (u / LEAF_L) ** 2; return t <= 0 ? 0 : LEAF_W * Math.pow(t, .8); };
const toW = (u, v) => ({ x: u * LC - v * LS, z: u * LS + v * LC }), toL = (x, z) => ({ u: x * LC + z * LS, v: -x * LS + z * LC });
const DP = (u, v) => toW(S(u), S(v) + leafMid(S(u)));

export const RACES = {
  human: { name: 'มนุษย์', color: '#4f8fe6', plaza: [141, 138, 128], tint: [94, 143, 62], team: 1 },
  demon: { name: 'ปีศาจ', color: '#e0533f', plaza: [70, 48, 46], tint: [112, 78, 58], team: 2 },
  elf: { name: 'เอลฟ์', color: '#b08cf0', plaza: [96, 128, 108], tint: [62, 138, 98], team: 1 },
  orc: { name: 'ออร์ค', color: '#8bc34a', plaza: [140, 92, 62], tint: [150, 140, 76], team: 2 }
};

/* mirror a top-left point into the 4 quadrants: TL (human), TR (demon), BL (elf), BR (orc) */
const Q = [['human', 1, 1], ['demon', -1, 1], ['elf', 1, -1], ['orc', -1, -1]];
const quad = (x, z) => Q.map(([race, sx, sz]) => ({ race, x: x * sx, z: z * sz }));

export const BASE_R = 52;
export const BASES = DEM ? [['human', -325, -88], ['demon', 325, -88], ['elf', -325, 88], ['orc', 325, 88]].map(([race, x, z]) => ({ race, ...DP(x, z) })) : quad(S(-333), S(-333));
/* a point given for the top-left quarter, mirrored into all four (demon map: x/z mirrored about the leaf's spine) */
const dquad = (x, z) => Q.map(([race, sx, sz]) => ({ race, ...DP(x * sx, z * sz) }));
export const PLAYER_RACE = 'human';

export const MINES = DEM ? [
  ...dquad(-372, -70).map(p => ({ ...p, kind: 'main', gold: 15000 })),
  ...dquad(-200, -178).map(p => ({ ...p, kind: 'near', gold: 12500 })),
  ...dquad(-112, -58).map(p => ({ ...p, kind: 'mid', gold: 20000 }))
] : [
  ...quad(S(-333) - 40, S(-333) + 10).map(p => ({ ...p, kind: 'main', gold: 15000 })),
  ...quad(S(-188), S(-387)).map(p => ({ ...p, kind: 'near', gold: 12500 })),
  ...quad(S(-387), S(-188)).map(p => ({ ...p, kind: 'near', gold: 12500 })),
  ...quad(S(-165), S(-165)).map(p => ({ ...p, kind: 'mid', gold: 20000 }))
];

export const CAMPS = DEM ? [
  ...dquad(-215, -40).map(p => ({ ...p, level: 2 })),
  ...dquad(-62, -142).map(p => ({ ...p, level: 3 }))
] : [
  ...quad(S(-246), S(-105)).map(p => ({ ...p, level: 2 })),
  ...quad(S(-105), S(-246)).map(p => ({ ...p, level: 2 })),
  ...quad(S(-63), S(-280)).map(p => ({ ...p, level: 3 })),
  ...quad(S(-280), S(-63)).map(p => ({ ...p, level: 3 }))
];

/* bridges where the ring road crosses the river, and 4 short bridges onto the boss island */
const BL = ISL ? 96 : 40;   /* islands: the straits are wide, so the bridges are long */
export const BRIDGES = DEM ? [] : [
  ...(CAN ? [] : [{ x: 0, z: S(-342), rot: 0, len: BL }, { x: 0, z: S(342), rot: 0, len: BL }]),
  { x: S(-342), z: 0, rot: Math.PI / 2, len: BL }, { x: S(342), z: 0, rot: Math.PI / 2, len: BL },
  ...(CAN || ISL ? [] : [{ x: 0, z: S(-165), rot: 0, len: 40 }, { x: 0, z: S(165), rot: 0, len: 40 }]),               // mid-river crossings
  ...(ISL ? [] : [{ x: S(-165), z: 0, rot: Math.PI / 2, len: 40 }, { x: S(165), z: 0, rot: Math.PI / 2, len: 40 }]),
  ...(CAN ? [] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]).map(([sx, sz]) => ({ x: sx * 50 * (ISL ? 1.25 : 1), z: sz * 50 * (ISL ? 1.25 : 1), rot: Math.atan2(sz, sx) * -1 + 0, len: ISL ? 44 : 24, diag: true }))
];
/* canyon: the three passes through the ridge (z positions), the middle one runs over the boss plateau */
export const PASSES = CAN ? [S(-330), 0, S(330)] : [];

export const TOWERS = DEM ? [[-110, -212], [110, -212], [-110, 212], [110, 212], [0, -128], [0, 128], [-165, 0], [165, 0]].map(([x, z]) => DP(x, z)) : (CAN ? [{ x: -60, z: -330 }, { x: 60, z: 330 }, { x: -279, z: 0 }, { x: 279, z: 0 }, { x: 60, z: -330 }, { x: -60, z: 330 }, { x: -210, z: 48 }, { x: 210, z: -48 }]
  : [{ x: 0, z: -279 }, { x: 0, z: 279 }, { x: -279, z: 0 }, { x: 279, z: 0 }, { x: -48, z: -210 }, { x: 48, z: 210 }, { x: -210, z: 48 }, { x: 210, z: -48 }]).map(t => ({ x: S(t.x), z: S(t.z) }));
export const ISLAND_R = 60;
export const BOSS = { x: 0, z: 0, name: { classic: 'มังกรอัสนี', islands: 'ราชันทะเลลึก', canyon: 'ไททันศิลา', volcano: 'มังกรเพลิงลาวา', snow: 'มังกรน้ำแข็งนิรันดร์', demon: 'โกเลมปีศาจ' }[mapType] || 'มังกรอัสนี' };

/* no roads: the map is dense forest. Armies move along open grass corridors (polylines, world units),
   drawn for the top-left quadrant and mirrored to the other three. */
const PX = v => (v - 540) * 600 * K / 1080;
const PATHS_TL = [
  [[140, 140], [315, 112], [470, 128], [540, 130]],   // base -> along the top -> river bridge
  [[140, 140], [112, 315], [128, 470], [130, 540]],   // base -> along the side -> river bridge
  [[140, 140], [290, 250], [415, 290], [470, 470]],   // base -> mid mine -> boss island bridge
  [[112, 330], [244, 414], [330, 380]],               // side branch through camp A
  [[315, 112], [464, 204], [415, 290]],               // side branch through camp B
  [[290, 250], [342, 342], [250, 290]],               // through the mid mine on the diagonal (900 map)
  [[342, 342], [540, 342]], [[342, 342], [342, 540]]  // mid mine -> the mid-river bridges
];
for (const p of PATHS_TL.slice(0, 5)) PATHS_TL.push(p.map(([a, b]) => [b, a]));   // mirror across the diagonal: both sides of each base match
export const PATHS = [];
if (DEM) {   /* the two lanes, the links between team-mates, and jungle trails in to the boss */
  const DQ = [[[-325, -88], [-262, -150], [-130, -205], [0, -214]],            // top lane, left half
    [[-325, -88], [-325, 88]],                                                 // between the two bases of a team (drawn once per side)
    [[-262, -150], [-215, -40], [-112, -58], [-38, -22]],                      // jungle: lane -> camp -> mid mine -> boss
    [[-112, -58], [-62, -142]],                                                 // mid mine -> camp 3
    [[-325, -88], [-215, -40]]];
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const p of DQ) PATHS.push(p.map(([a, b]) => { const q = DP(a * sx, b * sz); return [q.x, q.z]; }));
} else for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const p of PATHS_TL) PATHS.push(p.map(([a, b]) => [PX(a) * sx, PX(b) * sz]));
const SEGS = []; for (const p of PATHS) for (let i = 1; i < p.length; i++) SEGS.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]]);
/* every mine, camp and tower gets a spur to the nearest corridor, so nothing sits sealed in the forest */
{
  const near = (x, z) => { let best = null, bd = 1e9; for (const [x1, z1, x2, z2] of SEGS) { const dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz))); const px = x1 + dx * t, pz = z1 + dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; best = [px, pz]; } } return [best, bd]; };
  const spots = [...MINES.filter(m => m.kind !== 'main'), ...CAMPS, ...TOWERS];
  const add = [];
  for (const o of spots) { const [p, d] = near(o.x, o.z); if (d > 10) add.push([o.x, o.z, p[0], p[1]]); }
  SEGS.push(...add);
}

/* open clearings in the forest */
export const CLEARINGS = [
  ...BASES.map(b => ({ x: b.x, z: b.z, r: 64 })),
  ...MINES.filter(m => m.kind !== 'main').map(m => ({ x: m.x, z: m.z, r: 20 })),
  ...CAMPS.map(c => ({ x: c.x, z: c.z, r: 18 }))
];

/* ---------- shared maths ---------- */
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

function hash(i, j) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, o = 4) { let s = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); n += a; a *= .5; f *= 2.03; } return s / n; }
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* river centre-lines wiggle a little so it looks natural */
export const riverX = z => -2.5 * Math.sin(z * .024) - 1.2 * Math.sin(z * .061 + 2);
export const riverZ = x => -2.5 * Math.sin(x * .026 + 1) - 1.2 * Math.sin(x * .057);

/* 0 = dry land, 1 = river channel */
/* demon map: how far outside the leaf a point is (negative inside), with a ragged coast */
export function leafOut(x, z) { const { u, v } = toL(x, z), h = leafHalf(u), wob = 14 * (fbm(x * .02 + 5, z * .02 - 3, 3) - .5); return (h <= 0 ? 60 + Math.abs(u) - LEAF_L : Math.abs(v - leafMid(u)) - h) + wob; }
export function waterMask(x, z) {
  if (DEM) return smooth(-8, 6, leafOut(x, z));   /* the abyss round the floating island */
  const r = Math.hypot(x, z);
  if (ISL) {   /* wide straits on the cross, a moat round the boss island and open sea beyond the coast */
    const keep = smooth(ISLAND_R + 2, ISLAND_R + 8, r), wob = 8 * (fbm(x * .02 + 3, z * .02 - 7, 3) - .5);
    const a = smooth(46, 36, Math.abs(x - riverX(z) * 3) + wob), b = smooth(46, 36, Math.abs(z - riverZ(x) * 3) + wob);
    const c = smooth(22, 12, Math.abs(r - (ISLAND_R + 24)) + wob * .5);
    const sea = smooth(HALF - 46, HALF - 22, Math.max(Math.abs(x), Math.abs(z)) + wob * 2);
    let w = Math.max(Math.max(a, b) * keep, c, sea);
    for (const t of TOWERS) { const d = Math.hypot(x - t.x, z - t.z); if (d < 12) w *= smooth(6, 10, d); }
    return w;
  }
  const keep = smooth(ISLAND_R - 2, ISLAND_R + 6, r);
  const a = CAN ? 0 : smooth(15, 9, Math.abs(x - riverX(z)));
  const b = smooth(15, 9, Math.abs(z - riverZ(x)));
  const c = CAN ? 0 : smooth(9, 4, Math.abs(r - (ISLAND_R + 10)));
  let w = Math.max(Math.max(a, b) * keep, c);
  for (const t of TOWERS) { const d = Math.hypot(x - t.x, z - t.z); if (d < 12) w *= smooth(6, 10, d); }
  return w;
}

export function segDist(x, z, s) {
  const [x1, z1, x2, z2] = s, dx = x2 - x1, dz = z2 - z1;
  const t = clamp(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(x - x1 - dx * t, z - z1 - dz * t);
}
/* distance to the nearest corridor centre-line, from a precomputed 2-unit grid (fast enough for per-pixel use) */
const FG = 341, FS = WORLD / (FG - 1); let PD = null;
function buildPD() { PD = new Float32Array(FG * FG); for (let j = 0; j < FG; j++) for (let i = 0; i < FG; i++) { const x = -WHALF + i * FS, z = -WHALF + j * FS; let m = 1e9; for (const s of SEGS) { const d = segDist(x, z, s); if (d < m) m = d; } PD[j * FG + i] = m; } }
export function pathDist(x, z) {
  if (!PD) buildPD();
  const fx = clamp((x + WHALF) / FS, 0, FG - 1.001), fz = clamp((z + WHALF) / FS, 0, FG - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * FG + i;
  return (PD[k] * (1 - u) + PD[k + 1] * u) * (1 - v) + (PD[k + FG] * (1 - u) + PD[k + FG + 1] * u) * v;
}
/* corridors wander: sample the path field through a noise warp, held still near bridges so paths still meet them */
const BRIDGE_PTS = BRIDGES.map(b => [b.x, b.z]);
export const pathHalf = (x, z) => 6.5 + 8 * noise(x * .022 + 17, z * .022 - 4);
export function pathOpen(x, z) {
  let bd = 1e9; for (const [bx, bz] of BRIDGE_PTS) { const d = Math.hypot(x - bx, z - bz); if (d < bd) bd = d; }
  const A = 30 * smooth(18, 60, bd);
  const wx = x + A * (fbm(x * .011 + 3, z * .011 + 8, 2) - .5), wz = z + A * (fbm(x * .011 - 6, z * .011 + 1, 2) - .5);
  return pathDist(wx, wz) - pathHalf(x, z);
}
/* clearing edge is a wobbly blob, not a circle */
function blob(c, x, z) {
  const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || 1e-6, ca = dx / d, sa = dz / d;
  const k = .72 + .62 * fbm(ca * 1.6 + c.x * .37, sa * 1.6 + c.z * .37, 3);
  return d / k;
}
/* 0 in the open, 1 deep in the woods */
export function openness(x, z) {
  let o = smooth(0, 5, pathOpen(x, z));
  for (const c of CLEARINGS) { const d = blob(c, x, z); if (d < c.r + 8) o = Math.min(o, smooth(c.r, c.r + 8, d)); }
  const r = Math.hypot(x, z); if (r < ISLAND_R + 24) o = Math.min(o, smooth(ISLAND_R + 16, ISLAND_R + 24, r));
  return o;
}
/* inner part of a base clearing kept free of trees for buildings */
export const baseCore = (x, z) => BASES.some(b => Math.hypot(x - b.x, z - b.z) < 42);


/* mountain rim outside the playable square */
export const rimMask = (x, z) => DEM ? 0 : smooth(HALF - 18, HALF + 18, Math.max(Math.abs(x), Math.abs(z)));

/* canyon: 1 on the ridge that splits the teams (impassable), 0 in the passes and elsewhere */
const ridgeX = z => 10 * Math.sin(z * .013 + 1) + 6 * Math.sin(z * .041);
/* demon map: giant rock spires scattered through the forest (impassable), never on a lane or trail */
let SPIRES = null;
function spires() { if (SPIRES) return SPIRES; SPIRES = []; const R = rng(77);
  for (let n = 0; n < 900 && SPIRES.length < 44; n++) { const u = (R() * 2 - 1) * LEAF_L * .9, { x, z } = toW(u, leafMid(u) + (R() * 2 - 1) * leafHalf(u) * .85);
    if (leafOut(x, z) > -26 || pathOpen(x, z) < 16 || Math.hypot(x, z) < ISLAND_R + 20) continue;
    if (BASES.some(b => Math.hypot(x - b.x, z - b.z) < 84) || MINES.some(m => Math.hypot(x - m.x, z - m.z) < 30) || CAMPS.some(c => Math.hypot(x - c.x, z - c.z) < 28) || TOWERS.some(t => Math.hypot(x - t.x, z - t.z) < 22)) continue;
    const r = 6 + R() * 7; if (SPIRES.some(s => Math.hypot(x - s.x, z - s.z) < s.r + r + 10)) continue; SPIRES.push({ x, z, r, h: 18 + R() * 22 }); }
  return SPIRES; }
export function cliffMask(x, z) {
  if (DEM) { let m = 0; for (const s of spires()) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.r + 4) m = Math.max(m, smooth(s.r + 3, s.r - 2, d + 2.5 * (noise(x * .3, z * .3) - .5))); } return m; }
  if (!CAN) return 0;
  let m = smooth(46, 30, Math.abs(x - ridgeX(z)) + 10 * (fbm(x * .03, z * .03, 2) - .5));
  for (const pz of PASSES) m *= smooth(14, 26, Math.abs(z - pz) + (pz === 0 ? -ISLAND_R + 6 : 0));
  return m;
}
export function heightAt(x, z) {
  let h = Math.max(-.2, (fbm(x * .018 + 11, z * .018 + 5, 3) - .5) * 1.8 + .15);
  const m = rimMask(x, z);
  if (m > 0) h += m * (9 + 26 * fbm(x * .03 + 7, z * .03 + 3, 3));
  if (DEM) { for (const sp of spires()) { const d = Math.hypot(x - sp.x, z - sp.z); if (d < sp.r + 3) h += smooth(sp.r + 3, sp.r * .3, d) * sp.h * (.75 + .5 * noise(x * .25, z * .25)); } }
  if (CAN) { const c = cliffMask(x, z); if (c > 0) { const rg = 1 - Math.abs(fbm(x * .035 + 2, z * .035 + 9, 4) * 2 - 1); h += Math.pow(c, 1.4) * (12 + 46 * rg * rg + 10 * noise(x * .15, z * .15)); } }   /* jagged peaks, not a flat mesa */
  for (const b of BASES) { const d = Math.hypot(x - b.x, z - b.z); if (d < 80) h = lerp(h, .35, smooth(62 + 18 * noise(x * .05, z * .05), 44, d)); }
  const r = Math.hypot(x, z);
  if (r < ISLAND_R + 4) h = lerp(h, .9, smooth(ISLAND_R + 4, ISLAND_R - 4, r));
  if (mapType === 'volcano' && r < ISLAND_R + 4) { const cone = smooth(ISLAND_R - 4, 14, r) * 11 - smooth(13, 6, r) * 7; h += cone; }   /* the volcano on the boss island */
  const w = waterMask(x, z);
  if (w > 0) h = lerp(h, -2.4, w);
  return h;
}

/* 0..1 how much forest grows here: ragged forest edges, glades inside the woods, odd trees in the open */
export function forestDensity(x, z) {
  const o = openness(x, z);
  const jit = (fbm(x * .09 + 9, z * .09 - 3, 2) - .5) * 1.5 + (noise(x * .35, z * .35) - .5) * .35;
  let d = smooth(.3, .7, o + jit) * .97;
  const g = fbm(x * .018 + 40, z * .018 - 20, 3);
  if (g > .66) d *= 1 - smooth(.66, .76, g) * .8;
  if (d < .04 && !baseCore(x, z)) d = .035;   // a lone tree now and then
  if (mapType === 'volcano') d *= .38;   /* desert: thin scrub instead of forest */
  if (DEM) d = Math.min(1, d * 1.15);   /* the demon forest is thick */
  return d;
}

/* places a tree may not grow */
export function treeBlocked(x, z) {
  if (waterMask(x, z) > .02) return true;
  if ((CAN || DEM) && cliffMask(x, z) > .35) return true;
  if (Math.max(Math.abs(x), Math.abs(z)) > HALF) return true;
  if (Math.hypot(x, z) < ISLAND_R + 8) return true;
  for (const m of MINES) if (Math.hypot(x - m.x, z - m.z) < 17) return true;
  for (const t of TOWERS) if (Math.hypot(x - t.x, z - t.z) < 14) return true;
  return false;
}

/* which base's "land" a point belongs to (for colours) — weights sum to <= 1 */
export function raceWeights(x, z) {
  return BASES.map(b => ({ race: b.race, w: smooth(260 * F, 80, Math.hypot(x - b.x, z - b.z)) }));
}
