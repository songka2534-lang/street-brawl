/* Glow and atmosphere (Dec 2026)
   - night lights: torches / braziers / lanterns at every finished building (flame colour by race) whose light pools
     really brighten the ground at dusk and night; glowing mushrooms along the forest edges
   - hero auras: a soft ground ring and orbiting motes in the hero's colour
   - spell flashes and celebrations: hero skills, level-ups, finished buildings, trained units and research
     light the ground for a moment; celebrations raise a golden pillar of light with rising sparks
   - atmosphere: drifting cloud shadows, sun shafts at dawn and dusk, morning mist over the river, drifting leaves
   Ground lighting is done in the terrain shader from up to 48 nearby lights, so it costs no extra draw calls. */
const NL = 48;
const RACE = { human: { flame: '#ffb455', light: '#ffa040' }, orc: { flame: '#ff8a30', light: '#ff7020' }, demon: { flame: '#c070ff', light: '#a050ff' }, elf: { flame: '#7fe8ff', light: '#50c8ff' } };
const AURA = { human: '#ffd27a', orc: '#ff8a3a', demon: '#c070ff', elf: '#7fe8ff' };

export function createGlow(THREE, { scene, world, game, fow, camera, renderer, heightAt, waterMask, forestDensity, HALF, mobile, MAP_TYPE }) {
  const rand = (() => { let s = 4211; return () => { s = s * 16807 % 2147483647; return s / 2147483647; }; })();
  const U = { uL: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, 0, 1, 0)) }, uLC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) },
    uNight: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 1 }, uCloudDir: { value: new THREE.Vector2(1, .4) } };

  /* ---------- terrain shader: light pools + cloud shadows (before the fog of war darkens it) ---------- */
  const tm = world.terrain.material;
  tm.onBeforeCompile = sh => {
    fow.inject(sh); Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('uniform float uFowOn;', `uniform float uFowOn;
uniform vec4 uL[${NL}]; uniform vec3 uLC[${NL}]; uniform float uNight, uTime, uCloud; uniform vec2 uCloudDir;
float gH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gH(i), gH(i + vec2(1, 0)), f.x), mix(gH(i + vec2(0, 1)), gH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('gl_FragColor.rgb *= mix(1.0, texture2D(uFow', `{
    vec2 cp = vFowW.xz * .012 + uCloudDir * uTime * .006; float cl = gN(cp) * .6 + gN(cp * 2.1 + 7.3) * .3 + gN(cp * 4.3) * .1;
    gl_FragColor.rgb *= 1.0 - smoothstep(.5, .76, cl) * .34 * uCloud;
    vec3 add = vec3(0.0);
    for (int i = 0; i < ${NL}; i++) { vec4 L = uL[i]; if (L.w <= 0.0) continue; float d = length(vFowW.xz - L.xy) / L.z; if (d >= 1.0) continue; float k = 1.0 - d; add += uLC[i] * (k * k * (3.0 - 2.0 * k)) * L.w; }
    gl_FragColor.rgb = gl_FragColor.rgb * (1.0 + add * .9) + add * .16;
  }
  gl_FragColor.rgb *= mix(1.0, texture2D(uFow`);
  };
  tm.customProgramCacheKey = () => 'fow1glow'; tm.needsUpdate = true;

  /* ---------- soft textures ---------- */
  const radial = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [o, a] of stops) g.addColorStop(o, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
  const softT = radial([[0, 1], [.25, .6], [1, 0]]), ringT = radial([[0, 0], [.55, 0], [.78, .9], [.86, .5], [1, 0]]);
  const rayT = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 64; i++) { const e = Math.sin(i / 63 * Math.PI) ** 2, g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, `rgba(255,255,255,${e})`); g.addColorStop(.7, `rgba(255,255,255,${e * .3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i, 0, 1, 128); } return new THREE.CanvasTexture(c); })();
  const vgrad = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();

  /* ---------- points: flames, hero motes, mist, leaves, celebration sparks (one draw call) ---------- */
  const PMAX = 4000, pos = new Float32Array(PMAX * 3), col = new Float32Array(PMAX * 3), prm = new Float32Array(PMAX * 4);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); pg.setAttribute('aP', new THREE.BufferAttribute(prm, 4));
  pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3000);
  /* aP: size, alpha, kind (0 flame, 1 soft, 2 spark), seed */
  const pm = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 400 }, uTime: U.uTime, uFow: fow.uniforms.uFow, uFowOn: fow.uniforms.uFowOn },
    vertexShader: `attribute vec3 aCol; attribute vec4 aP; uniform float uScale, uTime, uFowOn; uniform sampler2D uFow; varying vec3 vC; varying float vA, vK;
      void main(){ vec3 p = position; float a = aP.y; if (aP.z < .5) { a *= .75 + .25 * sin(uTime * 17.0 + aP.w * 40.0) * sin(uTime * 7.3 + aP.w * 13.0); }
        a *= mix(1.0, smoothstep(.06, .5, texture2D(uFow, (p.xz + 450.0) / 900.0).r), uFowOn);
        vC = aCol; vA = a; vK = aP.z; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = a < .004 ? 0.0 : min(260.0, aP.x * uScale / -mv.z); }`,
    fragmentShader: `varying vec3 vC; varying float vA, vK; void main(){ vec2 uv = gl_PointCoord - .5; float r = length(uv) * 2.0; if (r > 1.0) discard;
      float g = vK < .5 ? exp(-r * r * 5.0) * 1.6 + (1.0 - r) * .2 : vK < 1.5 ? pow(1.0 - r, 2.0) * .6 : exp(-r * r * 9.0) * 1.8;
      if (vK > 1.5) { float cx = max(0.0, 1.0 - abs(uv.x) * 14.0) * max(0.0, 1.0 - abs(uv.y) * 2.2), cy = max(0.0, 1.0 - abs(uv.y) * 14.0) * max(0.0, 1.0 - abs(uv.x) * 2.2); g += (cx + cy); }
      gl_FragColor = vec4(vC * g * vA, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
  let pn = 0; const C = new THREE.Color();
  const P = (x, y, z, c, size, a, kind, seed = 0) => { if (pn >= PMAX || a <= .004) return; const i = pn++; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; C.set(c); col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; prm[i * 4] = size; prm[i * 4 + 1] = a; prm[i * 4 + 2] = kind; prm[i * 4 + 3] = seed; };

  /* ---------- torches ---------- */
  const postGeo = new THREE.CylinderGeometry(.13, .18, 2.6, 6).translate(0, 1.3, 0), bowlGeo = new THREE.CylinderGeometry(.42, .2, .4, 7).translate(0, 2.75, 0);
  const postM = fow.patch(new THREE.MeshStandardMaterial({ color: '#3a2c22', roughness: .8, flatShading: true }));
  const TMAX = 600, posts = new THREE.InstancedMesh(postGeo, postM, TMAX), bowls = new THREE.InstancedMesh(bowlGeo, postM, TMAX);
  for (const m of [posts, bowls]) { m.count = 0; m.castShadow = !mobile; m.frustumCulled = false; scene.add(m); }
  let torches = [], sig = '';
  const M4 = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
  function rebuildTorches() {
    torches = [];
    const me = game.players[0];
    for (const b of game.buildings) {
      if (!b.done || b.dead || b.def.wall) continue;
      const P0 = game.players[b.owner]; if (b.owner !== 0 && !(P0 && me && P0.team === me.team) && !b.seen) continue;
      const race = (P0 && P0.race) || 'human', R = RACE[race] || RACE.human, h = b.size / 2 + 1.4;
      const spots = b.size >= 12 ? [[-1, 1], [1, 1], [-1, -1], [1, -1]] : [[-1, 1], [1, 1]];
      for (const [sx, sz] of spots) { const x = b.x + sx * h, z = b.z + sz * h; torches.push({ x, z, y: heightAt(x, z), flame: R.flame, light: R.light, seed: rand() }); }
    }
    let n = 0; for (const t of torches) { if (n >= TMAX) break; V.set(t.x, t.y, t.z); M4.compose(V, Q, S1); posts.setMatrixAt(n, M4); bowls.setMatrixAt(n, M4); n++; }
    posts.count = bowls.count = n; posts.instanceMatrix.needsUpdate = bowls.instanceMatrix.needsUpdate = true;
  }

  /* ---------- mushrooms along forest edges (glow at night) ---------- */
  const mush = []; const L = HALF - 12;
  for (let k = 0; k < 40000 && mush.length < (mobile ? 160 : 320) * (MAP_TYPE === 'demon' ? 1.7 : 1); k++) { const x = (rand() - .5) * 2 * L, z = (rand() - .5) * 2 * L, d = forestDensity(x, z); if (d < .3 || d > .75 || waterMask(x, z) > .05) continue; mush.push({ x, z, y: heightAt(x, z), c: rand() < .6 ? '#5ff0d0' : rand() < .5 ? '#a07aff' : '#7ab8ff', s: .7 + rand() * .7 }); }
  const capGeo = new THREE.SphereGeometry(.35, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, .45, 0), stemGeo = new THREE.CylinderGeometry(.08, .1, .5, 5).translate(0, .25, 0);
  const capM = fow.patch(new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0, roughness: .6 })), stemM = fow.patch(new THREE.MeshStandardMaterial({ color: '#e8e0cc', roughness: .8 }));
  const caps = new THREE.InstancedMesh(capGeo, capM, mush.length), stems = new THREE.InstancedMesh(stemGeo, stemM, mush.length);
  mush.forEach((m, i) => { V.set(m.x, m.y, m.z); M4.compose(V, Q, new THREE.Vector3(m.s, m.s, m.s)); caps.setMatrixAt(i, M4); stems.setMatrixAt(i, M4); caps.setColorAt(i, C.set(m.c)); });
  for (const m of [caps, stems]) { m.frustumCulled = false; scene.add(m); }

  /* ---------- hero auras ---------- */
  const auraGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), auras = new Map();
  function auraFor(u) {
    let a = auras.get(u); if (a) return a;
    const race = (game.players[u.owner] && game.players[u.owner].race) || 'human', c = AURA[race] || AURA.human;
    const m = new THREE.Mesh(auraGeo, new THREE.MeshBasicMaterial({ map: ringT, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55, fog: false })); m.renderOrder = 3; scene.add(m);
    a = { m, c, seed: rand() * 6 }; auras.set(u, a); return a;
  }

  /* ---------- pillars of light (celebrations) ---------- */
  const pilGeo = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, .5, 0), pillars = [];
  function pillar(x, z, c, h = 26, r = 2.4) {
    const m = new THREE.Mesh(pilGeo, new THREE.MeshBasicMaterial({ map: vgrad, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0, fog: false }));
    const wave = new THREE.Mesh(auraGeo, new THREE.MeshBasicMaterial({ map: ringT, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); wave.position.set(x, heightAt(x, z) + .2, z); wave.renderOrder = 4; scene.add(wave);
    m.position.set(x, heightAt(x, z), z); m.renderOrder = 9; scene.add(m); pillars.push({ m, wave, t: 0, h, r, x, z, c, sparks: Array.from({ length: 40 }, () => ({ a: rand() * 6.28, r: rand() * r * 1.4, v: 6 + rand() * 12, d: rand() * .4 })) });
  }

  /* ---------- transient ground lights (spells, celebrations) ---------- */
  const flashes = [];
  function flash(x, z, c, r = 12, life = .7, k = 1.4) { flashes.push({ x, z, c: new THREE.Color(c), r, life, t: 0, k }); }

  /* ---------- sun shafts (dawn and dusk) ---------- */
  const rayM = new THREE.MeshBasicMaterial({ map: rayT, color: '#ffd9a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, side: THREE.DoubleSide, fog: false });
  const rays = new THREE.Group(); for (let i = 0; i < 7; i++) { const w = 6 + rand() * 10, m = new THREE.Mesh(new THREE.PlaneGeometry(w, 90).translate(0, 45, 0), rayM); m.userData = { ox: (rand() - .5) * 140, oz: (rand() - .5) * 100, ry: rand() * 6.28 }; m.rotation.set(0, m.userData.ry, -.55); rays.add(m); }
  rays.renderOrder = 9; scene.add(rays);

  /* ---------- morning mist over water, drifting leaves ---------- */
  const mist = []; for (let k = 0; k < 60000 && mist.length < (mobile ? 140 : 280); k++) { const x = (rand() - .5) * 2 * L, z = (rand() - .5) * 2 * L; if (waterMask(x, z) < .7) continue; mist.push({ x, z, s: 9 + rand() * 9, seed: rand() * 6 }); }
  const leaves = Array.from({ length: mobile ? 30 : 60 }, () => ({ x: 0, z: 0, y: -99, vx: 0, vz: 0, seed: rand() * 6, c: rand() < .5 ? '#c8e07a' : '#f0c870' }));

  /* ---------- events from the game ---------- */
  const raceCol = o => AURA[(game.players[o] && game.players[o].race) || 'human'];
  const KITC = ['#ff9a3a', '#7fd0ff', '#c08aff', '#9be27a', '#ff5a8a', '#ffd75a'];
  function onFx(type, x, z, o = {}) {
    if (!fow.isVisible(x, z)) return;
    if (type === 'cast') { const cc = o.hex || KITC[o.col || 0] || '#ffd27a'; flash(x, z, cc, 16, .9, 1.8); if (o.tx != null && Math.hypot(o.tx - x, o.tz - z) > 3) flash(o.tx, o.tz, cc, 14, .9, 1.6); }
    else if (type === 'built') { pillar(x, z, '#ffd27a', 30, Math.max(2.5, (o.size || 8) * .3)); flash(x, z, '#ffd27a', 18, 1.6, 1.3); }
    else if (type === 'trained') { pillar(x, z, raceCol(o.owner || 0), 16, 1.3); flash(x, z, raceCol(o.owner || 0), 8, .9, 1.1); }
    else if (type === 'research') { pillar(x, z, '#9fe8ff', 34, 3); flash(x, z, '#9fe8ff', 18, 1.6, 1.3); }
    else if (type === 'vet') { pillar(x, z, '#ffd23a', 7 + o.n * 3, .9); flash(x, z, '#ffd23a', 7, .7, 1.2); }
    else if (type === 'boss' && !o.k) { pillar(x, z, '#b07aff', 70, 9); pillar(x, z, '#ffffff', 50, 4); flash(x, z, '#b07aff', 40, 3, 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; flash(x + Math.cos(a) * 14, z + Math.sin(a) * 14, '#ffd27a', 12, 2.2, 1.4); } }
    else if (type === 'level') { pillar(x, z, '#ffe08a', 40, 2.2); flash(x, z, '#ffe08a', 16, 1.8, 1.6); }
  }

  let acc = 9, T = 0;
  const near = [];
  function update(dt, light, hour, camT) {
    T += dt; U.uTime.value = T; pm.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
    const night = light ? Math.min(1, light.glow * 1.3) : 0; U.uNight.value = night;
    acc += dt; if (acc > 1.3) { acc = 0; let s = ''; for (const b of game.buildings) if (b.done && !b.def.wall) s += b.id + (b.seen || b.owner === 0 ? 'v' : 'h') + ','; if (s !== sig) { sig = s; rebuildTorches(); } }
    pn = 0; const cx = camT.x, cz = camT.z, R2 = 260 * 260;
    /* lights near the camera */
    near.length = 0;
    for (const t of torches) { const dx = t.x - cx, dz = t.z - cz, d2 = dx * dx + dz * dz; if (d2 > R2) continue; near.push({ d2, x: t.x, z: t.z, r: 10, k: night * (.85 + .15 * Math.sin(T * 9 + t.seed * 30)), c: t.light });
      P(t.x, t.y + 3.25 + Math.sin(T * 6 + t.seed * 9) * .05, t.z, t.flame, 1.6, .55 + night * .45, 0, t.seed); P(t.x, t.y + 3.7, t.z, t.flame, .8, .35 + night * .3, 0, t.seed + .5);
      if (night > .2 && ((T * 2 + t.seed * 7) % 1) < .5) { const k = (T * .9 + t.seed * 3) % 1; P(t.x + Math.sin(T + t.seed * 20) * .3, t.y + 3.6 + k * 2.5, t.z, t.flame, .35, (1 - k) * night, 2, t.seed); } }
    for (const m of mush) { const dx = m.x - cx, dz = m.z - cz; if (dx * dx + dz * dz > R2 * .6) continue; if (night > .05) { P(m.x, m.y + .7 * m.s, m.z, m.c, 1.4 * m.s, night * .55, 1, 0); near.push({ d2: dx * dx + dz * dz + 4e4, x: m.x, z: m.z, r: 3.5 * m.s, k: night * .7, c: m.c }); } }
    capM.emissiveIntensity = night * 1.6;
    for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i]; f.t += dt; if (f.t > f.life) { flashes.splice(i, 1); continue; } const k = f.t < .12 ? f.t / .12 : 1 - (f.t - .12) / (f.life - .12); near.push({ d2: -1, x: f.x, z: f.z, r: f.r * (.7 + .3 * k), k: k * f.k, c: f.c }); }
    /* hero auras */
    const seen = new Set();
    for (const u of game.units) {
      if (!u.def.hero || u.dead || u.hidden) continue; if (u.owner !== 0 && !fow.isVisible(u.x, u.z)) continue;
      const a = auraFor(u); seen.add(u); const y = heightAt(u.x, u.z) + .12, pul = 1 + Math.sin(T * 2.4 + a.seed) * .06;
      a.m.visible = true; a.m.position.set(u.x, y, u.z); a.m.scale.set(6.5 * pul, 1, 6.5 * pul); a.m.rotation.y = T * .4; a.m.material.opacity = .45 + night * .25;
      for (let k = 0; k < 7; k++) { const an = T * (.9 + k * .07) + k * .9 + a.seed, rr = 2.2 + Math.sin(T * 1.3 + k) * .4; P(u.x + Math.cos(an) * rr, y + .6 + ((T * .5 + k * .37 + a.seed) % 1) * 4, u.z + Math.sin(an) * rr, a.c, .45, .55 + night * .3, 2, k); }
      near.push({ d2: 0, x: u.x, z: u.z, r: 5, k: .25 + night * .6, c: a.c });
    }
    for (const [u, a] of auras) if (!seen.has(u)) { if (u.dead || !game.units.includes(u)) { scene.remove(a.m); a.m.material.dispose(); auras.delete(u); } else a.m.visible = false; }
    /* pillars */
    for (let i = pillars.length - 1; i >= 0; i--) { const p = pillars[i]; p.t += dt; const L2 = 2.2; if (p.t > L2) { scene.remove(p.m); scene.remove(p.wave); p.m.material.dispose(); p.wave.material.dispose(); pillars.splice(i, 1); continue; }
      const k = p.t < .25 ? p.t / .25 : 1 - (p.t - .25) / (L2 - .25); p.m.scale.set(p.r * (1 + p.t * .25), p.h * Math.min(1, p.t * 3), p.r * (1 + p.t * .25)); p.m.material.opacity = Math.min(1, k * 1.2); { const ws = p.r * (2 + p.t * 9); p.wave.scale.set(ws, 1, ws); p.wave.material.opacity = Math.max(0, 1 - p.t / 1.4); }
      const gy = heightAt(p.x, p.z); for (const s of p.sparks) { const tt = p.t - s.d; if (tt < 0) continue; P(p.x + Math.cos(s.a + tt) * s.r, gy + tt * s.v, p.z + Math.sin(s.a + tt) * s.r, p.c, .9, Math.max(0, 1 - tt / 1.6), 2, s.a); }
      near.push({ d2: -1, x: p.x, z: p.z, r: p.r * 4, k: k * 1.2, c: p.c }); }
    /* mist (dawn), leaves (day) */
    const morning = hour == null ? 0 : Math.max(0, 1 - Math.abs(hour - 6.3) / 2.2), dusk = hour == null ? 0 : Math.max(0, 1 - Math.abs(hour - 18.2) / 1.6);
    if (morning > 0) for (const m of mist) { const dx = m.x - cx, dz = m.z - cz; if (dx * dx + dz * dz > R2) continue; P(m.x + Math.sin(T * .1 + m.seed) * 3, -.2, m.z + Math.cos(T * .08 + m.seed) * 3, '#dfe8f0', m.s, morning * .16, 1, 0); }
    const day = 1 - night;
    for (const l of leaves) { if (l.y < -50 || l.y < heightAt(l.x, l.z)) { l.x = cx + (rand() - .5) * 160; l.z = cz + (rand() - .5) * 120; l.y = heightAt(l.x, l.z) + 14 + rand() * 10; l.vx = 1.5 + rand(); l.vz = .5 + rand() * .5; }
      l.x += (l.vx + Math.sin(T * 1.7 + l.seed) * 1.2) * dt; l.z += (l.vz + Math.cos(T * 1.3 + l.seed) * .8) * dt; l.y -= 1.2 * dt; if (day > .3) P(l.x, l.y, l.z, l.c, .55, day * .55, 1, 0); }
    /* sun shafts */
    const ray = Math.max(morning, dusk) * (1 - night * .5); rayM.opacity = ray * .07; rays.visible = ray > .02; if (rays.visible) { rays.position.set(cx, heightAt(cx, cz), cz); for (const m of rays.children) { m.position.set(m.userData.ox + Math.sin(T * .05 + m.userData.ry) * 6, 0, m.userData.oz); m.rotation.z = hour < 12 ? -.55 : .55; } }
    U.uCloud.value = (1 - night) * .9;
    /* upload the nearest lights */
    near.sort((a, b) => a.d2 - b.d2);
    for (let i = 0; i < NL; i++) { const n = near[i], v = U.uL.value[i]; if (!n || n.k <= .01) { v.w = 0; continue; } v.set(n.x, n.z, n.r, n.k); const c = typeof n.c === 'string' ? C.set(n.c) : n.c; U.uLC.value[i].set(c.r, c.g, c.b); }
    pg.setDrawRange(0, pn); pg.attributes.position.needsUpdate = pg.attributes.aCol.needsUpdate = pg.attributes.aP.needsUpdate = true;
  }
  return { update, onFx, flash, pillar, U };
}
