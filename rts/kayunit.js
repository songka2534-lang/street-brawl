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
  peasant:  { base: 'Ranger', hide: ['Ranger_Cape', 'Ranger_Quiver'], wr: 'axe_2handed', wrS: .7, height: 2.6, atk: ['Melee_1H_Attack_Chop'], worker: true },
  footman:  { base: 'Knight', hide: ['Knight_Cape', 'Knight_HelmetVisor'], wr: 'sword_1handed', wl: 'shield_badge_color', height: 2.9, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal'] },
  archer:   { base: 'Ranger', wl: 'bow_withString', idle: 'Ranged_Bow_Idle', height: 2.8, shoot: 'Ranged_Bow_Release' },
  knight:   { base: 'Knight', wr: 'sword_1handed', wl: 'shield_badge_color', height: 3.35, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_Block_Attack'] },
  priest:   { base: 'Ranger', hide: ['Ranger_Head', 'Ranger_Quiver', 'Ranger_Cape'], add: [['Barbarian', 'Barbarian_Head'], ['Mage', 'Mage_Cape']], tint: { Ranger_Body: '#fff4dc', Mage_Cape: '#ffe9a8' }, wr: 'staff', up: STAFF_UP, orb: '#ffd860', height: 2.8 },
  mage:     { base: 'Mage', wr: 'wand', orb: '#b070ff', height: 2.7 },
  // undead soldiers
  acolyte:  { base: 'Skeleton_Minion', hide: ['Skeleton_Minion_Cloak'], add: [['Skeleton_Rogue', 'Skeleton_Rogue_Hood']], wr: 'dagger', height: 2.55, atk: ['Melee_1H_Attack_Chop'], worker: true, run: 'Skeletons_Walking' },
  skeleton: { base: 'Skeleton_Minion', wr: 'Skeleton_Blade', wl: 'Skeleton_Shield_Large_A', wlS: .75, height: 2.8, atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Stab'] },
  cultist:  { base: 'Skeleton_Minion', add: [['Skeleton_Rogue', 'Skeleton_Rogue_Hood'], ['Skeleton_Rogue', 'Skeleton_Rogue_Cape']], wr: 'Skeleton_Crossbow', height: 2.8, shoot: 'Ranged_2H_Shoot' },
  abom:     { base: 'Skeleton_Warrior', wr: 'Skeleton_Axe', wrS: 1.4, idle: 'Melee_2H_Idle', height: 3.7, tint: { '*': '#c8e0b0' }, atk: ['Melee_2H_Attack_Chop', 'Melee_2H_Attack_Slice'] },
  necro:    { base: 'Skeleton_Minion', add: [['Mage', 'Mage_Hat'], ['Skeleton_Rogue', 'Skeleton_Rogue_Cape']], tint: { Mage_Hat: '#4a6a3a' }, wr: 'Skeleton_Staff', up: STAFF_UP, orb: '#7dff6a', height: 2.8 },
  banshee:  { base: 'Skeleton_Rogue', hide: ['Skeleton_Rogue_LegLeft', 'Skeleton_Rogue_LegRight'], ghost: '#7ab8ff', float: .5, idle: 'Skeletons_Idle', run: 'Skeletons_Idle', height: 2.85 }
};
KU.skelsum = { ...KU.skeleton, wl: null };
/* heroes: the MOBA look */
const HERO = {
  tank:    { base: 'Knight', wr: 'sword_2handed_color', idle: 'Idle_A' },
  fighter: { base: 'Barbarian', wr: 'axe_2handed', idle: 'Melee_2H_Idle' },
  mage:    { base: 'Mage', wr: 'staff', up: STAFF_UP, orb: '#ff8a3a' },
  skwar:   { base: 'Skeleton_Warrior', wr: 'Skeleton_Axe', wl: 'Skeleton_Shield_Large_A', atk: ['Melee_1H_Attack_Chop', 'Melee_1H_Attack_Slice_Diagonal'] },
  skmage:  { base: 'Skeleton_Mage', wr: 'Skeleton_Staff', up: STAFF_UP, orb: '#7dff6a' },
  skrogue: { base: 'Skeleton_Rogue', wr: 'Skeleton_Blade', wl: 'Skeleton_Blade', idle: 'Idle_B', atk: ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'] }
};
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
const specOK = sp => !!sp && !!K.chars[sp.base] && (sp.add || []).every(([c]) => K.chars[c]) && (!sp.wr || !!K.w[sp.wr]) && (!sp.wl || !!K.w[sp.wl]) && (!/^Skeleton/.test(sp.base) || K.xReady);
export const kuReady = kind => specOK(KU[kind]);
export const kayReady = kit => specOK(HERO[kit]);
export const kayWeapon = n => K.w[n];
export const kuClips = () => K.clips;
export const makeKayHero = (THREE, kit, opts = {}) => ({ ...makeKayUnit(THREE, HERO[kit], { ...opts, height: opts.height || 6.4, band: 1.15 }), kay: kit });

/* spec: { base, hide, add: [[char, mesh]], wr, wl, wrS, wlS, up, orb, tint: { mesh | '*': hex }, ghost: hex, float, idle, run, atk, shoot, height }
   returns the makePerson shape: { root, body, mixer, play, tool, gold, log, has, orb } */
export function makeKayUnit(THREE, spec, { height, inject, shadows = true, team = '#4f8fe6', band } = {}) {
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
  const mat = (mt, name) => { const c = mt.clone(); const t = spec.tint && (spec.tint[name] || spec.tint['*']); if (t) c.color = new THREE.Color(t);
    if (spec.ghost) { c.transparent = true; c.opacity = .62; c.emissive = new THREE.Color(spec.ghost); c.emissiveIntensity = .55; c.depthWrite = false; }
    if (inject) { c.onBeforeCompile = inject; c.customProgramCacheKey = () => 'fow1'; } return c; };
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = shadows && !spec.ghost; o.frustumCulled = false; o.material = Array.isArray(o.material) ? o.material.map(x => mat(x, o.name)) : mat(o.material, o.name); });
  m.updateMatrixWorld(true);
  const bb = new THREE.Box3(); m.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); });
  const H = height || spec.height || 4.6, s = H / Math.max(.01, bb.max.y - bb.min.y); m.scale.setScalar(s); m.position.y = -bb.min.y * s + (spec.float || 0);
  const attach = (slot, wn, sc = 1) => { const sl = m.getObjectByName(slot) || m.getObjectByName(slot.replace('.', '')); if (!sl || !wn || !K.w[wn]) return null; const w = K.w[wn].clone(true); w.scale.setScalar(sc); w.traverse(o => { if (o.isMesh) { o.castShadow = shadows; o.material = mat(o.material, wn); } }); sl.add(w); return w; };
  const wR = attach('handslot.r', spec.wr, spec.wrS), wL = attach('handslot.l', spec.wl, spec.wlS);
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
let GT = null;
function glowTex(THREE) {
  if (GT) return GT;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  GT = new THREE.CanvasTexture(c); return GT;
}
