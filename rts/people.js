/* Realistic-proportion humans (Quaternius Universal Base Characters, CC0) dressed as peasants:
   linen shirt, leather vest, brown trousers, team-coloured belt, straw hat; skeletal animation. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkU from 'three/addons/utils/SkeletonUtils.js';

const DIR = '../assets/3d/';
let BASE = null, HAIR = {}, CLIPS = {};
const mats = new Map();

export async function loadPeople(THREE) {
  const ld = new GLTFLoader();
  const [m, a, beard, buzz] = await Promise.all(['char_m', 'anims', 'hair_beard', 'hair_buzzed'].map(f => ld.loadAsync(DIR + f + '.glb')));
  BASE = m.scene;
  const names = new Set(); BASE.traverse(o => o.isBone && names.add(o.name));
  for (const clip of a.animations) {
    for (const t of clip.tracks) { const d = t.name.indexOf('.'); let n = t.name.slice(0, d); if (!names.has(n)) { const mm = n.match(/^(.*)_\d+$/); if (mm && names.has(mm[1])) n = mm[1]; } t.name = n + t.name.slice(d); }
    CLIPS[clip.name] = clip;
  }
  const first = r => { let s = null; r.traverse(o => { if (!s && o.isSkinnedMesh) s = o; }); return s; };
  HAIR.beard = first(beard.scene); HAIR.buzz = first(buzz.scene);
}

/* clothes painted by height on the body in its rest pose (metres) */
function clothesMat(THREE, orig, team, skin, inject) {
  const key = orig.uuid + team + skin;
  if (mats.has(key)) return mats.get(key);
  const m = orig.clone(); m.color = new THREE.Color(skin);
  const tc = new THREE.Color(team);
  m.onBeforeCompile = sh => {
    sh.uniforms.uTeam = { value: tc };
    sh.vertexShader = 'varying vec3 vBP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBP = position;');
    sh.fragmentShader = 'varying vec3 vBP;\nuniform vec3 uTeam;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    float y = vBP.y, ax = abs(vBP.x);
    float lum = dot(diffuseColor.rgb, vec3(.3, .59, .11)), k = .8 + .25 * lum;
    float shirt = step(.97, y) * step(y, 1.53) * step(ax, .52);
    float vest  = step(1.0, y) * step(y, 1.42) * step(ax, .19);
    float pants = step(.09, y) * step(y, 1.0) * step(ax, .3);
    float shoes = step(y, .1);
    float belt  = step(.96, y) * step(y, 1.03) * step(ax, .21);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .75, .62) * k, shirt);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .15, .08) * k, vest);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .15, .13) * k, pants);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .07, .05), shoes);
    diffuseColor.rgb = mix(diffuseColor.rgb, uTeam, belt);
  }`);
    inject(sh);
  };
  m.customProgramCacheKey = () => 'peasant-clothes';
  mats.set(key, m);
  return m;
}

const SKINS = ['#ffffff', '#f2d6c4', '#d9b49a', '#b88a6a'];
const HATG = { brim: null, crown: null, band: null };

/* height in world units; returns { root, mixer, play(name), tool, gold, log } */
export function makePeasant(THREE, { team = '#4f8fe6', height = 5.6, inject, shadows = true, rand = Math.random }) {
  const root = new THREE.Group();
  const body = SkU.clone(BASE);
  const skin = SKINS[Math.floor(rand() * SKINS.length)];
  let sk = null;
  body.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = shadows; o.frustumCulled = false;
    if (o.isSkinnedMesh && !sk) sk = o;
    if (o.material && o.material.name === 'MI_Superhero_Male') o.material = clothesMat(THREE, o.material, team, skin, inject);
    else if (!o.material.userData.fow) { const m = o.material.clone(); m.onBeforeCompile = inject; m.customProgramCacheKey = () => 'fow1'; m.userData.fow = 1; o.material = m; }
  });
  // hair: beard for most, buzz cut for some
  const hm = rand() < .65 ? HAIR.beard : HAIR.buzz;
  const hair = hm.clone(); hair.bind(sk.skeleton, hm.bindMatrix);
  hair.material = hm.material.clone(); hair.material.color = new THREE.Color(['#3a2a1e', '#5a3e28', '#2a2420', '#7a5a3a'][Math.floor(rand() * 4)]); hair.material.onBeforeCompile = inject;
  hair.castShadow = shadows; hair.frustumCulled = false; sk.parent.add(hair);
  root.add(body);
  body.updateMatrixWorld(true);

  // straw hat on the head bone (placed in rest pose, then attached so it follows the head)
  if (!HATG.brim) {
    HATG.brim = new THREE.CylinderGeometry(.27, .29, .025, 14);
    HATG.crown = new THREE.CylinderGeometry(.1, .135, .13, 12).translate(0, .075, 0);
    HATG.band = new THREE.CylinderGeometry(.137, .137, .03, 12).translate(0, .03, 0);
  }
  const straw = new THREE.MeshStandardMaterial({ color: '#d8b860', roughness: .95, flatShading: true }); straw.onBeforeCompile = inject;
  const bandM = new THREE.MeshStandardMaterial({ color: '#6b4a2a', roughness: .9 }); bandM.onBeforeCompile = inject;
  const hat = new THREE.Group();
  hat.add(new THREE.Mesh(HATG.brim, straw), new THREE.Mesh(HATG.crown, straw), new THREE.Mesh(HATG.band, bandM));
  hat.traverse(o => { if (o.isMesh) o.castShadow = shadows; });
  const head = body.getObjectByName('Head'), hand = body.getObjectByName('hand_r');
  const hp = new THREE.Vector3(); head.getWorldPosition(hp);
  hat.position.set(hp.x, hp.y + .16, hp.z + .01); hat.rotation.x = -.08; body.add(hat); head.attach(hat);

  // tool in the right hand (axe head at the end of the handle)
  const wood = new THREE.MeshStandardMaterial({ color: '#7a5634', roughness: .9 }); wood.onBeforeCompile = inject;
  const steel = new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: .6, roughness: .45 }); steel.onBeforeCompile = inject;
  const tool = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, .75, 6), wood); handle.rotation.x = Math.PI / 2; handle.position.z = .22; tool.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(.03, .16, .13), steel); blade.position.set(0, .06, .55); tool.add(blade);
  const hw = new THREE.Vector3(); hand.getWorldPosition(hw);
  tool.position.copy(hw); body.add(tool); hand.attach(tool); tool.visible = false;

  // carried goods (in world units, on the root so they don't scale with the body)
  const s = height / 1.8;
  body.scale.setScalar(s);
  const gold = new THREE.Mesh(new THREE.DodecahedronGeometry(.42 * s / 3, 0), new THREE.MeshStandardMaterial({ color: '#f2c14e', emissive: '#7a5208', emissiveIntensity: .4, flatShading: true }));
  gold.material.onBeforeCompile = inject; gold.position.set(0, height * .58, height * .1); gold.visible = false; root.add(gold);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 2.2, 7).rotateZ(Math.PI / 2), wood);
  log.position.set(0, height * .78, -height * .06); log.visible = false; root.add(log);

  const mixer = new THREE.AnimationMixer(body);
  const acts = {}; let cur = null;
  for (const n of ['Idle_Loop', 'Jog_Fwd_Loop', 'Walk_Loop', 'Sword_Regular_A', 'Push_Loop']) if (CLIPS[n]) acts[n] = mixer.clipAction(CLIPS[n]);
  function play(name, speed = 1) {
    const a = acts[name]; if (!a || cur === a) { if (a) a.timeScale = speed; return; }
    a.reset(); a.timeScale = speed; a.enabled = true; a.play();
    if (cur) cur.crossFadeTo(a, .18, false);
    cur = a;
  }
  play('Idle_Loop'); mixer.update(rand() * 2);
  return { root, mixer, play, tool, gold, log };
}
