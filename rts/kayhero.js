/* The three human heroes use the same KayKit characters, weapons and animations as the Asni Valley MOBA
   (../moba/models, CC0 Kay Lousberg). Loaded in the background; until it is ready the old figure stands in. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkU from 'three/addons/utils/SkeletonUtils.js';

const K = { chars: {}, w: {}, clips: {}, ready: false, p: null };
export const kayReady = () => K.ready, kayWeapon = n => K.w[n];
/* kit → [character, right hand, left hand], idle clip, KayKit names for the Quaternius clips the RTS asks for */
const CHAR = { tank: ['Knight', 'sword_2handed_color', null], fighter: ['Barbarian', 'axe_2handed', null], mage: ['Mage', 'staff', null] };
const IDLE = { tank: 'Idle_A', fighter: 'Melee_2H_Idle', mage: 'Idle_A' };
const MAP = { Idle_Loop: null, Jog_Fwd_Loop: 'Running_A', Death01: 'Death_A', Punch_Jab: 'Ranged_Magic_Shoot', Sword_Regular_A: 'Melee_2H_Attack_Chop', Sword_Regular_B: 'Melee_2H_Attack_Slice', Sword_Regular_C: 'Melee_2H_Attack_Slice' };
const LOOP = new Set(['Idle_A', 'Idle_B', 'Melee_2H_Idle', 'Running_A', 'Walking_A']);

export function loadKay(THREE) {
  if (K.p) return K.p;
  K.p = (async () => {
    const ld = new GLTFLoader(), b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    const nap = () => new Promise(r => setTimeout(r, 30));
    for (const f of ['General', 'MovementBasic', 'CombatMelee', 'CombatRanged']) { await nap(); const g = await ld.parseAsync(b64((await import('../moba/models/rig_' + f + '.js')).default), ''); for (const c of g.animations) if (!K.clips[c.name]) K.clips[c.name] = c; }
    const [ch, wp] = await Promise.all([import('../moba/models/rig_chars.js'), import('../moba/models/rig_weapons.js')]);
    for (const k of ['Knight', 'Barbarian', 'Mage']) { await nap(); K.chars[k] = (await ld.parseAsync(b64(ch.default[k]), '')).scene; }
    for (const k of ['sword_2handed_color', 'axe_2handed', 'staff']) K.w[k] = (await ld.parseAsync(b64(wp.default[k]), '')).scene;
    K.ready = true;
  })().catch(e => { console.warn('KayKit heroes', e); });
  return K.p;
}

/* returns the same shape as makePerson: { root, body, mixer, play, tool, gold, log, has } plus orb/tip anchors */
export function makeKayHero(THREE, kit, { height = 6.4, inject, shadows = true, team = '#4f8fe6' } = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const [cn, wr, wl] = CHAR[kit], m = SkU.clone(K.chars[cn]); body.add(m);
  m.updateMatrixWorld(true); const bb = new THREE.Box3(); m.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); }); const s = height / Math.max(.01, bb.max.y - bb.min.y); m.scale.setScalar(s); m.position.y = -bb.min.y * s;
  const fowMat = mt => { const c = mt.clone(); if (inject) { c.onBeforeCompile = inject; c.customProgramCacheKey = () => 'fow1'; } return c; };
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = shadows; o.frustumCulled = false; o.material = fowMat(o.material); });
  m.updateMatrixWorld(true);
  const attach = (slot, wn) => { const sl = m.getObjectByName(slot) || m.getObjectByName(slot.replace('.', '')); if (!sl || !wn || !K.w[wn]) return null; const w = K.w[wn].clone(true); w.traverse(o => { if (o.isMesh) { o.castShadow = shadows; o.material = fowMat(o.material); } }); sl.add(w); return w; };
  const wR = attach('handslot.r', wr); attach('handslot.l', wl);
  let orb = null; if (wR && kit === 'mage') { const wb = new THREE.Box3().setFromObject(wR); orb = new THREE.Object3D(); wR.add(orb); orb.position.set(0, (wb.max.y - wb.min.y) / s * .92, 0); }
  /* a team-coloured band at the feet so allies and enemies are easy to tell apart */
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.15, .09, 6, 28), new THREE.MeshBasicMaterial({ color: team })); band.rotation.x = Math.PI / 2; band.position.y = .12; root.add(band);
  const mixer = new THREE.AnimationMixer(m), acts = {}; let cur = null;
  function play(name, speed = 1, once = false) {
    let n = name in MAP ? (MAP[name] || IDLE[kit]) : name; if (!K.clips[n]) n = IDLE[kit];
    let a = acts[n]; if (!a) a = acts[n] = mixer.clipAction(K.clips[n]);
    const loop = !once && LOOP.has(n);
    if (cur === a && !once) { a.timeScale = speed; return; }
    a.reset(); a.timeScale = speed; a.enabled = true; a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = !loop; a.play();
    if (cur && cur !== a) cur.crossFadeTo(a, .15, false);
    cur = a;
  }
  play('Idle_Loop'); mixer.update(Math.random());
  return { root, body, mixer, play, tool: null, gold: null, log: null, has: n => !!K.clips[n] || n in MAP, kay: kit, orb };
}
