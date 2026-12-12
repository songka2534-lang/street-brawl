/* KayKit characters (Adventurers + Skeletons, CC0 Kay Lousberg) — the same models, weapons and animations as the Asni Valley
   MOBA (../moba/models). Every character shares one rig, so heads, hats, hoods and capes can be mixed between characters:
   that is how the chibi soldiers of the human and undead races are built. Heroes use the plain MOBA look. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkU from 'three/addons/utils/SkeletonUtils.js';

const K = { chars: {}, w: {}, clips: {}, ready: false, xReady: false, p: null };

/* ---------- looks ---------- */
const STAFF_UP = .42;
export const KU = {
  // human soldiers
  /* Dec 2026: the peasant is now a small, stocky farmer in earth-brown clothes and a wide straw hat — easy to tell from the soldiers */
  peasant:  { base: 'Barbarian', hide: ['Barbarian_BearHat', 'Barbarian_Cape'], tint: { Barbarian_Body: '#c89a62', Barbarian_LegLeft: '#7a5a3a', Barbarian_LegRight: '#7a5a3a' }, hat: '#e8c65a', wr: 'axe_2handed', wrS: .5, height: 2.05, atk: ['Melee_1H_Attack_Chop'], worker: true },
  footman:  { base: 'Knight', hide: ['Knight_Cape', 'Knight_HelmetVisor'], wr: 'sword_1handed', wl: 'shield_badge_color', height: 2.9, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal'] },
  archer:   { base: 'Ranger', wl: 'bow_withString', idle: 'Ranged_Bow_Idle', height: 2.8, shoot: 'Ranged_Bow_Release' },
  knight:   { base: 'Knight', wr: 'sword_1handed', wl: 'shield_badge_color', height: 3.35, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_Block_Attack'] },
  priest:   { base: 'Ranger', hide: ['Ranger_Head', 'Ranger_Quiver', 'Ranger_Cape'], add: [['Barbarian', 'Barbarian_Head'], ['Mage', 'Mage_Cape']], tint: { Ranger_Body: '#fff4dc', Mage_Cape: '#ffe9a8' }, wr: 'staff', up: STAFF_UP, orb: '#ffd860', height: 2.8 },
  mage:     { base: 'Mage', wr: 'wand', orb: '#b070ff', height: 2.7 },
  // undead soldiers
  acolyte:  { base: 'Skeleton_Minion', hide: ['Skeleton_Minion_Cloak'], add: [['Skeleton_Rogue', 'Skeleton_Rogue_Hood']], tint: { Skeleton_Rogue_Hood: '#8a3ab8' }, wr: 'dagger', height: 2.05, atk: ['Melee_1H_Attack_Chop'], worker: true, run: 'Skeletons_Walking' },
  skeleton: { base: 'Skeleton_Minion', wr: 'Skeleton_Blade', wl: 'Skeleton_Shield_Large_A', wlS: .75, height: 2.8, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Stab'] },
  cultist:  { base: 'Skeleton_Minion', add: [['Skeleton_Rogue', 'Skeleton_Rogue_Hood'], ['Skeleton_Rogue', 'Skeleton_Rogue_Cape']], wr: 'Skeleton_Crossbow', height: 2.8, shoot: 'Ranged_2H_Shoot' },
  abom:     { base: 'Skeleton_Warrior', wr: 'Skeleton_Axe', wrS: 1.4, idle: 'Melee_2H_Idle', height: 3.7, tint: { '*': '#c8e0b0' }, atk: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },
  necro:    { base: 'Skeleton_Minion', add: [['Mage', 'Mage_Hat'], ['Skeleton_Rogue', 'Skeleton_Rogue_Cape']], tint: { Mage_Hat: '#4a6a3a' }, wr: 'Skeleton_Staff', up: STAFF_UP, orb: '#7dff6a', height: 2.8 },
  banshee:  { base: 'Skeleton_Rogue', hide: ['Skeleton_Rogue_LegLeft', 'Skeleton_Rogue_LegRight'], ghost: '#7ab8ff', float: .5, idle: 'Skeletons_Idle', run: 'Skeletons_Idle', height: 2.85 },

  // orc soldiers: adventurers re-proportioned (broad chest, heavy arms, smaller head, a forward hunch), green skin and tusks
  peon:     { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'orc', cloth: 'peon', orc: { bulk: .55, tusk: .7 }, hat: '#a8743a', wr: 'axe_2handed', wrS: .45, height: 2.05, atk: ['Melee_1H_Attack_Chop'], worker: true },   /* small peon in a leather work hat */
  grunt:    { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'orc', cloth: 'grunt', orc: { bulk: 1, tusk: 1, spikes: true, topknot: true }, wr: 'Skeleton_Axe', wrS: .8, wl: 'Skeleton_Shield_Large_A', wlS: .55, height: 2.9, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal'] },
  headhunter: { base: 'Ranger', hide: ['Ranger_Cape', 'Ranger_Quiver', 'Ranger_Hood'], skin: 'troll', cloth: 'troll', orc: { bulk: .2, tall: 1.12, tusk: 1.5, mohawk: '#e2452f', hunch: .28 }, spear: true, height: 2.8, shoot: 'Ranged_Magic_Shoot' },
  tauren:   { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'tauren', cloth: 'tauren', orc: { bulk: 1.45, horns: 1, snout: true, hunch: .2 }, wr: 'Skeleton_Axe', wrS: 1.05, idle: 'Melee_2H_Idle', height: 3.35, atk: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },
  witch:    { base: 'Mage', hide: ['Mage_Hat', 'Mage_Cape'], skin: 'troll', cloth: 'witch', orc: { bulk: .15, tall: 1.06, tusk: 1.2, mohawk: '#7ad04a', mask: true, hunch: .3 }, wr: 'Skeleton_Staff', up: .42, orb: '#7dff6a', height: 2.8 },
  shaman:   { base: 'Mage', hide: ['Mage_Hat'], skin: 'orc', cloth: 'shaman', orc: { bulk: .6, tusk: .9, horns: .55 }, wr: 'staff', up: .42, orb: '#7ec8ff', height: 2.7 },

  // night elves: slim and tall, lavender skin, long ears; the worker is a floating wisp of light
  wisp:     { wisp: '#9fe8ff', height: 2.0, worker: true },
  sentinel: { base: 'Rogue', skin: 'nelf', orc: { bulk: -.22, tall: 1.12, head: .9, hunch: -.04, ears: 1 }, wr: 'sword_1handed', wl: 'dagger', height: 2.9, idle: 'Idle_B', atk: ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'] },
  earcher:  { base: 'Rogue', skin: 'nelf', orc: { bulk: -.25, tall: 1.12, head: .9, hunch: -.04, ears: 1 }, wl: 'bow_withString', idle: 'Ranged_Bow_Idle', height: 2.8, shoot: 'Ranged_Bow_Release' },
  druid:    { base: 'Mage', hide: ['Mage_Hat'], skin: 'nelf', orc: { bulk: -.15, tall: 1.08, head: .92, hunch: .05, ears: 1, antlers: 1 }, wr: 'staff', up: .42, orb: '#8dff6a', height: 2.8 },
  dryad:    { base: 'Rogue', skin: 'nelf', orc: { bulk: -.3, tall: 1.14, head: .88, hunch: -.04, ears: 1.1, antlers: .7 }, wr: 'spear', height: 2.8, shoot: 'Throw', atk: ['Melee_1H_Attack_Stab'] },
  giant:    { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'stone', orc: { bulk: 1.15, head: .85, hunch: .25, spikes: true }, wr: 'Skeleton_Axe', wrS: 1.0, idle: 'Melee_2H_Idle', height: 3.5, atk: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },
};
KU.skelsum = { ...KU.skeleton, wl: null };
/* heroes: the MOBA look */
const HERO = {
  tank:    { base: 'Knight', wr: 'sword_2handed_color', idle: 'Idle_A' },
  fighter: { base: 'Barbarian', wr: 'axe_2handed', idle: 'Melee_2H_Idle' },
  mage:    { base: 'Mage', wr: 'staff', up: STAFF_UP, orb: '#ff8a3a' },
  skwar:   { base: 'Skeleton_Warrior', wr: 'Skeleton_Axe', wl: 'Skeleton_Shield_Large_A', atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal'] },
  skmage:  { base: 'Skeleton_Mage', wr: 'Skeleton_Staff', up: STAFF_UP, orb: '#7dff6a' },
  skrogue: { base: 'Skeleton_Rogue', wr: 'Skeleton_Blade', wl: 'Skeleton_Blade', idle: 'Idle_B', atk: ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'] },

  orcblade:  { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'orc', cloth: 'blademaster', orc: { bulk: .8, tusk: 1, topknot: true, mask: true }, wr: 'sword_2handed_color', idle: 'Melee_2H_Idle', atk: ['Melee_2H_Attack_Slice', 'Melee_2H_Attack_Chop', 'Melee_2H_Attack_Spin'] },
  orcseer:   { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'orc', cloth: 'farseer', orc: { bulk: .7, tusk: .9, horns: .8, spikes: true }, wr: 'staff', up: .42, orb: '#7ec8ff', atk: ['Melee_1H_Attack_Chop'] },
  orcchief:  { base: 'Barbarian', hide: ['Barbarian_BearHat'], skin: 'tauren', cloth: 'chieftain', orc: { bulk: 1.6, horns: 1.3, snout: true, hunch: .2, spikes: true }, wr: 'Skeleton_Axe', wrS: 1.0, idle: 'Melee_2H_Idle', atk: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },

  neldh:     { base: 'Rogue', skin: 'nelf', orc: { bulk: -.05, tall: 1.1, head: .9, hunch: .02, ears: 1.1, mask: '#2a1e3a' }, wr: 'sword_1handed', wl: 'sword_1handed', idle: 'Idle_B', atk: ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'] },
  nelpriest: { base: 'Rogue', skin: 'nelf', orc: { bulk: -.2, tall: 1.12, head: .9, hunch: -.04, ears: 1.1, tiara: true }, wl: 'bow_withString', idle: 'Ranged_Bow_Idle', shoot: 'Ranged_Bow_Release', atk: ['Ranged_Bow_Release'] },
  nelkeeper: { base: 'Mage', hide: ['Mage_Hat'], skin: 'nelf', orc: { bulk: -.05, tall: 1.1, head: .9, hunch: .06, ears: 1.1, antlers: 1.3 }, wr: 'staff', up: .42, orb: '#8dff6a' },
};

/* ---------- orc palettes and body changes ---------- */
const SKIN = { orc: ['#8fbf55', '#557f2e'], troll: ['#6fb3b0', '#3f7c86'], tauren: ['#8a5a3a', '#4e3020'], nelf: ['#bca6ea', '#7e64ba'], stone: ['#9a9a92', '#5e5e58'] };
const CLOTH = {   // swatch cells of the adventurer atlas: [col, row, top, bottom]
  peon:        [[5, 0, '#9a7448', '#6a4a2c'], [6, 0, '#7c5634', '#4a321e'], [5, 1, '#8a6440', '#5a3e24']],
  grunt:       [[5, 0, '#6c4a32', '#3e2a1c'], [6, 0, '#8a2a22', '#4e1612'], [5, 1, '#5a4030', '#33241a'], [4, 0, '#4a4e54', '#2a2c30']],
  troll:       [[5, 0, '#a0763c', '#6a4a24'], [6, 0, '#3a6a7a', '#1e3a44'], [5, 1, '#7a5a34', '#4a3420']],
  tauren:      [[5, 0, '#6a4a2a', '#3a2818'], [6, 0, '#a07a3a', '#5a4020'], [5, 1, '#5a3e22', '#2e2012']],
  witch:       [[5, 0, '#6a3a6a', '#3a1e3a'], [6, 0, '#8a6a3a', '#4a3820'], [0, 2, '#d8c8a8', '#a8946c']],
  shaman:      [[5, 0, '#3a5a8a', '#1e2e4a'], [6, 0, '#a08048', '#5a4424'], [0, 2, '#c8d8e8', '#8aa0b8']],
  blademaster: [[5, 0, '#8a2a22', '#4e1612'], [6, 0, '#2e2a26', '#141210'], [5, 1, '#6a2a22', '#3a1410']],
  farseer:     [[5, 0, '#3a4e7a', '#1e2840'], [6, 0, '#c8b898', '#8a785a'], [5, 1, '#5a4a3a', '#33281e']],
  chieftain:   [[5, 0, '#7a2a20', '#40140e'], [6, 0, '#c8a050', '#7a5a24'], [5, 1, '#4a3420', '#261a10']]
};
const HAIR = { nelf: ['#9ae6dc', '#3c7a86'] };   // cell [1,0] is the hair on the Rogue, Ranger and Mage atlases
const TEXC = new Map();
function paletteTex(THREE, map, key, cells) {
  if (!map || !map.image) return map;
  const k = map.uuid + key; if (TEXC.has(k)) return TEXC.get(k);
  const img = map.image, W = img.width, H = img.height, cw = W / 8, ch = H / 4, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  for (const [col, row, top, bot] of cells) { const g = x.createLinearGradient(0, row * ch, 0, (row + 1) * ch); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(col * cw, row * ch, cw, ch); }
  const t = map.clone(); t.source = new THREE.Source(c); t.needsUpdate = true; TEXC.set(k, t); return t;   // a new Source: clones share the image otherwise
}
const LOOP = new Set(['Idle_A', 'Idle_B', 'Melee_2H_Idle', 'Running_A', 'Running_B', 'Walking_A', 'Skeletons_Idle', 'Skeletons_Walking', 'Ranged_Bow_Idle', 'Melee_Blocking', 'Ranged_2H_Aiming']);

/* ---------- loading: adventurers first (human heroes and soldiers), then the skeletons ---------- */
export function loadKay(THREE) {
  if (K.p) return K.p;
  K.p = (async () => {
    const ld = new GLTFLoader(), b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    const nap = () => new Promise(r => setTimeout(r, 25)), parse = async s => { await nap(); return ld.parseAsync(b64(s), ''); };
    const addClips = g => { for (const c of g.animations) if (!K.clips[c.name]) K.clips[c.name] = c; };
    for (const f of ['General', 'MovementBasic', 'CombatMelee', 'CombatRanged']) addClips(await parse((await import('../moba/models/rig_' + f + '.js')).default));
    const [ch, wp] = await Promise.all([import('../moba/models/rig_chars.js'), import('../moba/models/rig_weapons.js')]);
    for (const k in ch.default) K.chars[k] = (await parse(ch.default[k])).scene;
    for (const k in wp.default) K.w[k] = (await parse(wp.default[k])).scene;
    K.ready = true;
    const x1 = (await import('../moba/models/rig_x1.js')).default;
    for (const k in x1.clips) addClips(await parse(x1.clips[k]));
    for (const k in x1.weapons) K.w[k] = (await parse(x1.weapons[k])).scene;
    for (const k in x1.chars) K.chars[k] = (await parse(x1.chars[k])).scene;
    K.xReady = true;
  })().catch(e => { console.warn('KayKit', e); });
  return K.p;
}
const specOK = sp => !!sp && (sp.wisp ? K.ready : !!K.chars[sp.base] && (sp.add || []).every(([c]) => K.chars[c]) && (!sp.wr || !!K.w[sp.wr]) && (!sp.wl || !!K.w[sp.wl]) && (!/^Skeleton/.test(sp.base) || K.xReady));
export const kuReady = kind => specOK(KU[kind]);
export const kayReady = kit => specOK(HERO[kit]);
export const kayWeapon = n => K.w[n];
export const kuClips = () => K.clips;
export const makeKayHero = (THREE, kit, opts = {}) => ({ ...makeKayUnit(THREE, HERO[kit], { ...opts, height: opts.height || 6.4, band: 1.15 }), kay: kit });

/* spec: { base, hide, add: [[char, mesh]], wr, wl, wrS, wlS, up, orb, tint: { mesh | '*': hex }, ghost: hex, float, idle, run, atk, shoot, height }
   returns the makePerson shape: { root, body, mixer, play, tool, gold, log, has, orb } */
export function makeKayUnit(THREE, spec, { height, inject, shadows = true, team = '#4f8fe6', band } = {}) {
  if (spec.wisp) return makeWisp(THREE, spec, { height, inject, team });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const m = SkU.clone(K.chars[spec.base]); body.add(m);
  let sk = null; m.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o; });
  for (const n of spec.hide || []) { const o = m.getObjectByName(n); if (o) o.visible = false; }
  for (const [cn, mn] of spec.add || []) {
    const src = SkU.clone(K.chars[cn]), part = src.getObjectByName(mn); if (!part) continue;
    if (part.isMesh && !part.isSkinnedMesh) { const tb = m.getObjectByName(part.parent.name); if (tb) tb.add(part); continue; }
    const parts = part.isSkinnedMesh ? [part] : part.children.filter(c => c.isSkinnedMesh);
    for (const p of parts) { const bones = p.skeleton.bones.map(b => m.getObjectByName(b.name)); p.bind(new THREE.Skeleton(bones, p.skeleton.boneInverses), p.bindMatrix); sk.parent.add(p); }
  }
  const cells = spec.skin ? [[0, 0, ...SKIN[spec.skin]], [0, 1, SKIN[spec.skin][0], SKIN[spec.skin][1]], ...(HAIR[spec.skin] && spec.base !== 'Barbarian' ? [[1, 0, ...HAIR[spec.skin]]] : [])] : null, ckey = spec.skin ? spec.skin + '/' + (spec.cloth || '') : '';
  const mat = (mt, name) => { const c = mt.clone(); const t = spec.tint && (spec.tint[name] || spec.tint['*']); if (t) c.color = new THREE.Color(t);
    if (cells && c.map && !/^(Skeleton|axe|sword|dagger|staff|wand|shield|bow)/.test(name || '')) c.map = paletteTex(THREE, c.map, ckey, cells);
    if (spec.ghost) { c.transparent = true; c.opacity = .62; c.emissive = new THREE.Color(spec.ghost); c.emissiveIntensity = .55; c.depthWrite = false; }
    if (inject) { c.onBeforeCompile = inject; c.customProgramCacheKey = () => 'fow1'; } return c; };
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = shadows && !spec.ghost; o.frustumCulled = false; o.material = Array.isArray(o.material) ? o.material.map(x => mat(x, o.name)) : mat(o.material, o.name); });
  const bulk = spec.orc ? orcBody(THREE, m, spec.orc, mat) : null;
  m.updateMatrixWorld(true);
  const bb = new THREE.Box3(); m.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); });
  const H = height || spec.height || 4.6, s = H / Math.max(.01, bb.max.y - bb.min.y); m.scale.setScalar(s); m.position.y = -bb.min.y * s + (spec.float || 0);
  const attach = (slot, wn, sc = 1) => { const sl = m.getObjectByName(slot) || m.getObjectByName(slot.replace('.', '')); if (!sl || !wn || !K.w[wn]) return null; const w = K.w[wn].clone(true); w.scale.setScalar(sc); w.traverse(o => { if (o.isMesh) { o.castShadow = shadows; o.material = mat(o.material, wn); } }); sl.add(w); return w; };
  const wR = attach('handslot.r', spec.wr, spec.wrS), wL = attach('handslot.l', spec.wl, spec.wlS);
  if (spec.spear) { const sl = m.getObjectByName('handslot.r') || m.getObjectByName('handslotr'); if (sl) { const sp = new THREE.Group(), M = c => mat(new THREE.MeshStandardMaterial({ color: c, roughness: .75, flatShading: true }), 'spear');
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 2.6, 6), M('#7a5634')); sh.position.y = .5; sp.add(sh);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.16, .55, 4), M('#c8ccd2')); tip.position.y = 2.05; sp.add(tip);
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .3, 6), M('#b8402c')); wrap.position.y = 1.6; sp.add(wrap);
    sp.traverse(o => { if (o.isMesh) o.castShadow = shadows; }); sl.add(sp); } }
  /* a wide-brimmed straw hat on the head bone */
  if (spec.hat) { let hb = null; m.traverse(o => { if (!hb && o.isBone && /^head$/i.test(o.name)) hb = o; });
    if (hb) { const hm = mat(new THREE.MeshStandardMaterial({ color: spec.hat, roughness: .9, flatShading: true }), 'hat'), band2 = mat(new THREE.MeshStandardMaterial({ color: '#8a3a2a', roughness: .8, flatShading: true }), 'hatband');
      const hat = new THREE.Group(), brim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.1, .08, 12), hm), crown = new THREE.Mesh(new THREE.CylinderGeometry(.42, .58, .5, 10), hm), rib = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .12, 10), band2);
      crown.position.y = .28; rib.position.y = .1; hat.add(brim, crown, rib); hat.traverse(o => { if (o.isMesh) o.castShadow = shadows; });
      const ws = new THREE.Vector3(); hb.getWorldScale(ws); hat.scale.setScalar(.62 / Math.max(.001, ws.x)); hat.position.y = .62 / Math.max(.001, ws.y); hb.add(hat); } }
  /* workers swap the axe for a builder's hammer while building or repairing */
  let hammer = null;
  if (spec.worker) { const sl = m.getObjectByName('handslot.r') || m.getObjectByName('handslotr'); if (sl) { const M2 = (c, o = {}) => { const x = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, flatShading: true }, o)); if (inject) { x.onBeforeCompile = inject; x.customProgramCacheKey = () => 'fow1'; } return x; };
    hammer = new THREE.Group(); const hd = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .62, 6), M2('#8a5a34')); hd.position.y = .22; hammer.add(hd);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .14), M2('#9aa2ac', { metalness: .6, roughness: .35 })); head.position.y = .5; hammer.add(head);
    const claw = new THREE.Mesh(new THREE.BoxGeometry(.08, .1, .1), M2('#9aa2ac', { metalness: .6, roughness: .35 })); claw.position.set(-.18, .52, 0); claw.rotation.z = .5; hammer.add(claw);
    hammer.traverse(o => { if (o.isMesh) o.castShadow = shadows; }); hammer.visible = false; sl.add(hammer); } }
  const wbox = wn => { const o = K.w[wn]; o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
  let orb = null, glow = null;
  if (spec.orb && wR) { const b = wbox(spec.wr); orb = new THREE.Object3D(); wR.add(orb); orb.position.set((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2);
    glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(THREE), color: spec.orb, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.renderOrder = 2; orb.add(glow); }
  const bandR = band || H * .22, ring = new THREE.Mesh(new THREE.TorusGeometry(bandR, bandR * .08, 6, 28), new THREE.MeshBasicMaterial({ color: team })); ring.rotation.x = Math.PI / 2; ring.position.y = .1; root.add(ring);
  /* workers carry a gold nugget or a log over the head */
  let gold = null, log = null;
  if (spec.worker) { const k = H / 4, M = (c, o = {}) => { const x = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, flatShading: true }, o)); if (inject) x.onBeforeCompile = inject; return x; };
    gold = new THREE.Mesh(new THREE.DodecahedronGeometry(.75 * k, 0), M('#f2c14e', { emissive: '#7a5208', emissiveIntensity: .4 })); gold.position.set(0, H * 1.08, 0); gold.visible = false; root.add(gold);
    log = new THREE.Mesh(new THREE.CylinderGeometry(.22 * k, .22 * k, 2.2 * k, 7).rotateZ(Math.PI / 2), M('#7a5634')); log.position.set(0, H * 1.05, 0); log.visible = false; root.add(log); }
  const mixer = new THREE.AnimationMixer(m), acts = {}; let cur = null;
  if (bulk) { const up = mixer.update.bind(mixer); mixer.update = dt => { up(dt); bulk(); return mixer; }; }
  const idle = spec.idle || 'Idle_A', run = spec.run || 'Running_A', pick = a => a[Math.floor(Math.random() * a.length)];
  /* the RTS asks for Quaternius clip names; translate them */
  const name = (n, once) => n === 'Idle_Loop' ? idle : n === 'Jog_Fwd_Loop' ? run : n === 'Death01' ? (spec.death || 'Death_A') : n === 'Punch_Jab' ? (spec.shoot || 'Ranged_Magic_Shoot')
    : n === 'Hammer' ? 'Melee_1H_Attack_Chop' : (!n || /^Sword_Regular/.test(n)) ? (once ? pick(spec.atk || ['Melee_1H_Attack_Chop']) : (spec.atk || ['Melee_1H_Attack_Chop'])[0]) : K.clips[n] ? n : idle;
  function play(n, speed = 1, once = false) {
    n = name(n, once); if (!K.clips[n]) n = idle;
    let a = acts[n]; if (!a) a = acts[n] = mixer.clipAction(K.clips[n]);
    const loop = !once;
    if (cur === a && !once) { a.timeScale = speed; return; }
    a.reset(); a.timeScale = speed; a.enabled = true; a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = !loop; a.play();
    if (cur && cur !== a) cur.crossFadeTo(a, .15, false); cur = a;
  }
  play('Idle_Loop'); mixer.update(0);
  if (spec.up && wR) {   // staffs stand upright beside the body at rest, gripped a little below the middle
    m.updateMatrixWorld(true); const qs = new THREE.Quaternion(), qr = new THREE.Quaternion(); wR.parent.getWorldQuaternion(qs); root.getWorldQuaternion(qr);
    const b = wbox(spec.wr), q = qs.invert().multiply(qr); wR.quaternion.copy(q);
    wR.position.set(0, 0, 0).sub(new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y + (b.max.y - b.min.y) * spec.up, (b.min.z + b.max.z) / 2).multiplyScalar(spec.wrS || 1).applyQuaternion(q));
  }
  if (glow) { m.updateMatrixWorld(true); const ws = new THREE.Vector3(); orb.getWorldScale(ws); const gs = H / 4.6 * 1.3 / ws.x, ph = Math.random() * 6; glow.scale.setScalar(gs);
    glow.onBeforeRender = () => glow.scale.setScalar(gs * (1 + .12 * Math.sin(performance.now() * .004 + ph))); }
  mixer.update(Math.random() * 2);
  return { root, body, mixer, play, tool: spec.worker ? wR : null, hammer, gold, log, has: n => n === 'Hammer' || !!K.clips[name(n)], orb, model: m, clipLen: n => { const c = K.clips[name(n)]; return c ? c.duration : 1; } };
}

/* orc bodies: bone scales re-applied after every animation step (the KayKit clips carry scale tracks), plus tusks, horns,
   a mohawk or topknot, shoulder spikes and a bone mask built from simple shapes on the head and chest bones */
function orcBody(THREE, m, o, mat) {
  const B = n => m.getObjectByName(n), b = o.bulk || 0, tall = o.tall || 1;
  const S = [];   // [bone, sx, sy, sz]
  const add = (n, x, y, z) => { const bn = B(n); if (bn) S.push([bn, x, y, z]); };
  // proportions: a much smaller head, a deep broad chest, long heavy arms and longer legs (less chibi, more orc)
  const hd = (1 - .22 * Math.max(0, Math.min(1, b + .3))) * (o.head || 1);
  add('chest', 1 + .42 * b, 1 + .16 * b * tall, 1 + .34 * b);
  add('spine', 1 + .16 * b, tall * (1 + .06 * b), 1 + .16 * b);
  add('head', hd / (1 + .42 * b), hd / (1 + .16 * b), hd / (1 + .34 * b));
  for (const sd of ['l', 'r']) { add('upperarm' + sd, 1 + .14 * b, 1.12 + .08 * b, 1 + .14 * b); add('lowerarm' + sd, 1 + .12 * b, 1.08, 1 + .12 * b); add('hand' + sd, 1 / (1 + .12 * b), 1 / (1 + .06 * b), 1 / (1 + .12 * b));
    add('upperleg' + sd, 1 + .26 * b, 1.16 * tall, 1 + .26 * b); add('lowerleg' + sd, 1 + .16 * b, 1.12 * tall, 1 + .16 * b); }
  const hunch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), o.hunch != null ? o.hunch : .12 + .1 * b), chest = B('chest');
  const slots = ['handslot.l', 'handslot.r', 'handslotl', 'handslotr'].map(B).filter(Boolean), sv = new THREE.Vector3(), rv = new THREE.Vector3();
  const apply = () => { for (const [bn, x, y, z] of S) bn.scale.set(x, y, z); if (chest) chest.quaternion.multiply(hunch);
    for (const sl of slots) { sl.scale.set(1, 1, 1); let p = sl.parent, k = 1; while (p && p !== m) { k *= p.scale.x; if (p.name === 'chest') break; p = p.parent; } const ch = chest ? chest.scale.x : 1; sl.scale.setScalar(1 / Math.max(.2, k)); } };
  apply();
  const head = B('head'), M = (c, e = 0) => mat(new THREE.MeshStandardMaterial({ color: c, roughness: .6, flatShading: true, emissive: c, emissiveIntensity: e }), 'orcpart');
  if (head && o.tusk) for (const sd of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(.055, .26 * o.tusk, 5), M('#f2ead2')); t.position.set(.16 * sd, .18, .42); t.rotation.set(-.25, 0, -.35 * sd); head.add(t); }
  if (head && o.horns) for (const sd of [-1, 1]) { const g = new THREE.Group(), h1 = new THREE.Mesh(new THREE.ConeGeometry(.12 * o.horns, .55 * o.horns, 6), M('#e8dcc0')); h1.position.y = .26 * o.horns; g.add(h1); g.position.set(.42 * sd, .78, .05); g.rotation.set(0, 0, -1.05 * sd); head.add(g); }
  if (head && o.snout) { const sn = new THREE.Mesh(new THREE.BoxGeometry(.38, .26, .22), M('#3a2416')); sn.position.set(0, .3, .5); head.add(sn); const ring = new THREE.Mesh(new THREE.TorusGeometry(.08, .025, 5, 10), M('#e8c060', .2)); ring.position.set(0, .2, .62); head.add(ring); }
  if (head && o.mohawk) for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.08, .32 + (2 - Math.abs(i - 2)) * .06, 4), M(o.mohawk)); f.position.set(0, .98 + (2 - Math.abs(i - 2)) * .02, .26 - i * .14); f.rotation.x = -.3 + i * .15; head.add(f); }
  if (head && o.topknot) { const k = new THREE.Mesh(new THREE.SphereGeometry(.13, 6, 5), M('#1e1a16')); k.position.set(0, .98, -.12); head.add(k); const tl = new THREE.Mesh(new THREE.ConeGeometry(.07, .5, 5), M('#1e1a16')); tl.position.set(0, .86, -.38); tl.rotation.x = 2.1; head.add(tl); }
  if (head && o.mask) { const mk = new THREE.Mesh(new THREE.BoxGeometry(.66, .16, .06), M(typeof o.mask === 'string' ? o.mask : '#e8dcc0')); mk.position.set(0, .56, .5); head.add(mk); }
  if (head && o.ears) for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.1, .62 * o.ears, 4), M(o.earCol || '#a890dc')); e.position.set(.5 * sd, .58, .02); e.rotation.set(-.35, 0, -1.22 * sd); head.add(e); }
  if (head && o.antlers) for (const sd of [-1, 1]) { const g = new THREE.Group(), A = o.antlers, br = M('#6e5236');
    const main = new THREE.Mesh(new THREE.CylinderGeometry(.035 * A, .06 * A, .7 * A, 5), br); main.position.y = .35 * A; g.add(main);
    for (const [y, r] of [[.32, .7], [.55, -.6]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.02 * A, .04 * A, .32 * A, 4), br); t.position.set(.1 * A * Math.sign(r), y * A, 0); t.rotation.z = -r; g.add(t); }
    g.position.set(.26 * sd, .92, -.05); g.rotation.set(-.25, 0, -.45 * sd); head.add(g); }
  if (head && o.tiara) { const t = new THREE.Mesh(new THREE.TorusGeometry(.42, .04, 5, 18, Math.PI), M('#dfe6ff', .5)); t.position.set(0, .66, .3); t.rotation.set(-.5, 0, 0); head.add(t);
    const moon = new THREE.Mesh(new THREE.TorusGeometry(.1, .03, 5, 12, Math.PI * 1.3), M('#e8f0ff', .9)); moon.position.set(0, 1.0, .5); head.add(moon); }
  if (chest && o.spikes) for (const sd of [-1, 1]) { const pad = new THREE.Mesh(new THREE.SphereGeometry(.26, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), M('#4a4e54')); pad.position.set(.44 * sd, .46, 0); pad.rotation.z = -.5 * sd; chest.add(pad);
    for (let i = 0; i < 2; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.06, .3, 4), M('#d8d0c0')); sp.position.set((.5 + i * .06) * sd, .66 - i * .04, -.08 + i * .18); sp.rotation.z = -.6 * sd; chest.add(sp); } }
  return apply;
}

/* the night-elf worker: a floating wisp of light with two sparks circling it (no skeleton, so no clips) */
function makeWisp(THREE, spec, { height, inject, team }) {
  const H = height || spec.height || 2.6, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mat = (c, e) => { const x = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: .3, transparent: true, opacity: .95 }); if (inject) x.onBeforeCompile = inject; return x; };
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(H * .16, 1), mat(spec.wisp, 1.6)); body.add(core);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(H * .26, 1), new THREE.MeshBasicMaterial({ color: spec.wisp, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending })); body.add(shell);
  const band = new THREE.Mesh(new THREE.TorusGeometry(H * .2, H * .018, 5, 20), mat(team, .6)); band.rotation.x = Math.PI / 2; body.add(band);
  const sparks = []; for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(H * .045, 6, 5), mat('#ffffff', 2)); body.add(s); sparks.push(s); }
  const tail = []; for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(H * (.1 - i * .02), 6, 5), new THREE.MeshBasicMaterial({ color: spec.wisp, transparent: true, opacity: .35 - i * .07, depthWrite: false, blending: THREE.AdditiveBlending })); body.add(t); tail.push(t); }
  const k = H / 4, M = c => { const x = new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true }); if (inject) x.onBeforeCompile = inject; return x; };
  const gold = new THREE.Mesh(new THREE.DodecahedronGeometry(.75 * k, 0), M('#f2c14e')); gold.position.set(0, H * 1.02, 0); gold.visible = false; root.add(gold);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.22 * k, .22 * k, 2.2 * k, 7).rotateZ(Math.PI / 2), M('#7a5634')); log.position.set(0, H * 1.0, 0); log.visible = false; root.add(log);
  let t = Math.random() * 6, mode = 'idle';
  const mixer = { update(dt) { t += dt; const busy = mode === 'work'; body.position.y = H * .58 + Math.sin(t * (busy ? 6 : 2.2)) * H * (busy ? .05 : .08);
    core.scale.setScalar(1 + .08 * Math.sin(t * 5)); shell.scale.setScalar(1 + .12 * Math.sin(t * 3 + 1)); band.rotation.z += dt * 2;
    sparks.forEach((s, i) => { const a = t * (3 + i) + i * Math.PI; s.position.set(Math.cos(a) * H * .3, Math.sin(a * 1.3) * H * .12, Math.sin(a) * H * .3); });
    tail.forEach((p, i) => { p.position.set(0, -H * (.14 + i * .09), -H * (.05 + i * .05)); }); return mixer; } };
  mixer.update(0);
  return { root, body, mixer, play(n) { mode = /Chop|Hammer|Attack/.test(n || '') ? 'work' : 'idle'; }, tool: null, hammer: null, gold, log, has: n => n === 'Hammer', orb: null, model: body, clipLen: () => 1 };
}
let GT = null;
function glowTex(THREE) {
  if (GT) return GT;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  GT = new THREE.CanvasTexture(c); return GT;
}
