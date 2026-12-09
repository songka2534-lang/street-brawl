/* A hawk for the scout: feathered two-part wings that fold at the wrist, fanned tail, hooked beak.
   Mostly glides, flaps now and then, banks into turns. Forward is +z. */

export function makeHawk(THREE, patch = m => m) {
  const g = new THREE.Group();
  const mat = (c, o = {}) => patch(new THREE.MeshStandardMaterial(Object.assign({ color: c, flatShading: true, roughness: .9 }, o)));
  const vmat = patch(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9, side: THREE.DoubleSide }));

  // shape helper: points given as [x, forward]; colours by a function of (x, forward)
  function plate(pts, colorAt, thick = .08) {
    const s = new THREE.Shape(); pts.forEach(([x, f], i) => i ? s.lineTo(x, -f) : s.moveTo(x, -f));
    const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, thick / 2, 0);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { colorAt(p.getX(i), p.getZ(i), p.getY(i), c); col.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.Mesh(geo, vmat);
  }
  const brown = new THREE.Color('#6e4a2a'), dark = new THREE.Color('#2e2118'), cream = new THREE.Color('#e9dcc0'), rust = new THREE.Color('#a4552a');
  // top of the wing brown, feather tips darker, underside pale with barring
  const wingCol = (len) => (x, z, y, c) => {
    const t = Math.min(1, Math.abs(x) / len), back = Math.max(0, -z);
    if (y < 0) { c.copy(cream).lerp(dark, Math.max(0, t - .7) * 1.6); if (Math.sin(back * 9) > .6) c.multiplyScalar(.82); }
    else c.copy(brown).lerp(dark, Math.max(0, t - .45) * 1.3 + back * .18);
  };

  // body
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat('#6e4a2a')); body.scale.set(.75, .62, 1.9); g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat('#eadcbf')); belly.scale.set(.62, .5, 1.55); belly.position.set(0, -.2, .2); g.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.56, 10, 8), mat('#ede3cc')); head.position.set(0, .35, 1.85); head.scale.set(1, .95, 1.1); g.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.57, 10, 8, 0, Math.PI * 2, 0, 1.2), mat('#5a3c22')); cap.position.copy(head.position); cap.rotation.x = -.5; g.add(cap);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.17, .55, 6), mat('#e8b432')); beak.rotation.x = Math.PI / 2 + .45; beak.position.set(0, .22, 2.42); g.add(beak);
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 5), mat('#1a1208', { roughness: .3 })); eye.position.set(s * .33, .48, 2.1); g.add(eye); }

  // tail fan with bands
  const tail = plate([[0, -1.2], [.42, -1.35], [.85, -3.1], [.45, -3.35], [0, -3.4], [-.45, -3.35], [-.85, -3.1], [-.42, -1.35]],
    (x, z, y, c) => { c.copy(rust); if (Math.sin(-z * 7) > .55) c.copy(dark); if (y < 0) c.lerp(cream, .5); }, .07);
  tail.position.y = .05; g.add(tail); g.userData.tail = tail;

  // wings: inner (shoulder -> wrist) and outer (wrist -> finger tips) on separate pivots
  const W = {};
  for (const side of [-1, 1]) {
    const inner = plate([[0, .55], [2.3, .62], [2.3, -.95], [1.2, -1.05], [0, -.95]], wingCol(5.3));
    const outer = plate([[0, .62], [1.4, .55], [2.75, .05], [2.95, -.25], [2.55, -.32], [2.75, -.62], [2.3, -.6], [2.4, -.92], [1.9, -.86], [1.85, -1.08], [1.2, -1.0], [0, -.95]], (x, z, y, c) => wingCol(3)(x + 2.3, z, y, c));
    const shoulder = new THREE.Group(), wrist = new THREE.Group();
    shoulder.position.set(side * .55, .25, .25); wrist.position.x = 2.25;
    shoulder.add(inner); wrist.add(outer); shoulder.add(wrist);
    if (side < 0) shoulder.scale.x = -1;
    g.add(shoulder);
    W[side < 0 ? 'l' : 'r'] = { shoulder, wrist };
  }
  g.userData.wings = W;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* t = time, flap = 0 (glide) .. 1 (hard flapping), bank = roll in radians */
export function animateHawk(h, t, flap, bank = 0) {
  const W = h.userData.wings;
  const beat = Math.sin(t * 9), glide = Math.sin(t * 1.3) * .05;
  const sh = flap * beat * .65 + glide + .06, wr = flap * Math.max(0, -beat) * .55 + .05;
  for (const k of ['l', 'r']) { W[k].shoulder.rotation.z = (k === 'l' ? -1 : 1) * sh; W[k].wrist.rotation.z = (k === 'l' ? -1 : 1) * -wr * .9; }
  h.rotation.z = bank;
  h.userData.tail.rotation.x = Math.sin(t * 2) * .05;
}
