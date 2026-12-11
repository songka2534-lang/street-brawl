/* Rain and thunderstorms (Dec 2026): every few minutes (not in winter, which has snow) a shower rolls in:
   the light dims and greys, rain streaks fall round the camera, drops splash in little rings on the ground and the river,
   and in the heavy part lightning forks down with a flash that lights the whole map, then thunder. */
export function createWeather(THREE, { scene, heightAt, camera, renderer, onThunder = () => {}, onFlash = () => {}, mobile }) {
  const N = mobile ? 700 : 1600, BOX = 110, TOP = 70;
  const pos = new Float32Array(N * 6), drops = [];
  for (let i = 0; i < N; i++) drops.push({ x: (Math.random() - .5) * BOX * 2, y: Math.random() * TOP, z: (Math.random() - .5) * BOX * 2, v: 55 + Math.random() * 25 });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: '#cfe0f0', transparent: true, opacity: 0, depthWrite: false, fog: false });
  const rain = new THREE.LineSegments(g, mat); rain.frustumCulled = false; rain.visible = false; rain.renderOrder = 9; scene.add(rain);
  /* screen veil: a grey-blue wash while it rains, and the white of a lightning flash */
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#3d4a5c,#5b6878);opacity:0;mix-blend-mode:multiply;transition:none';
  const blink = document.createElement('div'); blink.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:#eef4ff;opacity:0';
  (document.getElementById('stage') || document.body).append(veil, blink);
  /* splash rings */
  const ringT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,1)'; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 26, 0, 6.29); x.stroke(); return new THREE.CanvasTexture(c); })();
  const RM = mobile ? 120 : 260, rings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ringT, color: '#dfeaf4', transparent: true, opacity: .5, depthWrite: false, fog: false }), RM);
  rings.count = 0; rings.frustumCulled = false; rings.renderOrder = 3; scene.add(rings);
  const R = Array.from({ length: RM }, () => ({ x: 0, z: 0, y: 0, t: 9 })); let rHead = 0;
  /* lightning bolt: a jagged strip of additive quads */
  const boltM = new THREE.MeshBasicMaterial({ color: '#e6f0ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  let bolt = null, boltT = 0;
  function makeBolt(x, z) {
    if (bolt) { scene.remove(bolt); bolt.geometry.dispose(); }
    const gy = heightAt(x, z), pts = []; let px = x + (Math.random() - .5) * 30, pz = z + (Math.random() - .5) * 30, py = gy + 140;
    while (py > gy) { pts.push([px, py, pz]); py -= 8 + Math.random() * 10; px += (x - px) * .18 + (Math.random() - .5) * 9; pz += (z - pz) * .18 + (Math.random() - .5) * 9; }
    pts.push([x, gy, z]);
    const v = [], w = 1.1;
    for (let i = 0; i < pts.length - 1; i++) { const [a, b, c] = pts[i], [d, e, f] = pts[i + 1]; v.push(a - w, b, c, a + w, b, c, d + w, e, f, a - w, b, c, d + w, e, f, d - w, e, f, a, b, c - w, a, b, c + w, d, e, f + w, a, b, c - w, d, e, f + w, d, e, f - w); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    bolt = new THREE.Mesh(bg, boltM); bolt.frustumCulled = false; bolt.renderOrder = 10; scene.add(bolt); boltT = 0;
  }
  /* schedule */
  let state = 'clear', k = 0, timer = 150 + Math.random() * 150, dur = 0, nextBolt = 6, flashT = 9;
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  function start() { state = 'rain'; dur = 70 + Math.random() * 70; nextBolt = 8 + Math.random() * 8; }
  function update(dt, camT, season, light) {
    /* timeline */
    if (state === 'clear') { timer -= dt; if (timer <= 0 && season !== 'winter') start(); else if (timer <= 0) timer = 120; }
    else { dur -= dt; if (dur <= 0) { state = 'clear'; timer = 180 + Math.random() * 200; } }
    k += ((state === 'rain' ? 1 : 0) - k) * Math.min(1, dt * .35);
    if (k < .01 && state === 'clear') { veil.style.opacity = '0'; blink.style.opacity = '0'; rain.visible = false; rings.count = 0; if (bolt) bolt.visible = false; return 0; }
    rain.visible = true; mat.opacity = .6 * k; veil.style.opacity = (.32 * k).toFixed(3);
    const cx = camT.x, cz = camT.z, wind = 14;
    for (let i = 0; i < N; i++) {
      const d = drops[i]; d.y -= d.v * dt; d.x += wind * dt;
      if (d.y < 0) { d.y += TOP; d.x = (Math.random() - .5) * BOX * 2; d.z = (Math.random() - .5) * BOX * 2;
        if (Math.random() < .2 * k) { const r = R[rHead]; rHead = (rHead + 1) % RM; r.x = cx + d.x; r.z = cz + d.z; r.y = Math.max(heightAt(r.x, r.z), -.45) + .08; r.t = 0; } }
      const x = cx + d.x, z = cz + d.z, y = heightAt(cx, cz) + d.y, j = i * 6;
      pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; pos[j + 3] = x - wind * .3; pos[j + 4] = y + 4.5; pos[j + 5] = z + 1.2;
    }
    g.attributes.position.needsUpdate = true;
    let n = 0; for (let i = 0; i < RM; i++) { const r = R[i]; r.t += dt; if (r.t > .5) continue; const s = .3 + r.t * 2.6; P.set(r.x, r.y, r.z); S.set(s, 1, s); M.compose(P, Q, S); rings.setMatrixAt(n++, M); }
    rings.count = n; rings.instanceMatrix.needsUpdate = true; rings.material.opacity = .5 * k;
    /* lightning in the heavy middle of a shower */
    flashT += dt;
    if (state === 'rain' && k > .7) { nextBolt -= dt; if (nextBolt <= 0) { nextBolt = 5 + Math.random() * 10; const bx = cx + (Math.random() - .5) * 160, bz = cz + (Math.random() - .5) * 110; makeBolt(bx, bz); flashT = 0; onFlash(bx, bz); setTimeout(() => onThunder(bx, bz), 400 + Math.random() * 900); } }
    blink.style.opacity = flashT < .35 ? ((flashT < .07 || (flashT > .13 && flashT < .2)) ? .45 : .1).toFixed(2) : '0';
    if (bolt) { boltT += dt; bolt.visible = boltT < .32; boltM.opacity = boltT < .32 ? (boltT < .06 || (boltT > .12 && boltT < .18) ? 1 : .35) : 0; }
    return k;
  }
  /* call after the sky has set the lights: dims and greys them while it rains, and flashes on lightning */
  function apply(k, { sun, hemi, fog }) {
    if (k < .01 && flashT > .5) return;
    sun.intensity *= 1 - .5 * k; hemi.intensity *= 1 - .3 * k;
    if (fog) { fog.color.lerp(new THREE.Color('#7d8894'), .55 * k); fog.far *= 1 - .22 * k; fog.near *= 1 - .3 * k; }
    if (flashT < .35) { const f = flashT < .07 || (flashT > .13 && flashT < .2) ? 1 : .25; hemi.intensity += 1.6 * f; sun.intensity += 1.2 * f; }
  }
  return { update, apply, start, strike() { nextBolt = 0; }, _full() { k = 1; }, get raining() { return state === 'rain'; } };
}
