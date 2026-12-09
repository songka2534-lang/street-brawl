/* Catapult: wooden frame on four wheels, a throwing arm that whips forward when it fires. Forward is +z. */
export function makeCatapult(THREE, patch, teamHex) {
  const g = new THREE.Group();
  const M = (c, o = {}) => patch(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, flatShading: true }, o)));
  const wood = M('#7a5634'), dark = M('#4a3220'), iron = M('#6a6e74', { metalness: .5, roughness: .5 }), team = M(teamHex);
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  add(new THREE.BoxGeometry(2.6, .45, 4.4), wood, 0, 1.1, 0);
  for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(.3, .3, 4.6), dark, sx * 1.2, 1.4, 0); const a = add(new THREE.BoxGeometry(.28, 2.6, .28), dark, sx * 1.05, 2.4, -.6); a.rotation.x = .25; }
  add(new THREE.BoxGeometry(2.4, .3, .3), dark, 0, 3.55, -.95);
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = add(new THREE.CylinderGeometry(.75, .75, .3, 10).rotateZ(Math.PI / 2), dark, sx * 1.45, .75, sz * 1.5); add(new THREE.CylinderGeometry(.2, .2, .34, 6).rotateZ(Math.PI / 2), iron, 0, 0, 0, w); wheels.push(w); }
  const pivot = new THREE.Group(); pivot.position.set(0, 1.5, .2); g.add(pivot);
  const arm = add(new THREE.BoxGeometry(.32, .32, 4.2), wood, 0, 0, -1.9, pivot);
  const cup = add(new THREE.CylinderGeometry(.45, .3, .35, 8), dark, 0, .2, -3.9, pivot);
  const rock = add(new THREE.DodecahedronGeometry(.32, 0), M('#8a8478'), 0, .45, -3.9, pivot);
  pivot.rotation.x = -.15;
  const flag = add(new THREE.BoxGeometry(.05, .7, .9), team, 0, 2.1, 2.1); add(new THREE.CylinderGeometry(.04, .04, 1.6, 5), dark, 0, 1.9, 2.55);
  g.userData = { pivot, wheels, rock, fire: 0, flag };
  return g;
}
/* moving: wheel roll; fire: 0..1 after a shot */
export function animateCatapult(c, dt, moving, speed) {
  const u = c.userData;
  if (moving) for (const w of u.wheels) w.rotation.x += speed * dt / .75;
  if (u.fire > 0) { u.fire = Math.max(0, u.fire - dt * .9); const k = u.fire; u.pivot.rotation.x = -.15 + (k > .7 ? (1 - k) / .3 * 2.2 : k / .7 * 2.2); u.rock.visible = k < .2; }
}
