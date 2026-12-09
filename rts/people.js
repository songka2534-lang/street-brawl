/* Realistic-proportion humans (Quaternius Universal Base Characters, CC0), dressed per role:
   peasant (linen shirt, vest, straw hat, axe), footman (mail shirt, team tabard, helmet, sword + shield),
   archer (green tunic, leather jerkin, team hood, bow + quiver). Skeletal animation. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkU from 'three/addons/utils/SkeletonUtils.js';

const DIR = '../assets/3d/';
let BASE = null, BASEF = null, HF = 1.8; const HAIR = {}, CLIPS = {};
const mats = new Map();

export async function loadPeople(THREE) {
  const ld = new GLTFLoader();
  const [m, a, beard, buzz, f, long] = await Promise.all(['char_m', 'anims', 'hair_beard', 'hair_buzzed', 'char_f', 'hair_long'].map(f => ld.loadAsync(DIR + f + '.glb')));
  BASE = m.scene; BASEF = f.scene;
  { const hy = r => { r.updateMatrixWorld(true); const v = new THREE.Vector3(); r.getObjectByName('Head').getWorldPosition(v); return v.y; }; HF = 1.8 * hy(BASEF) / hy(BASE) || 1.8; }
  const names = new Set(); BASE.traverse(o => o.isBone && names.add(o.name));
  for (const clip of a.animations) {
    for (const t of clip.tracks) { const d = t.name.indexOf('.'); let n = t.name.slice(0, d); if (!names.has(n)) { const mm = n.match(/^(.*)_\d+$/); if (mm && names.has(mm[1])) n = mm[1]; } t.name = n + t.name.slice(d); }
    CLIPS[clip.name] = clip;
  }
  const first = r => { let s = null; r.traverse(o => { if (!s && o.isSkinnedMesh) s = o; }); return s; };
  HAIR.beard = first(beard.scene); HAIR.buzz = first(buzz.scene); HAIR.long = first(long.scene);
}

/* outfit = clothes painted onto the body by height (metres, rest pose): [r,g,b] or 'team' */
const OUTFITS = {
  peasant: { shirt: [.8, .75, .62], shirtR: [.97, 1.53, .52], over: [.24, .15, .08], overR: [1.0, 1.42, .19], pants: [.17, .15, .13], belt: 'team' },
  footman: { shirt: [.47, .49, .53], shirtR: [.97, 1.56, .62], over: 'team', overR: [.99, 1.46, .215], pants: [.36, .37, .4], belt: [.18, .12, .07], bulk: 1.07 },
  archer:  { shirt: [.3, .4, .22], shirtR: [.97, 1.53, .52], over: [.38, .25, .13], overR: [.84, 1.43, .205], pants: [.24, .2, .15], belt: [.18, .12, .07], bulk: 0.94 },
  knight:  { shirt: [.62, .64, .68], shirtR: [.97, 1.57, .66], over: 'team', overR: [.99, 1.46, .215], pants: [.56, .58, .62], belt: [.18, .12, .07], bulk: 1.13 },
  priest:  { shirt: [.9, .88, .82], shirtR: [.97, 1.55, .58], over: [.93, .91, .85], overR: [.08, 1.47, .33], pants: [.9, .88, .82], belt: [.85, .66, .22] },
  mage:    { fem: true, shirt: [.36, .2, .52], shirtR: [.97, 1.55, .58], over: [.3, .16, .45], overR: [.08, 1.47, .33], pants: [.3, .16, .45], belt: [.85, .66, .22] },
  paladin: { shirt: [.84, .86, .9], shirtR: [.97, 1.57, .66], over: 'team', overR: [.99, 1.46, .215], pants: [.72, .74, .78], belt: [.85, .66, .22] },
  archmage:{ shirt: [.16, .26, .6], shirtR: [.97, 1.55, .58], over: [.13, .2, .5], overR: [.08, 1.47, .33], pants: [.13, .2, .5], belt: [.85, .66, .22] },
  mking:   { shirt: [.5, .51, .55], shirtR: [.97, 1.57, .66], over: [.42, .27, .14], overR: [.85, 1.4, .25], pants: [.36, .24, .14], belt: [.85, .66, .22] },
  bandit:  { shirt: [.16, .18, .22], shirtR: [.97, 1.53, .52], over: [.3, .19, .09], overR: [.86, 1.43, .205], pants: [.14, .13, .12], belt: [.1, .07, .05] },
  ogre:    { shirt: [.3, .24, .18], shirtR: [9, 9, 0], over: [.34, .23, .13], overR: [.8, 1.06, .32], pants: [.34, .23, .13], belt: [.1, .07, .05] }
};
OUTFITS.banditA = OUTFITS.bandit;
/* orcs, trolls and tauren: skin tint multiplies the base texture; bulk widens the body */
const NOSHIRT = [9, 9, 0];
Object.assign(OUTFITS, {
  peon:       { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.42, .3, .16], overR: [.84, 1.09, .32], pants: [.34, .24, .13], belt: [.2, .13, .07], skin: ['#86b05a', '#7aa452', '#92b866'], bulk: 1.1 },
  grunt:      { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.34, .2, .1], overR: [.8, 1.12, .33], pants: [.26, .2, .14], belt: 'team', skin: ['#7aa452', '#6c9a48', '#86b05a'], bulk: 1.22 },
  headhunter: { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.4, .28, .14], overR: [.84, 1.09, .3], pants: [.3, .22, .14], belt: 'team', skin: ['#6fa0c0', '#7aaccb', '#6494b4'], bulk: .95 },
  shaman:     { shirt: [.42, .3, .18], shirtR: [.97, 1.55, .58], over: [.36, .25, .14], overR: [.08, 1.47, .33], pants: [.36, .25, .14], belt: 'team', skin: ['#86b05a', '#7aa452'], bulk: 1.12 },
  witch:      { shirt: [.2, .3, .16], shirtR: [.97, 1.55, .58], over: [.16, .26, .12], overR: [.08, 1.47, .33], pants: [.16, .26, .12], belt: 'team', skin: ['#6fa0c0', '#7aaccb'], bulk: .95 },
  tauren:     { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.38, .26, .13], overR: [.8, 1.12, .34], pants: [.42, .3, .17], belt: 'team', skin: ['#8a6448', '#7a5a40', '#9a7050'], bulk: 1.45 },
  blademaster:{ shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.55, .14, .1], overR: [.08, 1.1, .34], pants: [.55, .14, .1], belt: [.85, .66, .22], skin: ['#7aa452'], bulk: 1.12 },
  farseer:    { shirt: [.42, .44, .5], shirtR: [.97, 1.55, .58], over: [.34, .36, .42], overR: [.08, 1.47, .33], pants: [.34, .36, .42], belt: 'team', skin: ['#86b05a'], bulk: 1.12 },
  acolyte:    { shirt: [.22, .12, .28], shirtR: [.97, 1.55, .58], over: [.18, .1, .24], overR: [.08, 1.47, .33], pants: [.18, .1, .24], belt: 'team', skin: ['#c8c0d8', '#b8b0c8'] },
  cultist:    { shirt: [.14, .12, .18], shirtR: [.97, 1.53, .52], over: [.26, .14, .3], overR: [.86, 1.43, .205], pants: [.12, .1, .14], belt: [.1, .07, .05], skin: ['#c8c0d8', '#b8b0c8'] },
  abom:       { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.3, .22, .16], overR: [.8, 1.1, .34], pants: [.28, .22, .18], belt: 'team', skin: ['#a8b898', '#9ab08a'], bulk: 1.6 },
  necro:      { shirt: [.1, .08, .12], shirtR: [.97, 1.55, .58], over: [.16, .1, .2], overR: [.08, 1.47, .33], pants: [.16, .1, .2], belt: [.5, .9, .4], skin: ['#b8b4c0'] },
  banshee:    { shirt: [.82, .86, .9], shirtR: [.97, 1.55, .58], over: [.86, .9, .94], overR: [.08, 1.47, .33], pants: [.86, .9, .94], belt: [.6, .7, .9], skin: ['#d8e8f0'] },
  deathknight:{ shirt: [.16, .16, .2], shirtR: [.97, 1.57, .66], over: 'team', overR: [.99, 1.46, .215], pants: [.14, .14, .18], belt: [.5, .7, .9], skin: ['#c8c8d8'] },
  lich:       { shirt: [.24, .34, .55], shirtR: [.97, 1.55, .58], over: [.18, .26, .45], overR: [.08, 1.47, .33], pants: [.18, .26, .45], belt: [.7, .85, 1], skin: ['#b8d8f0'] },
  dreadlord:  { shirt: [.24, .1, .28], shirtR: [.97, 1.57, .66], over: [.16, .06, .2], overR: [.85, 1.4, .25], pants: [.16, .06, .2], belt: 'team', skin: ['#9a6a8a'], bulk: 1.1 },
  wisp:       { shirt: [.2, .4, .4], shirtR: [.97, 1.53, .52], over: [.28, .2, .12], overR: [.86, 1.43, .205], pants: [.14, .14, .2], belt: 'team', skin: ['#a890d0', '#9a80c8', '#b49ad8'] },
  sentinel:   { shirt: [.3, .22, .42], shirtR: [.97, 1.57, .66], over: 'team', overR: [.99, 1.46, .215], pants: [.22, .16, .3], belt: [.8, .8, .9], skin: ['#a890d0', '#9a80c8', '#b49ad8'] },
  earcher:    { shirt: [.2, .36, .3], shirtR: [.97, 1.53, .52], over: [.3, .22, .14], overR: [.84, 1.43, .205], pants: [.16, .2, .18], belt: [.1, .07, .05], skin: ['#a890d0', '#9a80c8', '#b49ad8'] },
  giant:      { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.3, .4, .2], overR: [.8, 1.1, .34], pants: [.3, .36, .22], belt: [.3, .4, .2], skin: ['#9a9488', '#8a8478'], bulk: 1.7 },
  treant:     { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.3, .45, .2], overR: [.8, 1.1, .34], pants: [.36, .26, .16], belt: [.3, .45, .2], skin: ['#7a5a40'], bulk: 1.4 },
  druid:      { shirt: [.36, .3, .18], shirtR: [.97, 1.55, .58], over: [.3, .36, .2], overR: [.08, 1.47, .33], pants: [.3, .36, .2], belt: 'team', skin: ['#a890d0', '#9a80c8', '#b49ad8'], bulk: 1.1 },
  dryad:      { shirt: [.3, .5, .25], shirtR: [.97, 1.53, .52], over: [.4, .55, .3], overR: [.86, 1.43, .205], pants: [.36, .28, .18], belt: 'team', skin: ['#8ab070', '#9ac080'] },
  demonhunter:{ shirt: [.3, .2, .1], shirtR: NOSHIRT, over: [.12, .1, .16], overR: [.08, 1.1, .34], pants: [.12, .1, .16], belt: 'team', skin: ['#a890d0', '#9a80c8', '#b49ad8'], bulk: 1.08 },
  priestess:  { shirt: [.85, .86, .9], shirtR: [.97, 1.57, .66], over: 'team', overR: [.99, 1.46, .215], pants: [.7, .72, .8], belt: [.8, .8, .95], skin: ['#a890d0', '#9a80c8', '#b49ad8'] },
  keeper:     { shirt: [.32, .4, .22], shirtR: [.97, 1.55, .58], over: [.26, .34, .18], overR: [.08, 1.47, .33], pants: [.26, .34, .18], belt: 'team', skin: ['#a890d0', '#9a80c8', '#b49ad8'], bulk: 1.1 },
  chieftain:  { shirt: [.3, .2, .1], shirtR: NOSHIRT, over: 'team', overR: [.8, 1.12, .34], pants: [.42, .3, .17], belt: [.85, .66, .22], skin: ['#7a5a40'], bulk: 1.5 }
});
const vec = (THREE, c, team) => c === 'team' ? team.clone() : new THREE.Color(c[0], c[1], c[2]);

function clothesMat(THREE, orig, role, teamHex, skin, inject) {
  const key = role + teamHex + skin;
  if (mats.has(key)) return mats.get(key);
  const O = OUTFITS[role], team = new THREE.Color(teamHex);
  const m = orig.clone(); m.color = new THREE.Color(skin);
  const U = {
    cShirt: { value: vec(THREE, O.shirt, team) }, rShirt: { value: new THREE.Vector3(...O.shirtR) },
    cOver: { value: vec(THREE, O.over, team) }, rOver: { value: new THREE.Vector3(...O.overR) },
    cPants: { value: vec(THREE, O.pants, team) }, cBelt: { value: vec(THREE, O.belt, team) }
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vBP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBP = position;');
    sh.fragmentShader = 'varying vec3 vBP;\nuniform vec3 cShirt, cOver, cPants, cBelt, rShirt, rOver;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    float y = vBP.y, ax = abs(vBP.x);
    float lum = dot(diffuseColor.rgb, vec3(.3, .59, .11)), k = .8 + .25 * lum;
    float shirt = step(rShirt.x, y) * step(y, rShirt.y) * step(ax, rShirt.z);
    float over  = step(rOver.x, y) * step(y, rOver.y) * step(ax, rOver.z);
    float pants = step(.09, y) * step(y, 1.0) * step(ax, .3);
    float shoes = step(y, .1);
    float belt  = step(.96, y) * step(y, 1.03) * step(ax, .22);
    diffuseColor.rgb = mix(diffuseColor.rgb, cShirt * k, shirt);
    diffuseColor.rgb = mix(diffuseColor.rgb, cPants * k, pants);
    diffuseColor.rgb = mix(diffuseColor.rgb, cOver * k, over);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .07, .05), shoes);
    diffuseColor.rgb = mix(diffuseColor.rgb, cBelt, belt);
  }`);
    inject(sh);
  };
  m.customProgramCacheKey = () => 'clothes-' + role;
  mats.set(key, m);
  return m;
}

const SKINS = ['#ffffff', '#f2d6c4', '#d9b49a', '#b88a6a'];
const G = {};   // shared gear geometry
function gearGeo(THREE) {
  if (G.brim) return;
  G.brim = new THREE.CylinderGeometry(.27, .29, .025, 14);
  G.crown = new THREE.CylinderGeometry(.1, .135, .13, 12).translate(0, .075, 0);
  G.band = new THREE.CylinderGeometry(.137, .137, .03, 12).translate(0, .03, 0);
  G.helm = new THREE.SphereGeometry(.135, 12, 8, 0, Math.PI * 2, 0, Math.PI * .55).scale(1, 1.05, 1.12);
  G.nose = new THREE.BoxGeometry(.025, .12, .02).translate(0, -.02, .16);
  G.rim = new THREE.TorusGeometry(.134, .011, 5, 16).rotateX(Math.PI / 2).scale(1, 1, 1.12);
  G.hood = new THREE.SphereGeometry(.145, 12, 9, 0, Math.PI * 2, 0, Math.PI * .62).scale(1, 1.08, 1.15);
  G.hoodTip = new THREE.ConeGeometry(.09, .2, 8).rotateX(-1.9).translate(0, .02, -.2);
  G.handle = new THREE.CylinderGeometry(.018, .022, .75, 6).rotateX(Math.PI / 2).translate(0, 0, .22);
  G.axe = new THREE.BoxGeometry(.03, .16, .13).translate(0, .06, .55);
  G.blade = new THREE.BoxGeometry(.012, .05, .75).translate(0, 0, .5);
  G.guard = new THREE.BoxGeometry(.03, .16, .03).translate(0, 0, .12);
  G.grip = new THREE.CylinderGeometry(.018, .018, .16, 6).rotateX(Math.PI / 2).translate(0, 0, .04);
  G.shield = new THREE.CylinderGeometry(.27, .27, .03, 18);
  G.boss = new THREE.SphereGeometry(.06, 8, 6).scale(.6, 1, 1);
  G.srim = new THREE.TorusGeometry(.27, .016, 5, 22).rotateX(Math.PI / 2);
  G.bow = new THREE.TorusGeometry(.5, .016, 5, 18, Math.PI * .78).rotateZ(Math.PI / 2 - Math.PI * .39).rotateY(Math.PI / 2);
  G.quiver = new THREE.CylinderGeometry(.065, .055, .5, 8);
  G.fletch = new THREE.ConeGeometry(.02, .08, 4);
  G.face = new THREE.CylinderGeometry(.115, .12, .16, 10, 1, true, -1.2, 2.4).translate(0, -.06, .02);
  G.plume = new THREE.ConeGeometry(.04, .3, 6).translate(0, .26, -.02);
  G.great = new THREE.BoxGeometry(.016, .07, 1.0).translate(0, 0, .62);
  G.staff = new THREE.CylinderGeometry(.02, .025, 1.7, 6).rotateZ(Math.PI / 2);
  G.orb = new THREE.IcosahedronGeometry(.08, 0);
  G.wizHat = new THREE.ConeGeometry(.17, .42, 10).translate(0, .25, 0);
  G.wizBrim = new THREE.CylinderGeometry(.27, .27, .02, 14);
  G.hamH = new THREE.CylinderGeometry(.02, .025, .75, 6).rotateX(Math.PI / 2).translate(0, 0, .3);
  G.hamB = new THREE.BoxGeometry(.13, .13, .24).translate(0, 0, .66);
  G.club = new THREE.CylinderGeometry(.11, .035, 1.0, 7).rotateX(Math.PI / 2).translate(0, 0, .45);
  G.horn = new THREE.ConeGeometry(.04, .2, 6);
  G.crownR = new THREE.CylinderGeometry(.13, .13, .07, 10, 1, true);
  G.tusk = new THREE.ConeGeometry(.012, .06, 5).rotateX(-2.4);
  G.mohawk = new THREE.BoxGeometry(.03, .1, .24).translate(0, .06, -.02);
  G.pad = new THREE.SphereGeometry(.11, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  G.spike = new THREE.ConeGeometry(.025, .12, 5).translate(0, .06, 0);
  G.oaxe = new THREE.BoxGeometry(.02, .26, .2).translate(0, -.08, .66);
  G.spear = new THREE.CylinderGeometry(.012, .012, 1.5, 5).rotateX(Math.PI / 2).translate(0, 0, .3);
  G.spTip = new THREE.ConeGeometry(.03, .14, 5).rotateX(Math.PI / 2).translate(0, 0, 1.1);
  G.bigHorn = new THREE.ConeGeometry(.05, .32, 6);
  G.totem = new THREE.CylinderGeometry(.08, .05, 1.3, 7).rotateX(Math.PI / 2).translate(0, 0, .5);
  G.katana = new THREE.BoxGeometry(.012, .04, 1.0).translate(0, 0, .6);
  G.knot = new THREE.SphereGeometry(.05, 6, 5);
  G.mask = new THREE.BoxGeometry(.2, .12, .05);
  G.skull = new THREE.DodecahedronGeometry(.07, 0);
  // held-at-rest gear (oriented after the idle pose is applied)
  G.bowV = new THREE.TorusGeometry(.52, .017, 5, 22, Math.PI * .8).rotateZ(-Math.PI * .4).translate(-.52, 0, 0).rotateY(-Math.PI / 2);
  G.bowS = new THREE.CylinderGeometry(.004, .004, 1.0, 3).translate(0, 0, -.36);
  G.bowG = new THREE.CylinderGeometry(.026, .026, .13, 6);
  G.shaft = new THREE.CylinderGeometry(.018, .024, 1.62, 7).translate(0, .03, 0);
  G.prong = new THREE.ConeGeometry(.018, .16, 4).translate(0, .08, 0);
  G.ring = new THREE.TorusGeometry(.045, .012, 5, 12).rotateX(Math.PI / 2);
  G.gem = new THREE.OctahedronGeometry(.07, 0).scale(1, 1.5, 1);
  G.skirt = (() => { const g = new THREE.CylinderGeometry(.15, .28, .9, 16, 6, true).translate(0, -.42, 0), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const t = (.03 - a.getY(i)) / .9, x = a.getX(i), z = a.getZ(i), w = 1 + .05 * Math.sin(Math.atan2(z, x) * 7) * t; a.setX(i, x * w * (1 - .12 * (1 - t))); a.setZ(i, z * w * .92); }
    g.computeVertexNormals(); return g; })();
  G.hem = new THREE.TorusGeometry(.28, .014, 4, 24).rotateX(Math.PI / 2).scale(1, 1, .92);
  G.sash = new THREE.CylinderGeometry(.155, .16, .07, 14, 1, true);
  G.cape = (() => { const g = new THREE.PlaneGeometry(.44, 1.0, 6, 10).translate(0, -.5, 0), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const u = a.getX(i) / .22, t = -a.getY(i); a.setX(i, a.getX(i) * (1 + .35 * t)); a.setZ(i, .13 * u * u * (1 - .4 * t) - .1 * t * t - .015 * Math.sin(u * 6) * t); }
    g.computeVertexNormals(); return g; })();
}
let GLOWT = null;
function glowTex(THREE) {
  if (GLOWT) return GLOWT;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  GLOWT = new THREE.CanvasTexture(c); GLOWT.colorSpace = THREE.SRGBColorSpace; return GLOWT;
}

/* role: 'peasant' | 'footman' | 'archer'; height in world units.
   returns { root, mixer, play(name, speed), tool, gold, log, has(name) } */
export function makePerson(THREE, role, { team = '#4f8fe6', height = 5.6, inject, shadows = true, rand = Math.random }) {
  gearGeo(THREE);
  const root = new THREE.Group();
  const fem = !!OUTFITS[role].fem, body = SkU.clone(fem ? BASEF : BASE);
  height *= .97 + rand() * .06;   // a little variety between individuals
  const OS = OUTFITS[role].skin, skin = OS ? OS[Math.floor(rand() * OS.length)] : SKINS[Math.floor(rand() * SKINS.length)];
  const teamC = new THREE.Color(team);
  let sk = null;
  body.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = shadows; o.frustumCulled = false;
    if (o.isSkinnedMesh && !sk) sk = o;
    if (o.material && /^MI_Superhero_(Fe)?[Mm]ale$/.test(o.material.name)) o.material = clothesMat(THREE, o.material, role, team, skin, inject);
    else { const m = o.material.clone(); m.onBeforeCompile = inject; m.customProgramCacheKey = () => 'fow1'; o.material = m; }
  });
  const hm = fem ? HAIR.long : role === 'archmage' || role === 'mking' ? HAIR.beard : ['ogre', 'tauren', 'chieftain', 'headhunter', 'witch', 'blademaster', 'abom', 'lich', 'necro', 'dreadlord', 'deathknight', 'banshee', 'wisp', 'sentinel', 'earcher', 'giant', 'treant', 'druid', 'dryad', 'demonhunter', 'priestess', 'keeper'].includes(role) ? HAIR.buzz : rand() < .65 ? HAIR.beard : HAIR.buzz;
  const hair = hm.clone(); hair.bind(sk.skeleton, hm.bindMatrix);
  hair.material = hm.material.clone(); hair.material.color = new THREE.Color(fem ? ['#2a1a14', '#6a2a1a', '#d8b878'][Math.floor(rand() * 3)] : role === 'archmage' ? '#e8e4dc' : role === 'mking' ? '#a8502a' : role === 'tauren' || role === 'chieftain' ? '#3a2618' : ['wisp', 'sentinel', 'earcher', 'demonhunter', 'priestess', 'keeper', 'druid'].includes(role) ? '#2a8a8a' : role === 'dryad' ? '#4a7a2a' : OS ? '#1a1410' : ['#3a2a1e', '#5a3e28', '#2a2420', '#7a5a3a'][Math.floor(rand() * 4)]); hair.material.onBeforeCompile = inject;
  hair.castShadow = shadows; hair.frustumCulled = false; sk.parent.add(hair);
  root.add(body); body.updateMatrixWorld(true);

  const M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, flatShading: true }, o)); m.onBeforeCompile = inject; return m; };
  const steel = M('#a9b0b8', { metalness: .65, roughness: .4 }), wood = M('#7a5634'), leather = M('#5a3a20'), straw = M('#d8b860', { roughness: .95 }), teamM = M(teamC);
  const mesh = (geo, mat) => { const x = new THREE.Mesh(geo, mat); x.castShadow = shadows; return x; };
  const head = body.getObjectByName('Head'), handR = body.getObjectByName('hand_r'), handL = body.getObjectByName('hand_l'), armL = body.getObjectByName('lowerarm_l'), spine = body.getObjectByName('spine_03');
  const wp = o => { const v = new THREE.Vector3(); o.getWorldPosition(v); return v; };
  const hp = wp(head);
  const onHead = g => { g.position.set(hp.x, hp.y + .16, hp.z + .01); body.add(g); head.attach(g); };
  const holds = [];   // [object, bone, rest orientation (body space), grip offset (body space)] — fixed up once the idle pose is on
  const hold = (o, bone, e, off) => { body.add(o); bone.attach(o); holds.push([o, bone, new THREE.Quaternion().setFromEuler(e), off]); return o; };

  // headgear
  if (role === 'peasant') { const h = new THREE.Group(); h.add(mesh(G.brim, straw), mesh(G.crown, straw), mesh(G.band, leather)); h.rotation.x = -.08; onHead(h); }
  if (role === 'footman') { const h = new THREE.Group(); h.add(mesh(G.helm, steel), mesh(G.nose, steel), mesh(G.rim, steel)); h.position.y = -.07; const w = new THREE.Group(); w.add(h); onHead(w); }
  if (role === 'archer' || role === 'bandit' || role === 'banditA') { const h = new THREE.Group(); h.add(mesh(G.hood, teamM), mesh(G.hoodTip, teamM)); h.position.y = -.08; const w = new THREE.Group(); w.add(h); onHead(w); }
  if (role === 'knight') { const h = new THREE.Group(); h.add(mesh(G.helm, steel), mesh(G.rim, steel), mesh(G.face, steel), mesh(G.plume, teamM)); h.position.y = -.07; const w = new THREE.Group(); w.add(h); onHead(w); }
  const goldM = M('#e0b040', { metalness: .7, roughness: .35 });
  const bone = M('#efe6cf'), hide = M('#6a4a2a');
  if (OS) {
    const h = new THREE.Group();
    const DEM = ['acolyte', 'cultist', 'abom', 'necro', 'banshee', 'deathknight', 'lich', 'dreadlord'].includes(role);
    if (DEM) { if (role === 'acolyte' || role === 'cultist' || role === 'necro' || role === 'banshee') { const hd = mesh(G.hood, role === 'necro' ? M('#151018') : role === 'banshee' ? M('#e8eef4') : teamM); hd.position.y = -.06; h.add(hd); }
      if (role === 'deathknight') { h.add(mesh(G.helm, M('#2a2a32', { metalness: .6, roughness: .4 })), mesh(G.face, M('#2a2a32', { metalness: .6 }))); for (const sx of [-1, 1]) { const hn = mesh(G.horn, bone); hn.position.set(sx * .13, .1, 0); hn.rotation.z = -sx * .9; h.add(hn); } h.position.y = -.07; }
      if (role === 'lich') { const c = mesh(G.crownR, M('#bfe4ff', { metalness: .5 })); c.position.y = .06; h.add(c); for (let i = 0; i < 5; i++) { const sp = mesh(G.spike, M('#bfe4ff')); const a = i / 5 * 6.28; sp.position.set(Math.cos(a) * .12, .09, Math.sin(a) * .12); h.add(sp); } }
      if (role === 'dreadlord') for (const sx of [-1, 1]) { const hn = mesh(G.bigHorn, M('#2a1a20')); hn.scale.setScalar(.7); hn.position.set(sx * .1, .1, -.02); hn.rotation.set(-.5, 0, -sx * .5); h.add(hn); } }
    const ELF = ['wisp', 'sentinel', 'earcher', 'giant', 'treant', 'druid', 'dryad', 'demonhunter', 'priestess', 'keeper'].includes(role);
    if (ELF) { const sk = M(skin);
      if (!['giant', 'treant'].includes(role)) for (const sx of [-1, 1]) { const e = mesh(G.horn, sk); e.scale.set(.5, .9, .5); e.position.set(sx * .1, -.04, -.01); e.rotation.z = -sx * 1.3; h.add(e); }
      if (role === 'earcher' || role === 'wisp') { const hd = mesh(G.hood, teamM); hd.position.y = -.06; h.add(hd); }
      if (role === 'druid' || role === 'keeper') for (const sx of [-1, 1]) { const hn = mesh(G.bigHorn, M('#6a4a30')); hn.scale.setScalar(role === 'keeper' ? 1.2 : .8); hn.position.set(sx * .09, .12, 0); hn.rotation.z = -sx * .4; h.add(hn); }
      if (role === 'priestess') { const c = mesh(G.crownR, M('#e8e8f4', { metalness: .6 })); c.position.y = .05; h.add(c); }
      if (role === 'demonhunter') { const m = mesh(G.mask, M('#1a1418')); m.scale.set(1.05, .45, 1); m.position.set(0, .01, .1); h.add(m); }
      if (role === 'treant') for (let i = 0; i < 4; i++) { const b = mesh(G.bigHorn, M('#5a3a24')); b.scale.setScalar(.6); b.position.set((i - 1.5) * .07, .14, 0); b.rotation.z = (i - 1.5) * .5; h.add(b); }
    }
    if (!['tauren', 'chieftain'].includes(role) && !DEM && !ELF) for (const sx of [-1, 1]) { const t = mesh(G.tusk, bone); t.position.set(sx * .035, -.13, .1); h.add(t); }
    if (role === 'headhunter' || role === 'witch') { const m = mesh(G.mohawk, M(role === 'witch' ? '#d8d8d8' : '#c03020')); h.add(m); }
    if (role === 'witch') { const m = mesh(G.mask, teamM); m.position.set(0, -.04, .12); h.add(m); }
    if (role === 'tauren' || role === 'chieftain') for (const sx of [-1, 1]) { const hn = mesh(G.bigHorn, bone); hn.position.set(sx * .17, .02, 0); hn.rotation.z = -sx * 1.1; h.add(hn); }
    if (role === 'blademaster') { const k = mesh(G.knot, M('#1a1410')); k.position.set(0, .06, -.05); h.add(k); const m = mesh(G.mask, teamM); m.scale.set(1, .5, 1); m.position.set(0, -.02, .11); h.add(m); }
    if (role === 'farseer') { const hd = mesh(G.hood, M('#d8d4cc')); hd.position.y = -.06; h.add(hd); }
    onHead(h);
    if (['grunt', 'chieftain', 'blademaster', 'deathknight', 'dreadlord'].includes(role)) for (const [bn, sx] of [['upperarm_l', 1], ['upperarm_r', -1]]) { const b = body.getObjectByName(bn), p = new THREE.Group(); p.add(mesh(G.pad, role === 'blademaster' ? hide : role === 'dreadlord' ? M('#2a1a30') : role === 'deathknight' ? M('#2a2a32', { metalness: .6 }) : teamM)); for (let i = -1; i <= 1; i++) { const sp = mesh(G.spike, bone); sp.position.set(i * .05, .08, 0); p.add(sp); } const v = wp(b); p.position.set(v.x, v.y + .07, v.z); body.add(p); b.attach(p); }
  }
  if (role === 'paladin') { const h = new THREE.Group(); h.add(mesh(G.helm, goldM), mesh(G.rim, goldM), mesh(G.plume, teamM)); h.position.y = -.07; const w = new THREE.Group(); w.add(h); onHead(w); }
  if (role === 'mking') { const h = new THREE.Group(); h.add(mesh(G.helm, steel), mesh(G.rim, goldM)); for (const sx of [-1, 1]) { const hn = mesh(G.horn, M('#e8e0c8')); hn.position.set(sx * .13, .1, 0); hn.rotation.z = -sx * .9; h.add(hn); } h.position.y = -.07; const w = new THREE.Group(); w.add(h); onHead(w); }
  if (role === 'archmage') { const h = new THREE.Group(); const pm = M('#1e3070'); h.add(mesh(G.wizHat, pm), mesh(G.wizBrim, pm)); h.position.y = -.04; h.rotation.x = -.15; const w = new THREE.Group(); w.add(h); onHead(w); }
  if (role === 'mage') { const h = new THREE.Group(); const pm = M('#4a2a6a'); h.add(mesh(G.wizHat, pm), mesh(G.wizBrim, pm)); h.position.y = -.04; h.rotation.x = -.15; const w = new THREE.Group(); w.add(h); onHead(w); }

  // right hand: axe (peasant) or sword (footman)
  let tool = null;
  if (['peasant', 'footman', 'knight', 'bandit', 'paladin', 'mking', 'ogre', 'peon', 'grunt', 'tauren', 'chieftain', 'blademaster', 'acolyte', 'abom', 'deathknight', 'dreadlord', 'wisp', 'sentinel', 'giant', 'treant', 'demonhunter'].includes(role)) {
    tool = new THREE.Group();
    if (role === 'peasant' || role === 'peon' || role === 'acolyte' || role === 'wisp') tool.add(mesh(G.handle, wood), mesh(G.axe, steel));
    else if (role === 'sentinel' || role === 'demonhunter') tool.add(mesh(G.katana, M('#c8d0e0', { metalness: .7, roughness: .3 })), mesh(G.grip, leather));
    else if (role === 'giant' || role === 'treant') tool.add(mesh(G.totem, M('#5a3a24')));
    else if (role === 'abom') { tool.add(mesh(G.handle, wood), mesh(G.oaxe, steel)); tool.scale.setScalar(1.3); }
    else if (role === 'deathknight') tool.add(mesh(G.great, M('#9ad8ff', { emissive: '#3a7aff', emissiveIntensity: .8 })), mesh(G.guard, steel), mesh(G.grip, leather));
    else if (role === 'dreadlord') tool.add(mesh(G.katana, M('#5a2a6a', { metalness: .6 })), mesh(G.grip, leather));
    else if (role === 'grunt') tool.add(mesh(G.handle, wood), mesh(G.oaxe, steel));
    else if (role === 'tauren' || role === 'chieftain') tool.add(mesh(G.totem, wood));
    else if (role === 'blademaster') tool.add(mesh(G.katana, steel), mesh(G.grip, leather));
    else if (role === 'paladin' || role === 'mking') tool.add(mesh(G.hamH, wood), mesh(G.hamB, role === 'paladin' ? goldM : steel));
    else if (role === 'ogre') tool.add(mesh(G.club, wood));
    else tool.add(mesh(role === 'knight' ? G.great : G.blade, steel), mesh(G.guard, steel), mesh(G.grip, leather));
    tool.position.copy(wp(handR)); body.add(tool); handR.attach(tool);
    if (role === 'footman' || role === 'knight') {   // at rest: blade straight out of the fist, pointing forward and a little up
      const rest = tool.clone(); hold(rest, handR, new THREE.Euler(role === 'knight' ? -1.12 : -1.28, 0, .16, 'ZXY'), new THREE.Vector3(0, -.035, .03));
      tool.visible = false; tool.userData.back = rest;
    }
    if (role === 'peasant' || role === 'peon' || role === 'acolyte' || role === 'wisp') tool.visible = false;
  }
  let hammer = null;   // builder's hammer, shown while building or repairing
  if (role === 'peasant' || role === 'peon' || role === 'acolyte' || role === 'wisp') {
    hammer = new THREE.Group(); const hh = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, .5, 6).rotateX(Math.PI / 2).translate(0, 0, .16), wood);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(.05, .17, .06).translate(0, .02, .42), steel); hammer.add(hh, hb); hammer.traverse(o => { if (o.isMesh) o.castShadow = shadows; });
    hammer.position.copy(wp(handR)); body.add(hammer); handR.attach(hammer); hammer.visible = false;
  }
  // left: shield on the forearm (footman) or bow in the hand (archer)
  if (['priest', 'mage', 'archmage', 'shaman', 'witch', 'farseer', 'necro', 'banshee', 'lich', 'druid', 'keeper'].includes(role)) {
    const oc = { druid: ['#9aff8a', '#2acc3a'], keeper: ['#9aff8a', '#2acc3a'], necro: ['#9aff8a', '#2acc3a'], banshee: ['#e8f4ff', '#9ac8ff'], lich: ['#bfe4ff', '#3a9cff'], mage: ['#c08aff', '#7a3cff'], priest: ['#fff4c0', '#f0c040'], archmage: ['#a8e0ff', '#3a9cff'], shaman: ['#a8d8ff', '#3a9cff'], witch: ['#a8ff9a', '#3acc3a'], farseer: ['#a8e0ff', '#5a8cff'] }[role];
    const st = new THREE.Group(), top = .86, sceptre = role === 'mage';
    st.add(mesh(G.shaft, sceptre ? M('#3a2418') : wood));
    const gemM = M(oc[0], { emissive: oc[1], emissiveIntensity: 1.6, flatShading: true, roughness: .3 });
    if (sceptre) {
      const gold = M('#e0b450', { metalness: .8, roughness: .3 }), r = mesh(G.ring, gold); r.position.y = top; st.add(r);
      for (let i = 0; i < 4; i++) { const p = mesh(G.prong, gold), a = i / 4 * 6.28; p.position.set(Math.cos(a) * .04, top, Math.sin(a) * .04); p.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); st.add(p); }
      const gm = new THREE.Mesh(G.gem, gemM); gm.position.y = top + .12; st.add(gm);
      const r2 = mesh(G.ring, gold); r2.position.y = .12; r2.scale.setScalar(.6); st.add(r2);
    } else { const o = new THREE.Mesh(G.orb, gemM); o.position.y = top + .07; if (role === 'archmage') o.scale.setScalar(1.6); st.add(o); }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(THREE), color: oc[1], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    const gs = sceptre ? .55 : .4; gl.scale.setScalar(gs); gl.position.y = top + (sceptre ? .12 : .07); gl.renderOrder = 2; st.add(gl);
    const ph = rand() * 6; gl.onBeforeRender = () => { const k = 1 + .14 * Math.sin(performance.now() * .004 + ph); gl.scale.setScalar(gs * k); };
    hold(st, handR, new THREE.Euler(.06, 0, .05), new THREE.Vector3(0, -.04, .03)); tool = st;
    if (sceptre) {   // cape over the shoulders, in team colour with a darker lining
      const cp = new THREE.Group(), out = M(teamC, { side: THREE.FrontSide, flatShading: false }), lin = M(new THREE.Color(teamC).multiplyScalar(.45), { side: THREE.BackSide, flatShading: false });
      cp.add(mesh(G.cape, out), mesh(G.cape, lin)); if (fem) cp.scale.set(.86, .96, .9);
      const gold = M('#e0b450', { metalness: .8, roughness: .3 }); for (const sx of [-1, 1]) if (!fem) { const c = mesh(G.orb, gold); c.scale.setScalar(.45); c.position.set(sx * .19, -.01, .1); cp.add(c); }
      hold(cp, spine, new THREE.Euler(.05, 0, 0), new THREE.Vector3(0, fem ? .13 : .17, fem ? -.14 : -.155));
      if (fem) {   // long robe skirt from the waist with a gold hem and sash
        const O = OUTFITS[role], robe = M(new THREE.Color(...O.over), { side: THREE.DoubleSide, flatShading: false }), sk2 = new THREE.Group();
        const h = mesh(G.hem, gold); h.position.y = -.87; const sa = mesh(G.sash, gold); sa.position.y = .0;
        sk2.add(mesh(G.skirt, robe), h, sa); hold(sk2, body.getObjectByName('pelvis'), new THREE.Euler(0, 0, 0), new THREE.Vector3(0, .06, 0));
      }
    }
  }
  if (role === 'footman' || role === 'knight' || role === 'paladin') {
    const s = new THREE.Group(); s.add(mesh(G.shield, teamM), mesh(G.srim, steel)); const b = mesh(G.boss, steel); b.scale.set(1, .6, 1); b.position.y = .02; s.add(b);
    const a = wp(armL); s.position.set(a.x, a.y + .07, a.z);
    body.add(s); armL.attach(s);
  }
  if (role === 'headhunter' || role === 'dryad') {
    const sp = new THREE.Group(); sp.add(mesh(G.spear, wood), mesh(G.spTip, steel)); sp.position.copy(wp(handR)); body.add(sp); handR.attach(sp); tool = sp; sp.visible = false;
    const back = new THREE.Group(); for (let i = 0; i < 3; i++) { const s2 = new THREE.Group(); s2.add(mesh(G.spear, wood), mesh(G.spTip, steel)); s2.position.x = (i - 1) * .05; back.add(s2); } const sp0 = wp(spine); back.position.set(sp0.x, sp0.y - .1, sp0.z - .17); back.rotation.set(-1.2, 0, .3); body.add(back); spine.attach(back); sp.userData.back = back;
  }
  if (role === 'archer' || role === 'banditA' || role === 'cultist' || role === 'earcher' || role === 'priestess') {
    const bow = new THREE.Group(); bow.add(mesh(G.bow, wood));
    const str = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .64, 3), M('#e8e0c8')); str.position.z = -.12; bow.add(str);
    bow.position.copy(wp(handL)); body.add(bow); handL.attach(bow); tool = bow; bow.visible = false;
    const back = new THREE.Group(); back.add(mesh(G.bowV, wood), mesh(G.bowS, M('#e8e0c8')), mesh(G.bowG, leather));
    hold(back, handL, new THREE.Euler(-.12, .5, -.08, 'YXZ'), new THREE.Vector3(.04, -.03, .02));
    bow.userData.back = back;
    const q = new THREE.Group(); q.add(mesh(G.quiver, leather)); for (let i = 0; i < 4; i++) { const f = mesh(G.fletch, M('#e8e4d8')); f.position.set((i % 2 - .5) * .05, .29, (i > 1 ? .02 : -.02)); q.add(f); }
    const sp = wp(spine); q.position.set(sp.x + .08, sp.y - .02, sp.z - .17); q.rotation.z = -.35; body.add(q); spine.attach(q);
  }

  const s = height / (fem ? HF : 1.8), bk = OUTFITS[role].bulk || 1;
  body.scale.set(s * bk, s, s * bk);
  let gold = null, log = null;
  if (role === 'peasant' || role === 'peon' || role === 'acolyte' || role === 'wisp') {
    gold = new THREE.Mesh(new THREE.DodecahedronGeometry(.75, 0), M('#f2c14e', { emissive: '#7a5208', emissiveIntensity: .4 }));
    gold.position.set(0, height * .58, height * .12); gold.visible = false; root.add(gold);
    log = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 2.2, 7).rotateZ(Math.PI / 2), wood);
    log.position.set(0, height * .78, -height * .06); log.visible = false; root.add(log);
  }

  const mixer = new THREE.AnimationMixer(body);
  const acts = {}; let cur = null;
  function play(name, speed = 1, once = false) {
    let a = acts[name]; if (!a && CLIPS[name]) a = acts[name] = mixer.clipAction(CLIPS[name]);
    if (!a) return;
    if (cur === a && !once) { a.timeScale = speed; return; }
    a.reset(); a.timeScale = speed; a.enabled = true; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.play();
    if (cur && cur !== a) cur.crossFadeTo(a, .15, false);
    cur = a;
  }
  play('Idle_Loop'); mixer.update(0); root.updateMatrixWorld(true);
  if (holds.length) {
    const qb = new THREE.Quaternion(), qr = new THREE.Quaternion(), v = new THREE.Vector3();
    root.getWorldQuaternion(qr);
    for (const [o, bone, q, off] of holds) {
      bone.getWorldQuaternion(qb); o.quaternion.copy(qb.invert().multiply(qr.clone().multiply(q)));
      bone.getWorldPosition(v); v.add(off.clone().multiplyScalar(s).applyQuaternion(qr)); o.position.copy(bone.worldToLocal(v));
    }
  }
  mixer.update(rand() * 2);
  return { root, body, mixer, play, tool, hammer, gold, log, has: n => !!CLIPS[n] };
}

export const makePeasant = (THREE, opts) => makePerson(THREE, 'peasant', opts);
