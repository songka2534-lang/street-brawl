/* Orc buildings, built from primitives: round log huts with hide roofs, spiked palisades, tusks, bone totems.
   Fits a square footprint of `size`; forward (door) faces +z. Returns a Group with userData.height. */
export function makeOrcBuilding(THREE, kind, size, teamHex, patch = m => m, ghostMat = null) {
  const g = new THREE.Group(), u = size / 20;   // designed on a 20-unit footprint
  const mats = {};
  const M = (c, o = {}) => ghostMat || (mats[c] ||= patch(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .92, flatShading: true }, o))));
  const LOG = '#6b4a2c', DARK = '#3e2a18', HIDE = '#b0875a', HIDE2 = '#8a5a3a', BONE = '#ece2c6', STONE = '#7a746a', EARTH = '#6a5236';
  const add = (geo, c, x, y, z, ry = 0, parent = g) => { const m = new THREE.Mesh(geo, typeof c === 'string' ? M(c) : c); m.position.set(x * u, y * u, z * u); m.rotation.y = ry; m.castShadow = !ghostMat; m.receiveShadow = !ghostMat; parent.add(m); return m; };
  const team = ghostMat || patch(new THREE.MeshStandardMaterial({ color: teamHex, roughness: .8, side: THREE.DoubleSide }));
  const hut = (x, z, r, h, roof = HIDE, roofH = r * 1.1) => {
    add(new THREE.CylinderGeometry(r * u, r * 1.08 * u, h * u, 10), LOG, x, h / 2, z);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; add(new THREE.CylinderGeometry(.22 * u, .22 * u, (h + .4) * u, 5), DARK, x + Math.cos(a) * r * 1.03, h / 2, z + Math.sin(a) * r * 1.03); }
    add(new THREE.ConeGeometry(r * 1.35 * u, roofH * u, 10), roof, x, h + roofH / 2 - .1, z);
    add(new THREE.CylinderGeometry(r * 1.36 * u, r * 1.36 * u, .25 * u, 10), team, x, h + .05, z);
    add(new THREE.ConeGeometry(.35 * u, 1.8 * u, 5), BONE, x, h + roofH + .6, z);
    return h + roofH + 1.2;
  };
  const door = (x, z, h = 3) => { add(new THREE.BoxGeometry(2.2 * u, h * u, .4 * u), DARK, x, h / 2, z); };
  const tusks = (x, z, s = 1, ry = 0) => { for (const sx of [-1, 1]) { const t = add(new THREE.ConeGeometry(.45 * s * u, 4.5 * s * u, 7), BONE, x + sx * 1.6 * s, 2 * s, z); t.rotation.set(-.5, ry, sx * .35); } };
  const spikes = (r, n, h = 2.6, cx = 0, cz = 0, gap = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .1; if (gap && Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < gap) continue; const s = add(new THREE.ConeGeometry(.35 * u, h * u, 5), LOG, cx + Math.cos(a) * r, h / 2, cz + Math.sin(a) * r); s.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); } };
  const banner = (x, z, h = 9) => { add(new THREE.CylinderGeometry(.15 * u, .18 * u, h * u, 5), DARK, x, h / 2, z); const f = add(new THREE.PlaneGeometry(2.4 * u, 3.4 * u), team, x + 1.2, h - 2, z); add(new THREE.ConeGeometry(.3 * u, .8 * u, 5), BONE, x, h + .3, z); return f; };
  const skull = (x, y, z) => { add(new THREE.DodecahedronGeometry(.55 * u, 0), BONE, x, y, z); };
  const totem = (x, z, h = 7) => { add(new THREE.CylinderGeometry(.55 * u, .7 * u, h * u, 7), LOG, x, h / 2, z); for (let k = 1; k < 3; k++) add(new THREE.BoxGeometry(1.6 * u, .9 * u, 1.2 * u), team, x, h * k / 3, z + .3); skull(x, h + .4, z); for (const sx of [-1, 1]) { const w = add(new THREE.BoxGeometry(1.8 * u, .25 * u, .9 * u), BONE, x + sx * 1.2, h - .8, z); w.rotation.z = sx * .4; } };
  let H = 8;
  const K = kind;
  if (K === 'greathall' || K === 'stronghold' || K === 'fortress') {
    if (K === 'fortress') add(new THREE.CylinderGeometry(8.6 * u, 9.2 * u, 1.6 * u, 12), STONE, 0, .8, 0);
    const b = K === 'fortress' ? 1.6 : 0;
    H = hut(0, -1, 6, 5 + b, HIDE, K === 'greathall' ? 6 : 8);
    if (K !== 'greathall') hut(0, -1, 3.6, 9 + b + 2, HIDE2, 4);
    hut(-6.2, 3.5, 2.6, 3.2, HIDE2); hut(6.2, 3.5, 2.6, 3.2, HIDE2);
    door(0, 4.9, 3.6); tusks(0, 6.4, 1.2);
    spikes(9.2, K === 'greathall' ? 18 : 26, K === 'fortress' ? 3.6 : 2.6, 0, 0, .35);
    banner(-4, 7, 9); banner(4, 7, 9);
    if (K === 'fortress') for (const [x, z] of [[-8, -8], [8, -8]]) { add(new THREE.CylinderGeometry(1.4 * u, 1.8 * u, 9 * u, 7), STONE, x, 4.5, z); add(new THREE.ConeGeometry(2.2 * u, 3 * u, 7), HIDE2, x, 10.5, z); }
    H = Math.max(H, K !== 'greathall' ? 19 : 14);
  } else if (K === 'burrow') {
    add(new THREE.SphereGeometry(7.5 * u, 12, 8, 0, 6.28, 0, Math.PI / 2), EARTH, 0, 0, 0);
    add(new THREE.SphereGeometry(5 * u, 10, 6, 0, 6.28, 0, Math.PI / 2), HIDE2, 0, 4.2, 0);
    door(0, 7, 3); spikes(8.6, 12, 3, 0, 0, .4); skull(0, 3.8, 7.3); banner(5, 5, 8); H = 10;
  } else if (K === 'obarracks') {
    add(new THREE.BoxGeometry(16 * u, 5 * u, 10 * u), LOG, 0, 2.5, -1);
    const roof = new THREE.CylinderGeometry(6.4 * u, 6.4 * u, 17 * u, 3, 1); roof.rotateZ(Math.PI / 2); roof.rotateX(Math.PI / 6);
    add(roof, HIDE, 0, 6.8, -1); door(0, 4.1, 3.6); tusks(0, 5.5, 1);
    for (const x of [-7, -3.5, 3.5, 7]) add(new THREE.ConeGeometry(.35 * u, 3 * u, 5), BONE, x, 11, -1);
    banner(-7.5, 6, 10); banner(7.5, 6, 10);
    for (let i = 0; i < 3; i++) { const r = add(new THREE.BoxGeometry(.2 * u, 2.6 * u, .2 * u), DARK, -4 + i * .9, 1.3, 7); r.rotation.z = .2; add(new THREE.BoxGeometry(.9 * u, .5 * u, .1 * u), '#a9b0b8', -4 + i * .9 + .2, 2.4, 7); }
    H = 13;
  } else if (K === 'warmill' || K === 'forge') {
    H = hut(-2, -1, 5, 4.5, K === 'forge' ? HIDE2 : HIDE, 5.5); door(-2, 4, 3);
    if (K === 'warmill') { const w = add(new THREE.CylinderGeometry(3 * u, 3 * u, .4 * u, 14).rotateZ(Math.PI / 2), '#a9b0b8', 5.5, 3.4, 0); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(.6 * u, .6 * u, 5 * u, 6).rotateZ(Math.PI / 2), LOG, 5, .6 + (i % 2) * 1.1, 5 + Math.floor(i / 2) * 1.2); }
    else { add(new THREE.CylinderGeometry(1.2 * u, 1.6 * u, 10 * u, 6), STONE, 4.5, 5, -3); add(new THREE.BoxGeometry(2.2 * u, 1.4 * u, 1.2 * u), '#4a4e54', 5, .7, 5); spikes(7.5, 10, 2.4, 0, 0, .5); }
    banner(6, -6, 8);
  } else if (K === 'otower') {
    for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = add(new THREE.CylinderGeometry(.4 * u, .5 * u, 13 * u, 5), LOG, x, 6.5, z); p.rotation.set(z * -.02, 0, x * .02); }
    add(new THREE.BoxGeometry(6.4 * u, .6 * u, 6.4 * u), DARK, 0, 12, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; add(new THREE.ConeGeometry(.3 * u, 2.4 * u, 5), LOG, Math.cos(a) * 3, 13.4, Math.sin(a) * 3); }
    add(new THREE.ConeGeometry(4.4 * u, 4 * u, 6), HIDE, 0, 16, 0); add(new THREE.ConeGeometry(.3 * u, 1.6 * u, 5), BONE, 0, 18.6, 0); banner(3, 3, 6); H = 19;
  } else if (K === 'oaltar') {
    add(new THREE.CylinderGeometry(6 * u, 6.6 * u, 1 * u, 10), STONE, 0, .5, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; add(new THREE.BoxGeometry(1.2 * u, 5 * u, 1.2 * u), STONE, Math.cos(a) * 5, 3, Math.sin(a) * 5); skull(Math.cos(a) * 5, 6, Math.sin(a) * 5); }
    add(new THREE.CylinderGeometry(1.6 * u, 1 * u, 1.6 * u, 8), '#4a4e54', 0, 1.8, 0);
    add(new THREE.ConeGeometry(1.2 * u, 2.6 * u, 6), ghostMat || new THREE.MeshBasicMaterial({ color: '#ff9a3a' }), 0, 3.6, 0);
    totem(0, -4, 8); H = 9;
  } else if (K === 'voodoo') {
    H = hut(0, -1, 4.6, 4, HIDE2, 6); door(0, 3.5, 3);
    add(new THREE.SphereGeometry(1.4 * u, 8, 6, 0, 6.28, Math.PI / 2, Math.PI / 2), '#2a2a2a', 4.5, 1.4, 4.5);
    add(new THREE.CircleGeometry(1.2 * u, 10).rotateX(-Math.PI / 2), ghostMat || new THREE.MeshBasicMaterial({ color: '#7aff5a' }), 4.5, 1.35, 4.5);
    for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(1 * u, 1.3 * u, .3 * u), team, -3 + i * 2, 3, 4.2);
  } else if (K === 'lodge') {
    H = hut(0, -1, 5.2, 5, HIDE, 6.5); door(0, 4.2, 3.4); totem(-6, 3, 9); totem(6, 3, 9);
  } else if (K === 'siegeworks') {
    for (const [x, z] of [[-6, -5], [6, -5], [-6, 4], [6, 4]]) add(new THREE.CylinderGeometry(.45 * u, .5 * u, 7 * u, 5), LOG, x, 3.5, z);
    const roof = new THREE.CylinderGeometry(7.6 * u, 7.6 * u, 15 * u, 3, 1); roof.rotateZ(Math.PI / 2); roof.rotateX(Math.PI / 6);
    add(roof, HIDE2, 0, 8.6, -.5);
    for (const x of [-3, 3]) add(new THREE.CylinderGeometry(2 * u, 2 * u, .6 * u, 10).rotateZ(Math.PI / 2), DARK, x, 2, 0);
    add(new THREE.BoxGeometry(8 * u, .6 * u, 3 * u), LOG, 0, 2.2, 0); banner(-7, 6, 9); H = 13;
  } else if (K === 'roost') {
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; const p = add(new THREE.CylinderGeometry(.5 * u, .7 * u, 15 * u, 5), LOG, Math.cos(a) * 4, 7.5, Math.sin(a) * 4); p.rotation.set(-Math.sin(a) * .15, 0, Math.cos(a) * .15); }
    add(new THREE.TorusGeometry(4.4 * u, 1.3 * u, 6, 12).rotateX(Math.PI / 2), '#7a6040', 0, 15, 0);
    add(new THREE.SphereGeometry(1 * u, 8, 6), BONE, 1, 15.6, .5); banner(5, 5, 8); hut(-5, 5, 2.4, 3, HIDE2); H = 17;
  } else { H = hut(0, 0, 5, 4); }
  if (!ghostMat) for (const m of g.children) m.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData.height = H * u;
  return g;
}
