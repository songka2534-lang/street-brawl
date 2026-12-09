/* Life around buildings: a trampled-earth patch under each one, KayKit props (barrels, crates, flags, lumber...)
   in the margin of the footprint, and chimney smoke. Front of a building faces +z. */
import { scaled } from './assets.js?v=16';

const K = 8;                       // prop scale so a barrel comes up to a peasant's waist
const FIT = .9;                   // building model fills 84% of its footprint, props use the margin
export const BUILDING_FIT = FIT;

/* [prop, x, z, rotY, scale]  x/z in footprint half-sizes (±1 = edge) */
const SETS = {
  hall: [['flag_T', -.86, .9, 0], ['flag_T', .86, .9, 0], ['barrel', -.93, .55, 0], ['barrel', -.86, .66, 1], ['crate_A_big', .92, .58, .3], ['crate_A_small', .86, .7, .9], ['sack', .95, .43, 0],
    ['wheelbarrow', .55, .96, 2.2], ['resource_lumber', -.93, -.25, 1.57], ['resource_stone', .93, -.3, 0], ['pallet', -.6, -.95, 0]],
  house: [['barrel', .88, .75, 0], ['bucket_water', .7, .9, 0, .9], ['crate_A_small', -.85, .82, .4], ['ladder', -.94, .1, 1.57]],
  barracks: [['weaponrack', -.9, .55, 1.57], ['target', .9, .7, -.6], ['bucket_arrows', .82, .9, 0], ['flag_T', -.86, .92, 0], ['crate_long_A', -.5, -.94, 0]],
  lumber: [['resource_lumber', -.9, .65, 1.57], ['resource_lumber', -.9, .2, 1.57], ['wheelbarrow', .7, .9, 2.6], ['crate_long_A', .9, -.2, 1.57]],
  smith: [['resource_stone', -.9, .6, 0], ['barrel', .9, .7, 0], ['weaponrack', .92, .1, -1.57], ['crate_B_big', -.85, -.6, .4]],
  tower: [['crate_A_small', .85, .85, .3], ['barrel', -.85, .85, 0]],
  altar: [['flag_T', -.85, .9, 0], ['flag_T', .85, .9, 0], ['flag_T', -.85, -.9, 0], ['flag_T', .85, -.9, 0]],
  shop: [['crate_open', -.88, .78, .3], ['sack', -.7, .92, 0], ['barrel', .9, .78, 0], ['crate_A_big', .88, .55, .8], ['wheelbarrow', .2, .97, 1.4]]
};
SETS.ohall = SETS.hall.filter(p => p[0] !== 'flag_T'); SETS.osmith = SETS.smith;
const SMOKE = { osmith: [.22, .95, -.15], hall: [.25, .78, -.2], house: [.2, .95, -.15], smith: [-.2, .9, -.2] };   // chimney spot: x, height fraction, z

let dirtTex = null, smokeTex = null;
function textures(THREE) {
  if (dirtTex) return;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(112,92,62,.85)'); g.addColorStop(.62, 'rgba(112,92,62,.6)'); g.addColorStop(1, 'rgba(112,92,62,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${70 + Math.random() * 60},${60 + Math.random() * 40},${40 + Math.random() * 30},${Math.random() * .35})`; const a = Math.random() * 6.28, r = Math.random() * 55; x.fillRect(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2, 2); }
  dirtTex = new THREE.CanvasTexture(c); dirtTex.colorSpace = THREE.SRGBColorSpace;
  const s = document.createElement('canvas'); s.width = s.height = 64; const y = s.getContext('2d');
  const h = y.createRadialGradient(32, 32, 2, 32, 32, 32); h.addColorStop(0, 'rgba(225,225,225,.95)'); h.addColorStop(1, 'rgba(235,235,235,0)');
  y.fillStyle = h; y.fillRect(0, 0, 64, 64);
  smokeTex = new THREE.CanvasTexture(s);
}

/* returns { group, smoke } — add group to the scene; call tickSmoke(smoke, dt) every frame */
export function decorate(THREE, { kind, size, height, team = 'blue', patch = m => m }) {
  textures(THREE);
  const grp = new THREE.Group(), half = size / 2;
  const patchMat = patch(new THREE.MeshStandardMaterial({ map: dirtTex, transparent: true, depthWrite: false, roughness: 1 }));
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.45, size * 1.45).rotateX(-Math.PI / 2), patchMat);
  dirt.position.y = .08; dirt.rotation.y = Math.random() * 6.28; dirt.renderOrder = 1; dirt.receiveShadow = true; grp.add(dirt);
  const ORCK = { treelife: 'ohall', treeages: 'ohall', treeeternity: 'ohall', moonwell: 'tower', ancientwar: 'barracks', grove: 'lumber', hunterhall: 'tower', etower: 'tower', ealtar: 'tower', eshop: 'shop', lore: 'tower', glaivehall: 'lumber', wind: 'tower', necropolis: 'ohall', halls: 'ohall', citadel: 'ohall', ziggurat: 'tower', crypt: 'barracks', graveyard: 'tower', dforge: 'tower', dtower: 'tower', daltar: 'tower', tomb: 'shop', temple: 'tower', slaughter: 'lumber', boneyard: 'tower', greathall: 'ohall', stronghold: 'ohall', fortress: 'ohall', burrow: 'tower', obarracks: 'barracks', warmill: 'lumber', forge: 'osmith', otower: 'tower', oaltar: 'tower', voodoo: 'shop', lodge: 'tower', siegeworks: 'lumber', roost: 'tower' };
  const k2 = ORCK[kind] || { keep: 'hall', castle: 'hall', cannon: 'tower', arcane: 'tower', guard: 'tower' }[kind] || kind;
  for (const [name, fx, fz, ry, sc = 1] of SETS[k2] || []) {
    const path = 'props/' + (name === 'flag_T' ? 'flag_' + team : name);
    const m = scaled(THREE, path, K * sc * (name === 'flag_T' ? 2.4 : 1));
    m.position.set(fx * half, 0, fz * half); m.rotation.y = ry; grp.add(m);
  }
  let smoke = null;
  if (SMOKE[k2]) {
    const [sx, sh, sz] = SMOKE[k2];
    smoke = { origin: new THREE.Vector3(sx * half, height * sh, sz * half), puffs: [] };
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#cfcfcf', transparent: true, depthWrite: false, opacity: 0 }));
      sp.userData.t = i / 6 * 3; grp.add(sp); smoke.puffs.push(sp);
    }
  }
  return { group: grp, smoke };
}

export function tickSmoke(smoke, dt, wind = .8) {
  if (!smoke) return;
  for (const p of smoke.puffs) {
    p.userData.t += dt; const t = p.userData.t % 3, k = t / 3;
    p.position.set(smoke.origin.x + k * 3 * wind, smoke.origin.y + t * 2.6, smoke.origin.z - k * 1.5);
    p.scale.setScalar(1.2 + k * 3.8); p.material.opacity = (k < .15 ? k / .15 : 1 - k) * .75;
  }
}
