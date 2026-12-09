/* Demon (undead legion) buildings from primitives: black stone, bone ribs, spires and glowing violet crystals.
   Fits a square footprint of `size`; forward faces +z. Returns a Group with userData.height. */
export function makeDemonBuilding(THREE, kind, size, teamHex, patch = m => m, ghostMat = null) {
  const g = new THREE.Group(), u = size / 20, mats = {};
  const M = (c, o = {}) => ghostMat || (mats[c] ||= patch(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, flatShading: true }, o))));
  const STONE = '#3c3744', STONE2 = '#565061', BONE = '#ddd4c0', METAL = '#2a2a30';
  const glow = ghostMat || patch(new THREE.MeshStandardMaterial({ color: '#c9a2ff', emissive: '#7a3cff', emissiveIntensity: 1.5, flatShading: true }));
  const green = ghostMat || patch(new THREE.MeshStandardMaterial({ color: '#9aff8a', emissive: '#2acc3a', emissiveIntensity: 1.3, flatShading: true }));
  const team = ghostMat || patch(new THREE.MeshStandardMaterial({ color: teamHex, roughness: .7, side: THREE.DoubleSide }));
  const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? M(m) : m); o.position.set(x * u, y * u, z * u); o.castShadow = !ghostMat; o.receiveShadow = !ghostMat; parent.add(o); return o; };
  const spire = (x, z, r, h, cap = glow) => { add(new THREE.CylinderGeometry(r * .35 * u, r * u, h * u, 6), STONE, x, h / 2, z); add(new THREE.CylinderGeometry(r * 1.1 * u, r * 1.2 * u, .6 * u, 6), team, x, h * .35, z); add(new THREE.OctahedronGeometry(r * .7 * u, 0), cap, x, h + r * .6, z).scale.y = 1.6; };
  const rib = (x, z, r, ry, n = 5) => { for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * u, .32 * u, 5, 10, Math.PI), M(BONE)); t.position.set(x * u, 0, (z + (i - (n - 1) / 2) * 1.6) * u); t.rotation.y = ry; t.castShadow = !ghostMat; g.add(t); } };
  const tomb = (x, z, s = 1) => { add(new THREE.BoxGeometry(1.2 * s * u, 2 * s * u, .4 * s * u), STONE2, x, s, z); add(new THREE.CylinderGeometry(.6 * s * u, .6 * s * u, .4 * s * u, 8, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), STONE2, x, 2 * s, z); };
  const steps = (n, r0, h) => { for (let i = 0; i < n; i++) add(new THREE.BoxGeometry((r0 - i * r0 / (n + 1)) * 2 * u, h * u, (r0 - i * r0 / (n + 1)) * 2 * u), i % 2 ? STONE2 : STONE, 0, h * (i + .5), 0); return n * h; };
  let H = 10;
  const K = kind;
  if (K === 'necropolis' || K === 'halls' || K === 'citadel') {
    const t = K === 'necropolis' ? 0 : K === 'halls' ? 1 : 2;
    add(new THREE.CylinderGeometry(8.5 * u, 9.2 * u, 1.4 * u, 8), STONE2, 0, .7, 0);
    spire(0, -1, 3.6 + t * .6, 13 + t * 4);
    for (const [x, z] of [[-6, -6], [6, -6], [-6, 5], [6, 5]]) spire(x, z, 1.4 + t * .3, 7 + t * 2);
    rib(0, 6, 3.4, 0, 2);
    add(new THREE.BoxGeometry(3 * u, 4 * u, .6 * u), METAL, 0, 2, 7.4);
    if (t >= 1) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const b = add(new THREE.ConeGeometry(.4 * u, 3.4 * u, 5), BONE, Math.cos(a) * 8.6, 2.6, Math.sin(a) * 8.6); b.rotation.set(Math.sin(a) * -.4, 0, Math.cos(a) * .4); }
    if (t === 2) { add(new THREE.TorusGeometry(5 * u, .5 * u, 6, 16).rotateX(Math.PI / 2), glow, 0, 9, -1); }
    H = 17 + t * 5;
  } else if (K === 'ziggurat') {
    H = steps(3, 4.6, 2) + 1; add(new THREE.OctahedronGeometry(1.4 * u, 0), glow, 0, H + 1, 0).scale.y = 1.6; for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.8 * u, 3 * u, .8 * u), team, sx * 3.6, 1.5, 3.6); H += 3;
  } else if (K === 'crypt') {
    add(new THREE.SphereGeometry(7 * u, 10, 6, 0, 6.28, 0, Math.PI / 2), STONE, 0, 0, -1);
    rib(0, 4, 4, 0, 3); add(new THREE.BoxGeometry(4 * u, 4 * u, 1 * u), METAL, 0, 2, 6);
    for (const x of [-7, 7]) spire(x, 4, 1.2, 7); add(new THREE.BoxGeometry(2.2 * u, 2.8 * u, .2 * u), team, 0, 6.4, 4.3); H = 9;
  } else if (K === 'graveyard') {
    for (let i = 0; i < 9; i++) tomb(-6 + (i % 3) * 5, -5 + Math.floor(i / 3) * 5, .9 + (i * 37 % 5) / 10);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; add(new THREE.ConeGeometry(.25 * u, 3 * u, 4), METAL, Math.cos(a) * 9, 1.5, Math.sin(a) * 9); }
    spire(7, -7, 1.4, 8); add(new THREE.BoxGeometry(2 * u, 2.6 * u, .2 * u), team, 7, 5, -5.6); H = 9;
  } else if (K === 'dforge') {
    add(new THREE.BoxGeometry(12 * u, 5 * u, 9 * u), STONE, -1, 2.5, -1); spire(4, -4, 1.6, 12, green); add(new THREE.BoxGeometry(2.4 * u, 1.4 * u, 1.2 * u), METAL, -4, .7, 5.5); add(new THREE.BoxGeometry(3 * u, 1 * u, 3 * u), green, -1, 5.3, -1); H = 13;
  } else if (K === 'dtower') {
    spire(0, 0, 2.6, 15); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28; const b = add(new THREE.ConeGeometry(.5 * u, 6 * u, 5), BONE, Math.cos(a) * 2.4, 4, Math.sin(a) * 2.4); b.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); } H = 18;
  } else if (K === 'daltar') {
    add(new THREE.CylinderGeometry(6 * u, 6.6 * u, 1.2 * u, 6), STONE2, 0, .6, 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; spire(Math.cos(a) * 5, Math.sin(a) * 5, .9, 6); }
    add(new THREE.DodecahedronGeometry(1.6 * u, 0), BONE, 0, 2.6, 0); add(new THREE.OctahedronGeometry(1.4 * u, 0), glow, 0, 6, 0).scale.y = 1.8; H = 9;
  } else if (K === 'tomb') {
    add(new THREE.BoxGeometry(9 * u, 5 * u, 8 * u), STONE2, 0, 2.5, -1); add(new THREE.ConeGeometry(6.8 * u, 4 * u, 4).rotateY(Math.PI / 4), STONE, 0, 7, -1);
    for (const x of [-3.5, 3.5]) add(new THREE.CylinderGeometry(.5 * u, .6 * u, 5 * u, 6), BONE, x, 2.5, 3.4); add(new THREE.BoxGeometry(2 * u, 3 * u, .3 * u), team, 0, 1.5, 3.2); H = 9;
  } else if (K === 'temple') {
    H = steps(2, 6, 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; add(new THREE.CylinderGeometry(.6 * u, .7 * u, 7 * u, 6), STONE2, Math.cos(a) * 4, H + 3.5, Math.sin(a) * 4); }
    add(new THREE.CylinderGeometry(5 * u, 5 * u, .8 * u, 6), STONE, 0, H + 7.4, 0); add(new THREE.OctahedronGeometry(1.6 * u, 0), green, 0, H + 3.5, 0); add(new THREE.BoxGeometry(2.4 * u, 3 * u, .2 * u), team, 0, H + 3, 4.5); H += 9;
  } else if (K === 'slaughter') {
    add(new THREE.BoxGeometry(13 * u, 6 * u, 10 * u), STONE, 0, 3, -1); add(new THREE.BoxGeometry(14 * u, .8 * u, 11 * u), METAL, 0, 6.4, -1);
    for (let i = 0; i < 4; i++) { add(new THREE.CylinderGeometry(.08 * u, .08 * u, 3 * u, 4), METAL, -4.5 + i * 3, 5, 4.6); add(new THREE.CapsuleGeometry(.6 * u, 1.4 * u, 3, 6), '#8a3a3a', -4.5 + i * 3, 3, 4.6); }
    spire(5.5, -5, 1.2, 10, green); H = 11;
  } else if (K === 'boneyard') {
    add(new THREE.CylinderGeometry(8 * u, 8.6 * u, 1 * u, 8), STONE2, 0, .5, 0); rib(0, 0, 6, Math.PI / 2, 6);
    add(new THREE.DodecahedronGeometry(2.2 * u, 0), BONE, 0, 2, -7.5); for (const sx of [-1, 1]) { const h2 = add(new THREE.ConeGeometry(.5 * u, 3 * u, 5), BONE, sx * 1.6, 4, -7.5); h2.rotation.z = -sx * .6; }
    spire(7, 6, 1.2, 8); H = 10;
  } else { spire(0, 0, 3, 10); }
  g.userData.height = H * u;
  return g;
}
