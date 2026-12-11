/* Combat effects (Dec 2026): blood and debris that fly with gravity, splats that stay on the ground and fade,
   arrows that stick in what they hit. Two instanced meshes (droplets, splats) plus a small pool of stuck arrows.
   kinds: blood (people and beasts), dark (demon / undead flesh), bone (skeletons), stone (golems, giants, stone),
          spark (wisps, magic), wood (buildings, walls) */
const KIND = {
  blood: { drop: ['#8e0d0d', '#6e0808', '#b01818'], splat: '#5e0606', g: 1 },
  dark: { drop: ['#4a0c2a', '#2e0a1e', '#6a1438'], splat: '#2a0618', g: 1 },
  bone: { drop: ['#d8d0bc', '#b8b0a0', '#e8e2d4'], splat: null, g: 1 },
  stone: { drop: ['#9a9488', '#7a756c', '#b4aea2'], splat: null, g: 1.2 },
  spark: { drop: ['#bff4ff', '#7fe0ff', '#ffffff'], splat: null, g: .25 },
  wood: { drop: ['#8a6038', '#6e4a28', '#a8a294'], splat: null, g: 1.3 }
};

export function createGore(THREE, scene, { heightAt, isVisible = () => true, patch = m => m }) {
  const DMAX = 900, SMAX = 260;
  /* droplets / chips */
  const dGeo = new THREE.IcosahedronGeometry(.13, 0);
  const dMat = patch(new THREE.MeshLambertMaterial({ vertexColors: false }));
  const drops = new THREE.InstancedMesh(dGeo, dMat, DMAX); drops.count = 0; drops.frustumCulled = false; drops.castShadow = false; scene.add(drops);
  drops.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DMAX * 3), 3);
  const D = []; for (let i = 0; i < DMAX; i++) D.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, life: 0, g: 1, kind: null });
  let dHead = 0;
  /* ground splats */
  const sTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.beginPath(); for (let a = 0; a < 6.28; a += .35) { const r = 22 + Math.sin(a * 3.7) * 5 + Math.cos(a * 5.3) * 4; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill();
    for (let i = 0; i < 7; i++) { const a = i * .9, r = 24 + (i % 3) * 3; x.beginPath(); x.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 2.5 + (i % 2) * 1.5, 0, 6.28); x.fill(); }
    const t = new THREE.CanvasTexture(c); return t; })();
  const sMat = new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false, opacity: .82, polygonOffset: true, polygonOffsetFactor: -2 });
  const splats = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sMat, SMAX); splats.count = 0; splats.frustumCulled = false; splats.renderOrder = 2; scene.add(splats);
  splats.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(SMAX * 3), 3);
  const S = []; for (let i = 0; i < SMAX; i++) S.push({ on: false, x: 0, y: 0, z: 0, r: 1, rot: 0, age: 0, life: 1, grow: 0 }); let sHead = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();

  function drop(x, y, z, vx, vy, vz, kind, s) {
    const k = KIND[kind] || KIND.blood, di = dHead, d = D[di]; dHead = (dHead + 1) % DMAX;
    Object.assign(d, { on: true, x, y, z, vx, vy, vz, s, life: 2.5, g: k.g, kind });
    C.set(k.drop[(Math.random() * k.drop.length) | 0]); drops.instanceColor.setXYZ(di, C.r, C.g, C.b);
  }
  function splat(x, z, r, kind = 'blood', life = 14) {
    const k = KIND[kind] || KIND.blood; if (!k.splat) return;
    const s = S[sHead], i = sHead; sHead = (sHead + 1) % SMAX;
    Object.assign(s, { on: true, x, y: heightAt(x, z) + .06 + Math.random() * .02, z, r, rot: Math.random() * 6.28, age: 0, life, grow: .25 });
    C.set(k.splat); C.offsetHSL(0, 0, (Math.random() - .5) * .06); splats.instanceColor.setXYZ(i, C.r, C.g, C.b);
  }
  /* a hit: spray away from the attacker, scaled by how hard it landed (0..1) */
  function hit(x, y, z, dx, dz, power, kind = 'blood') {
    if (!isVisible(x, z)) return;
    const k = KIND[kind] || KIND.blood, n = Math.round(4 + power * 14), L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    for (let i = 0; i < n; i++) {
      const sp = 3 + Math.random() * 7 * (kind === 'spark' ? 1.4 : 1), side = (Math.random() - .5) * 1.4;
      drop(x + (Math.random() - .5) * .5, y + (Math.random() - .5) * .8, z + (Math.random() - .5) * .5,
        (ux + -uz * side) * sp + (Math.random() - .5) * 2, 2 + Math.random() * 5, (uz + ux * side) * sp + (Math.random() - .5) * 2, kind, .6 + Math.random() * (kind === 'wood' || kind === 'stone' ? 1.4 : .9));
    }
    if (k.splat && power > .15) splat(x + ux * (1 + Math.random() * 1.5), z + uz * (1 + Math.random() * 1.5), .45 + power * .9, kind);
  }
  function death(x, z, size, kind = 'blood') {
    if (!isVisible(x, z)) return;
    const k = KIND[kind] || KIND.blood;
    if (k.splat) { splat(x, z, size * .6, kind, 30); S[(sHead + SMAX - 1) % SMAX].grow = size * .35; for (let i = 0; i < 2; i++) splat(x + (Math.random() - .5) * size * 1.2, z + (Math.random() - .5) * size * 1.2, size * .28, kind, 26); }
    for (let i = 0; i < 18; i++) drop(x, heightAt(x, z) + 1.2, z, (Math.random() - .5) * 7, 2 + Math.random() * 5, (Math.random() - .5) * 7, kind, .7 + Math.random() * .8);
  }

  /* stuck arrows: a short shaft with fletching, parented to whatever it hit (or the ground) */
  const sticks = [];
  const shaft = new THREE.CylinderGeometry(.04, .04, 1.1, 4).rotateX(Math.PI / 2).translate(0, 0, -.45);
  const flet = new THREE.PlaneGeometry(.26, .32).translate(0, 0, -.9);
  const shaftM = patch(new THREE.MeshLambertMaterial({ color: '#4a3220' })), fletM = patch(new THREE.MeshLambertMaterial({ color: '#e8e2d4', side: THREE.DoubleSide }));
  function makeStick() { const g = new THREE.Group(); g.add(new THREE.Mesh(shaft, shaftM)); const f1 = new THREE.Mesh(flet, fletM); g.add(f1); const f2 = f1.clone(); f2.rotation.z = Math.PI / 2; g.add(f2); return g; }
  function stick(parent, world, dir, life = 4) {
    if (sticks.length > 120) { const o = sticks.shift(); o.g.parent && o.g.parent.remove(o.g); }
    const g = makeStick();
    if (parent) { parent.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(parent.matrixWorld).invert(); const lp = world.clone().applyMatrix4(inv); const ld = world.clone().add(dir).applyMatrix4(inv).sub(lp).normalize();
      const s = new THREE.Vector3(); parent.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), s); g.scale.setScalar(1 / Math.max(.001, s.x));
      g.position.copy(lp); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ld); parent.add(g); }
    else { g.position.copy(world); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()); scene.add(g); }
    sticks.push({ g, t: life });
  }

  function update(dt) {
    let n = 0;
    for (let i = 0; i < DMAX; i++) {
      const d = D[i]; if (!d.on) continue;
      d.life -= dt; d.vy -= 26 * d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const gy = heightAt(d.x, d.z) + .05;
      if (d.y <= gy) { d.y = gy; if (d.kind === 'blood' || d.kind === 'dark') { if (Math.random() < .05) splat(d.x, d.z, .22 + Math.random() * .25, d.kind, 10); d.on = false; continue; } d.vx *= .4; d.vz *= .4; d.vy = Math.abs(d.vy) * .25; if (Math.abs(d.vy) < .8) { d.vy = 0; d.vx = d.vz = 0; } }
      if (d.life <= 0) { d.on = false; continue; }
      const sc = d.s * Math.min(1, d.life * 2);
      P.set(d.x, d.y, d.z); SC.set(sc, sc, sc); M.compose(P, Q.identity(), SC); drops.setMatrixAt(i, M); n = i + 1;
    }
    for (let i = n; i < drops.count; i++) { M.makeScale(0, 0, 0); drops.setMatrixAt(i, M); }
    for (let i = 0; i < n; i++) if (!D[i].on) { M.makeScale(0, 0, 0); drops.setMatrixAt(i, M); }
    drops.count = n; drops.instanceMatrix.needsUpdate = true; drops.instanceColor.needsUpdate = true;
    let m = 0;
    for (let i = 0; i < SMAX; i++) {
      const s = S[i]; if (!s.on) { M.makeScale(0, 0, 0); splats.setMatrixAt(i, M); continue; }
      s.age += dt; if (s.age > s.life) { s.on = false; M.makeScale(0, 0, 0); splats.setMatrixAt(i, M); continue; }
      const grow = s.grow ? Math.min(1, s.age / 3) * s.grow : 0, fade = Math.min(1, (s.life - s.age) / 3), r = (s.r + grow) * (.6 + .4 * Math.min(1, s.age * 8));
      P.set(s.x, s.y, s.z); Q.setFromAxisAngle(Y, s.rot); SC.set(r * 2 * fade, 1, r * 2 * fade); M.compose(P, Q, SC); splats.setMatrixAt(i, M); m = i + 1;
    }
    splats.count = Math.max(m, 0); splats.instanceMatrix.needsUpdate = true; splats.instanceColor.needsUpdate = true;
    for (let i = sticks.length - 1; i >= 0; i--) { const o = sticks[i]; o.t -= dt; if (o.t <= 0 || !o.g.parent) { o.g.parent && o.g.parent.remove(o.g); sticks.splice(i, 1); } }
  }
  return { hit, death, splat, stick, update, drops, splats };
}
