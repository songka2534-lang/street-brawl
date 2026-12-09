/* Elf buildings: living trees and ancients with violet-teal canopies, moonwells with glowing water,
   white stone and blue lanterns. Fits a square footprint of `size`; forward faces +z. */
export function makeElfBuilding(THREE, kind, size, teamHex, patch = m => m, ghostMat = null) {
  const g = new THREE.Group(), u = size / 20, mats = {};
  const M = (c, o = {}) => ghostMat || (mats[c] ||= patch(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, flatShading: true }, o))));
  const BARK = '#6a4a3a', BARK2 = '#4e362a', LEAF = '#6a58b0', LEAF2 = '#3e8a86', LEAF3 = '#8a6ad0', STONE = '#d8d4e0';
  const glow = ghostMat || patch(new THREE.MeshStandardMaterial({ color: '#9ae8ff', emissive: '#3ab0ff', emissiveIntensity: 1.4, flatShading: true }));
  const team = ghostMat || patch(new THREE.MeshStandardMaterial({ color: teamHex, roughness: .7, side: THREE.DoubleSide }));
  const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? M(m) : m); o.position.set(x * u, y * u, z * u); o.castShadow = !ghostMat; o.receiveShadow = !ghostMat; parent.add(o); return o; };
  const trunk = (x, z, r, h, lean = 0) => { const t = add(new THREE.CylinderGeometry(r * .6 * u, r * u, h * u, 7), BARK, x, h / 2, z); t.rotation.z = lean;
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .3; const root = add(new THREE.CylinderGeometry(.3 * r * u, .55 * r * u, 2.6 * r * u, 5), BARK2, x + Math.cos(a) * r * 1.1, .7 * r, z + Math.sin(a) * r * 1.1); root.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); } };
  const canopy = (x, y, z, r, c = LEAF) => { add(new THREE.IcosahedronGeometry(r * u, 1), c, x, y, z).scale.y = .75;
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .7; add(new THREE.IcosahedronGeometry(r * .55 * u, 0), i % 2 ? LEAF2 : LEAF3, x + Math.cos(a) * r * .8, y - r * .15, z + Math.sin(a) * r * .8); } };
  const lantern = (x, y, z) => { add(new THREE.OctahedronGeometry(.45 * u, 0), glow, x, y, z); };
  const banner = (x, z, h = 7) => { add(new THREE.CylinderGeometry(.12 * u, .15 * u, h * u, 5), STONE, x, h / 2, z); add(new THREE.PlaneGeometry(1.6 * u, 3 * u), team, x + .8, h - 1.8, z); lantern(x, h + .5, z); };
  const well = (x, z, r) => { add(new THREE.CylinderGeometry(r * u, r * 1.1 * u, 1.2 * u, 12), STONE, x, .6, z); add(new THREE.CircleGeometry(r * .85 * u, 16).rotateX(-Math.PI / 2), glow, x, 1.25, z);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; add(new THREE.ConeGeometry(.3 * u, 2.4 * u, 5), STONE, x + Math.cos(a) * r, 2, z + Math.sin(a) * r); } };
  let H = 12;
  const K = kind;
  if (K === 'treelife' || K === 'treeages' || K === 'treeeternity') {
    const t = K === 'treelife' ? 0 : K === 'treeages' ? 1 : 2, hh = 11 + t * 4;
    trunk(0, -1, 3.4 + t * .4, hh);
    canopy(0, hh + 3, -1, 7 + t, LEAF); canopy(-4, hh - 1, 2, 3.6, LEAF2); canopy(4.5, hh - 1.5, 1, 3.4, LEAF3);
    add(new THREE.TorusGeometry(4 * u, .35 * u, 6, 16).rotateX(Math.PI / 2), team, 0, hh * .45, -1);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; lantern(Math.cos(a) * 7, 3 + (i % 2), Math.sin(a) * 7); }
    if (t >= 1) well(-6.5, 6, 2.2); if (t >= 2) { well(6.5, 6, 2.2); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; add(new THREE.ConeGeometry(.4 * u, 4 * u, 5), STONE, Math.cos(a) * 9, 2, Math.sin(a) * 9); } }
    H = hh + 9 + t;
  } else if (K === 'moonwell') { well(0, 0, 4.5); add(new THREE.CylinderGeometry(.25 * u, .3 * u, 7 * u, 5), STONE, 0, 3.5, -4.6); lantern(0, 7.4, -4.6); banner(4, 4, 6); H = 8;
  } else if (K === 'ancientwar' || K === 'lore' || K === 'wind' || K === 'eshop' || K === 'glaivehall') {
    const s2 = K === 'ancientwar' ? 1.1 : .95, hh = 8 * s2;
    trunk(0, -1, 2.4 * s2, hh);
    for (const sx of [-1, 1]) { const arm = add(new THREE.CylinderGeometry(.5 * u, .8 * u, 6 * u, 5), BARK, sx * 3.2, hh * .7, 0); arm.rotation.z = -sx * .9; }
    add(new THREE.BoxGeometry(2.6 * u, .5 * u, .4 * u), glow, 0, hh * .6, 1.6);
    const lc = { ancientwar: LEAF, lore: LEAF2, wind: LEAF3, eshop: '#c8a040', glaivehall: LEAF2 }[K];
    canopy(0, hh + 3, -1, 5 * s2, lc);
    if (K === 'eshop') for (let i = 0; i < 4; i++) lantern(-3 + i * 2, 2, 4);
    if (K === 'wind') for (const sx of [-1, 1]) { const w = add(new THREE.ConeGeometry(1.6 * u, 6 * u, 3), LEAF3, sx * 5.5, hh + 1, -1); w.rotation.z = sx * 1.3; }
    if (K === 'glaivehall') { add(new THREE.TorusGeometry(2 * u, .3 * u, 4, 3).rotateX(Math.PI / 2), STONE, 5, 1, 4); add(new THREE.BoxGeometry(5 * u, .6 * u, 2 * u), BARK, 5, .6, 4); }
    banner(-5, 5, 6); H = hh + 7;
  } else if (K === 'grove') { trunk(-3, -3, 1.6, 7); canopy(-3, 9, -3, 4, LEAF2); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(.6 * u, .6 * u, 5 * u, 6).rotateZ(Math.PI / 2), BARK, 4, .6 + (i % 2) * 1.1, 3 + Math.floor(i / 2) * 1.2); banner(5, -5, 6); H = 12;
  } else if (K === 'hunterhall') { add(new THREE.CylinderGeometry(6 * u, 6.5 * u, 4 * u, 8), STONE, 0, 2, -1); add(new THREE.ConeGeometry(7 * u, 5 * u, 8), LEAF, 0, 6.5, -1); for (let i = 0; i < 3; i++) lantern(-2 + i * 2, 3, 5.2); trunk(6, 5, .9, 6); canopy(6, 7, 5, 2.4, LEAF2); H = 10;
  } else if (K === 'etower') { trunk(0, 0, 1.8, 11); canopy(0, 13, 0, 3.6, LEAF); for (const sx of [-1, 1]) { const arm = add(new THREE.CylinderGeometry(.35 * u, .5 * u, 4 * u, 5), BARK, sx * 2, 8, 0); arm.rotation.z = -sx * 1; } lantern(0, 7, 1.6); H = 17;
  } else if (K === 'ealtar') { add(new THREE.CylinderGeometry(6 * u, 6.4 * u, 1 * u, 8), STONE, 0, .5, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const p = add(new THREE.CylinderGeometry(.4 * u, .6 * u, 6 * u, 6), STONE, Math.cos(a) * 5, 3.5, Math.sin(a) * 5); lantern(Math.cos(a) * 5, 7, Math.sin(a) * 5); }
    well(0, 0, 2.2); trunk(0, -4, 1, 6); canopy(0, 7, -4, 2.6, LEAF3); H = 10;
  } else { trunk(0, 0, 2, 8); canopy(0, 10, 0, 4); }
  g.userData.height = H * u;
  return g;
}
