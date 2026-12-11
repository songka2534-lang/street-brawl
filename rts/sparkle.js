/* Sparkles and soft glows: one additive point cloud (a single draw call) animated in the shader.
   - gold mines: twinkling star glints and drifting gold motes
   - boss crystal: big violet halo, star glints and motes rising round it
   - buildings: motes by race (human gold, orc embers, demon red embers, elf teal and violet), a soft halo on halls, towers and magic buildings
   - river: sun glints on the water by day
   - forest: fireflies at dusk and night
   Everything is darkened by the fog of war, so nothing gives away unexplored ground. */

const MODE = { star: 0, rise: 1, fly: 2, halo: 3, glint: 4 };

export function createSparkle(THREE, { scene, fow, game, camera, renderer, heightAt, waterMask, forestDensity, HALF, mobile }) {
  const rand = (() => { let s = 9137; return () => { s = s * 16807 % 2147483647; return s / 2147483647; }; })();
  const col = new THREE.Color();
  /* one particle: x, y, z, r, g, b, phase, mode, size, speed, height */
  const statics = [];
  const push = (arr, x, y, z, c, mode, size, speed = 1, h = 0) => { col.set(c); arr.push(x, y, z, col.r, col.g, col.b, rand(), mode, size, speed, h); };

  /* boss crystal on the island */
  const by = 7;
  push(statics, 0, by, 0, '#a46cff', MODE.halo, 34, .9);
  push(statics, 0, by, 0, '#ffffff', MODE.halo, 7, 1.6);
  for (let i = 0; i < 18; i++) { const a = rand() * 6.28, r = 2.5 + rand() * 4.5; push(statics, Math.cos(a) * r, by - 3 + rand() * 9, Math.sin(a) * r, i % 3 ? '#d9b8ff' : '#ffffff', MODE.star, 2.2 + rand() * 1.6, 1.4 + rand()); }
  for (let i = 0; i < 40; i++) { const a = rand() * 6.28, r = 4 + rand() * 18; push(statics, Math.cos(a) * r, heightAt(Math.cos(a) * r, Math.sin(a) * r) + .4, Math.sin(a) * r, i % 2 ? '#b98cff' : '#7fd8ff', MODE.rise, 1.7 + rand() * .9, .6 + rand() * .6, 10 + rand() * 6); }

  /* sun glints on the river, and fireflies in the woods */
  const L = HALF - 10;
  let glints = 0, flies = 0;
  for (let n = 0; n < 120000 && glints < (mobile ? 700 : 1600); n++) {
    const x = (rand() - .5) * 2 * L, z = (rand() - .5) * 2 * L;
    if (waterMask(x, z) < .85) continue;
    push(statics, x, -.45, z, '#ffffff', MODE.glint, 2 + rand() * 1.6, 1.5 + rand() * 2.5); glints++;
  }
  for (let n = 0; n < 40000 && flies < (mobile ? 450 : 1000); n++) {
    const x = (rand() - .5) * 2 * L, z = (rand() - .5) * 2 * L, d = forestDensity(x, z);
    if (d < .25 || d > .8 || waterMask(x, z) > .05) continue;
    push(statics, x, heightAt(x, z) + 1.5 + rand() * 3, z, rand() < .75 ? '#d8ff7a' : '#fff3a0', MODE.fly, 1.8 + rand() * .8, .7 + rand() * .7); flies++;
  }

  /* things that change: mines run dry, buildings go up and come down */
  const RACE = {
    human: { mote: ['#ffe39a', '#fff6d0'], halo: '#ffd27a', n: 4, speed: .5 },
    orc: { mote: ['#ffae4a', '#ff7a2a'], halo: '#ff9a3a', n: 5, speed: .9 },
    demon: { mote: ['#ff5a3a', '#ff9a4a', '#c04aff'], halo: '#ff4a3a', n: 6, speed: .8 },
    elf: { mote: ['#7ff0ff', '#c9a2ff', '#9affd0'], halo: '#7fd8ff', n: 7, speed: .45 }
  };
  const raceOf = b => b.def.orc ? 'orc' : b.def.demon ? 'demon' : b.def.elf ? 'elf' : 'human';
  const glowy = b => b.def.tier && /hall|keep|castle|tower|altar|sanctum|arcane|temple|well|tree|ancient|ziggurat|spire|crypt|stronghold|fortress|totem|lodge|church|necropolis|citadel|voodoo|lore/i.test(b.kind + ' ' + (b.def.model || ''));
  function dynamics() {
    const a = [];
    for (const m of game.mines) {
      if (m.gold <= 0) continue;
      const y = heightAt(m.x, m.z);
      for (let i = 0; i < 16; i++) { const t = rand() * 6.28, r = 1.5 + rand() * 6; push(a, m.x + Math.cos(t) * r, y + 1.5 + rand() * 6, m.z + Math.sin(t) * r * .8, i % 3 ? '#ffe28a' : '#ffffff', MODE.star, 2.6 + rand() * 2, 1 + rand() * 1.5); }
      for (let i = 0; i < 10; i++) { const t = rand() * 6.28, r = 1 + rand() * 7; push(a, m.x + Math.cos(t) * r, y + 1, m.z + Math.sin(t) * r, '#ffd25a', MODE.rise, 1.5 + rand() * .8, .5 + rand() * .5, 8 + rand() * 4); }
      push(a, m.x, y + 4, m.z, '#ffc94a', MODE.halo, 20, .7);
    }
    const me = game.players[0], team = me ? me.team : 1;
    for (const b of game.buildings) {
      if (!b.done || b.dead || b.hp <= 0 || b.def.wall) continue;
      const P = game.players[b.owner];
      if (b.owner !== 0 && !(P && P.team === team) && !b.seen) continue;
      const R = RACE[raceOf(b)], s = b.def.size || 10, y = heightAt(b.x, b.z), top = s * .55 + 2;
      const n = Math.round(R.n * 2 * Math.min(1.6, s / 12));
      for (let i = 0; i < n; i++) { const t = rand() * 6.28, r = s * (.25 + rand() * .35); push(a, b.x + Math.cos(t) * r, y + 1 + rand() * top * .5, b.z + Math.sin(t) * r, R.mote[i % R.mote.length], MODE.rise, 1.4 + rand() * .8, R.speed * (.7 + rand() * .6), top + 3); }
      if (glowy(b)) { push(a, b.x, y + top * .8, b.z, R.halo, MODE.halo, s * 1.9, .6); for (let i = 0; i < 5; i++) { const t = rand() * 6.28; push(a, b.x + Math.cos(t) * s * .3, y + top * (.6 + rand() * .5), b.z + Math.sin(t) * s * .3, '#ffffff', MODE.star, 2.4 + rand() * 1.5, 1 + rand()); } }
    }
    return a;
  }

  const MAX = 9000, STRIDE = 11;
  const pos = new Float32Array(MAX * 3), colA = new Float32Array(MAX * 3), pA = new Float32Array(MAX * 4), hA = new Float32Array(MAX);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(colA, 3));
  geo.setAttribute('aP', new THREE.BufferAttribute(pA, 4));
  geo.setAttribute('aH', new THREE.BufferAttribute(hA, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2000);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 400 }, uNight: { value: 0 }, uDay: { value: 1 }, uFow: fow.uniforms.uFow, uFowOn: fow.uniforms.uFowOn },
    vertexShader: `
      attribute vec3 aCol; attribute vec4 aP; attribute float aH;
      uniform float uTime, uScale, uNight, uDay, uFowOn; uniform sampler2D uFow;
      varying vec3 vCol; varying float vA, vMode;
      void main(){
        vec3 p = position; float ph = aP.x * 6.2832, mode = aP.y, sp = aP.w, t = uTime * sp + ph, a = 1.0, sz = aP.z;
        if (mode < .5) { float s = max(0.0, sin(t * 1.3)); a = .12 + pow(s, 2.5) * .95; sz *= .45 + a * .75; }
        else if (mode < 1.5) { float h = fract(uTime * sp * .12 + aP.x); p.y += h * aH; p.x += sin(t * 1.7) * .5; p.z += cos(t * 1.3) * .5; a = sin(h * 3.1416) * (.6 + .4 * sin(t * 4.0)); }
        else if (mode < 2.5) { p.x += sin(t * .41) * 2.4 + sin(t * 1.1) * .5; p.z += cos(t * .37) * 2.4; p.y += sin(t * 1.3) * .7; a = uNight * smoothstep(.15, .9, sin(t * 1.6) * .5 + .5); }
        else if (mode < 3.5) { a = (.75 + .25 * sin(t * 1.4)) * (1.0 - uDay * .3); }
        else { float s = max(0.0, sin(t * 1.9)); a = pow(s, 9.0) * uDay; sz *= .5 + a; }
        float f = texture2D(uFow, (p.xz + 450.0) / 900.0).r;
        a *= mix(1.0, smoothstep(.06, .5, f), uFowOn);
        vCol = aCol; vA = a; vMode = mode;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = a < .003 ? 0.0 : min(220.0, sz * uScale / -mv.z);
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA, vMode;
      void main(){
        vec2 uv = gl_PointCoord - .5; float r = length(uv) * 2.0; if (r > 1.0) discard;
        float g;
        if (vMode > 2.5 && vMode < 3.5) g = pow(1.0 - r, 1.6) * 1.05;
        else {
          g = exp(-r * r * 7.0) * 1.8 + pow(1.0 - r, 2.5) * .5;
          if (vMode < .5 || vMode > 3.5) { float cx = max(0.0, 1.0 - abs(uv.x) * 16.0) * max(0.0, 1.0 - abs(uv.y) * 2.1), cy = max(0.0, 1.0 - abs(uv.y) * 16.0) * max(0.0, 1.0 - abs(uv.x) * 2.1); g += (cx + cy) * 1.6; }
        }
        gl_FragColor = vec4(vCol * g * vA, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 7; scene.add(pts);

  function fill(arr, from) {
    const n = Math.min(MAX - from, arr.length / STRIDE);
    for (let i = 0; i < n; i++) { const k = i * STRIDE, j = from + i;
      pos[j * 3] = arr[k]; pos[j * 3 + 1] = arr[k + 1]; pos[j * 3 + 2] = arr[k + 2];
      colA[j * 3] = arr[k + 3]; colA[j * 3 + 1] = arr[k + 4]; colA[j * 3 + 2] = arr[k + 5];
      pA[j * 4] = arr[k + 6]; pA[j * 4 + 1] = arr[k + 7]; pA[j * 4 + 2] = arr[k + 8]; pA[j * 4 + 3] = arr[k + 9]; hA[j] = arr[k + 10]; }
    return from + n;
  }
  const nStatic = fill(statics, 0);
  let sig = '', acc = 9;
  function refresh() {
    let s = ''; for (const m of game.mines) s += m.gold > 0 ? '1' : '0';
    for (const b of game.buildings) s += (b.done && !b.dead && b.hp > 0 ? (b.seen || b.owner === 0 ? 'v' : 'h') : 'x') + b.x + ',';
    if (s === sig) return; sig = s;
    const n = fill(dynamics(), nStatic);
    geo.setDrawRange(0, n);
    for (const a of ['position', 'aCol', 'aP', 'aH']) geo.attributes[a].needsUpdate = true;
  }
  return {
    points: pts,
    update(dt, t, light) {
      acc += dt; if (acc > 1.2) { acc = 0; refresh(); }
      mat.uniforms.uTime.value = t;
      const night = light ? Math.min(1, light.glow * 1.25) : 0;
      mat.uniforms.uNight.value = night; mat.uniforms.uDay.value = 1 - night;
      mat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
    }
  };
}
