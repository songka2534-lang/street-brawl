/* Asni Wars — boss auras and special-attack effects (Dec 2026). One themed boss per map:
   storm  = forest storm dragon: a dark thundercloud wheel over it, lightning forking to the ground, violet sparks
   sea    = island leviathan: a turning whirlpool round it, spray and bubbles, tidal-wave rings
   titan  = canyon stone titan: boulders orbiting, dust, glowing lava cracks on the ground, quake rings and rock spikes
   fire   = volcano fire dragon: a ring of flame, thick embers and smoke, meteors falling from the sky
   frost  = snow frost dragon: a blizzard tornado, ice crystals round it, frost mist, a freezing breath
   Purely visual: runs the same for host and guest from the boss unit and the 'bossAtk' / 'bossMet' / 'boss' fx events. */
export function createBossFx(THREE, { scene, heightAt, glow, theme, mobile }) {
  const TH = {
    storm: { c1: '#b88aff', c2: '#6a3cff', light: '#9a6aff', mote: ['#d8c0ff', '#9a6aff', '#ffffff'] },
    sea: { c1: '#7af0ff', c2: '#1a9ab8', light: '#3ad0e8', mote: ['#c8fbff', '#7ae0f0', '#ffffff'] },
    titan: { c1: '#ffb36a', c2: '#ff5a10', light: '#ff7a2a', mote: ['#ffcf8a', '#ff8a3a', '#b8a088'] },
    fire: { c1: '#ffcf5a', c2: '#ff3a0a', light: '#ff5a1a', mote: ['#ffe08a', '#ff8a2a', '#ff4a10'] },
    rune: { c1: '#eafff0', c2: '#30ff70', light: '#4aff7a', mote: ['#e0ffe8', '#7dffa0', '#ffffff', '#c8b0ff'] },
    frost: { c1: '#e8faff', c2: '#6ac8ff', light: '#8adcff', mote: ['#ffffff', '#c8f0ff', '#8adcff'] }
  }[theme] || null;
  if (!TH) return { update() { }, onFx() { } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), gy = (x, z) => Math.max(heightAt(x, z), -.45);
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

  /* ---------- particles: one additive (glow) and one normal-blended (smoke, cloud, dust) system ---------- */
  function pSystem(N, additive) {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N), al = new Float32Array(N);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(al, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uMap: { value: soft }, uScale: { value: innerHeight * .5 } },
      vertexShader: 'attribute float aSize; attribute float aAlpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uScale; void main(){ vC = color; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D uMap; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vC, t.a * vA); if (gl_FragColor.a < .01) discard; }' });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = additive ? 7 : 6; scene.add(pts);
    const P = Array.from({ length: N }, () => ({ life: 0 })); let head = 0;
    return {
      emit(o) { const p = P[head]; head = (head + 1) % N; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, size: 1, grow: 0, a: 1, life: 1, max: 1, spin: 0, cx: 0, cz: 0, orbit: 0, c: null }, o); p.max = p.life; if (!p.c) p.c = new THREE.Color('#fff'); },
      update(dt) {
        for (let i = 0; i < N; i++) { const p = P[i], k = i * 3;
          if (p.life <= 0) { al[i] = 0; continue; }
          p.life -= dt; const t = 1 - p.life / p.max;
          if (p.orbit) { const dx = p.x - p.cx, dz = p.z - p.cz, a = p.orbit * dt, c = Math.cos(a), s = Math.sin(a); p.x = p.cx + dx * c - dz * s; p.z = p.cz + dx * s + dz * c; }
          p.vy -= p.g * dt; const dr = Math.max(0, 1 - p.drag * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z; col[k] = p.c.r; col[k + 1] = p.c.g; col[k + 2] = p.c.b;
          sz[i] = p.size * (1 + p.grow * t); al[i] = p.a * Math.min(1, t * 6) * (1 - t) * (1 - t * .2); }
        for (const n of ['position', 'color', 'aSize', 'aAlpha']) g.attributes[n].needsUpdate = true;
      }
    };
  }
  const GL = pSystem(mobile ? 900 : 2200, true), SM = pSystem(mobile ? 260 : 600, false);
  const C = s => new THREE.Color(s), MOTE = TH.mote.map(C), C1 = C(TH.c1), C2 = C(TH.c2);
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];

  /* ---------- jagged bolts (lightning, also used as ice cracks) ---------- */
  const bolts = [];
  function bolt(a, b, color, w = .5, life = .3, jag = 3) {
    const n = Math.max(4, Math.round(a.distanceTo(b) / 4)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); if (i && i < n) { p.x += rnd(-jag, jag); p.y += rnd(-jag, jag) * .5; p.z += rnd(-jag, jag); } pts.push(p); }
    const v = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1]; v.push(p.x - w, p.y, p.z, p.x + w, p.y, p.z, q.x + w, q.y, q.z, p.x - w, p.y, p.z, q.x + w, q.y, q.z, q.x - w, q.y, q.z, p.x, p.y, p.z - w, p.x, p.y, p.z + w, q.x, q.y, q.z + w, p.x, p.y, p.z - w, q.x, q.y, q.z + w, q.x, q.y, q.z - w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.frustumCulled = false; m.renderOrder = 8; scene.add(m); bolts.push({ m, t: 0, life });
  }

  /* ---------- ground decal: whirlpool / flame ring / frost ring / lava cracks / storm sigil, slowly turning ---------- */
  const decalTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256);
    x.globalCompositeOperation = 'lighter';
    if (theme === 'sea') { for (let a = 0; a < 7; a++) { x.rotate(Math.PI * 2 / 7); x.beginPath(); for (let r = 20; r < 250; r += 4) { const t = r / 250, ang = t * 4.2; x.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); } x.strokeStyle = 'rgba(180,250,255,.55)'; x.lineWidth = 16; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 4; x.stroke(); } }
    else if (theme === 'fire') { for (let i = 0; i < 3; i++) { const g = x.createRadialGradient(0, 0, 150 + i * 30, 0, 0, 250); g.addColorStop(0, 'rgba(255,80,10,0)'); g.addColorStop(.5, 'rgba(255,120,20,.5)'); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 250, 0, 7); x.fill(); } for (let a = 0; a < 40; a++) { x.rotate(Math.PI * 2 / 40); x.fillStyle = 'rgba(255,190,60,.5)'; x.beginPath(); x.moveTo(190, -8); x.quadraticCurveTo(250, 0, 190, 8); x.fill(); } }
    else if (theme === 'frost') { for (let a = 0; a < 6; a++) { x.rotate(Math.PI / 3); x.strokeStyle = 'rgba(220,250,255,.75)'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(240, 0); for (let k = 60; k < 240; k += 50) { x.moveTo(k, 0); x.lineTo(k + 34, 30); x.moveTo(k, 0); x.lineTo(k + 34, -30); } x.stroke(); } x.strokeStyle = 'rgba(160,230,255,.6)'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 238, 0, 7); x.stroke(); }
    else if (theme === 'titan') { x.strokeStyle = 'rgba(255,120,30,.9)'; x.lineCap = 'round'; for (let a = 0; a < 14; a++) { let px = 0, py = 0, ang = a / 14 * 6.28 + Math.random() * .3; x.lineWidth = 10; x.beginPath(); x.moveTo(20 * Math.cos(ang), 20 * Math.sin(ang)); for (let r = 40; r < 250; r += 26) { ang += (Math.random() - .5) * .5; px = Math.cos(ang) * r; py = Math.sin(ang) * r; x.lineTo(px, py); } x.stroke(); } }
    else if (theme === 'rune') {   /* white rune circle: rings, a hexagram, and a band of glyphs */
      x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 5; for (const r of [244, 226, 150, 132]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
      x.lineWidth = 4; for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i <= 3; i++) { const a = k * Math.PI / 3 + i * Math.PI * 2 / 3 - Math.PI / 2; x.lineTo(Math.cos(a) * 226, Math.sin(a) * 226); } x.stroke(); }
      x.font = 'bold 22px serif'; x.fillStyle = 'rgba(255,255,255,.95)'; x.textAlign = 'center'; x.textBaseline = 'middle'; const G = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
      for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; x.save(); x.rotate(a); x.translate(0, -235); x.fillText(G[i % G.length], 0, 0); x.restore(); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2; x.beginPath(); x.arc(Math.cos(a) * 141, Math.sin(a) * 141, 16, 0, 7); x.stroke(); } }
    else { x.strokeStyle = 'rgba(200,170,255,.8)'; x.lineWidth = 6; for (const r of [120, 200, 240]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } for (let a = 0; a < 8; a++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(120, 0); x.lineTo(200, 30); x.lineTo(240, 0); x.lineTo(200, -30); x.closePath(); x.stroke(); } }
    const t = new THREE.CanvasTexture(c); return t; })();
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: decalTex, color: theme === 'rune' ? '#ffffff' : TH.c1, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  decal.renderOrder = 3; scene.add(decal);
  /* titan: boulders orbiting; frost: ice crystals standing round the boss */
  const orb = [];
  if (theme === 'titan') { const mat = new THREE.MeshStandardMaterial({ color: '#8a8070', roughness: .9, flatShading: true, emissive: '#ff4a10', emissiveIntensity: .25 }); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.8, 1.9), 0), mat); m.castShadow = true; scene.add(m); orb.push({ m, a: i / 12 * 6.28, r: rnd(11, 16), h: rnd(3, 11), sp: rnd(.25, .5), bob: rnd(0, 6) }); } }
  if (theme === 'rune') { const mat = new THREE.MeshStandardMaterial({ color: '#c8ffd8', roughness: .2, emissive: '#30ff70', emissiveIntensity: 1.6, transparent: true, opacity: .9, flatShading: true }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(rnd(.9, 1.5), 0), mat); m.scale.y = 1.8; scene.add(m); orb.push({ m, a: i / 8 * 6.28, r: rnd(13, 17), h: rnd(6, 12), sp: .35, bob: rnd(0, 6) }); } }
  if (theme === 'frost') { const mat = new THREE.MeshStandardMaterial({ color: '#cdf2ff', roughness: .15, metalness: .1, transparent: true, opacity: .85, emissive: '#5ab8ff', emissiveIntensity: .45, flatShading: true }); for (let i = 0; i < 16; i++) { const h = rnd(3, 8), m = new THREE.Mesh(new THREE.ConeGeometry(rnd(.7, 1.3), h, 5), mat); scene.add(m); orb.push({ m, a: i / 16 * 6.28 + rnd(-.1, .1), r: rnd(13, 17), h, tilt: rnd(-.35, .35), fixed: true }); } }

  let boss = null, lightT = 0, boltT = 1, T = 0, deadFade = 0;
  const bp = new THREE.Vector3();
  function update(dt, units) {
    T += dt;
    if (!boss || boss.dead || !units.includes(boss)) { boss = units.find(u => u.def.boss && !u.dead) || null; }
    const vis = !!boss && boss.mesh.visible;
    decal.visible = vis; for (const o of orb) o.m.visible = vis;
    GL.update(dt); SM.update(dt);
    for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.t += dt; b.m.material.opacity = b.t < b.life ? (b.t < .05 || (b.t > .1 && b.t < .16) ? 1 : .45) * (1 - b.t / b.life) : 0; if (b.t > b.life) { scene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); bolts.splice(i, 1); } }
    if (!vis) return;
    const body = boss.mesh.children[0]; (body || boss.mesh).getWorldPosition(bp);
    const x = bp.x, z = bp.z, g = gy(boss.x, boss.z), top = bp.y + (theme === 'sea' ? 14 : theme === 'titan' ? 10 : 6);
    const R = theme === 'titan' ? 30 : 34;
    decal.position.set(boss.x, g + .25, boss.z); decal.scale.set(R * 1.15, 1, R * 1.15); decal.rotation.y = T * (theme === 'sea' ? .7 : theme === 'frost' ? -.12 : theme === 'rune' ? .1 : .18) * (theme === 'titan' ? 0 : 1);
    decal.material.opacity = theme === 'titan' ? .55 + .35 * Math.sin(T * 2.2) : .65 + .2 * Math.sin(T * 1.7);
    /* steady coloured ground light, pulsing */
    lightT -= dt; if (lightT <= 0 && glow) { lightT = .45; try { glow.flash(boss.x, boss.z, TH.light, 30 + 6 * Math.sin(T), .9, .55); } catch (e) { } }
    const E = mobile ? .45 : 1, n = k => Math.random() < k * dt * E * 60 ? 1 : 0;
    if (theme === 'storm') {
      /* thundercloud wheel turning over the dragon */
      for (let i = 0; i < n(1.2); i++) { const a = rnd(0, 6.28), r = rnd(6, 22); SM.emit({ x: boss.x + Math.cos(a) * r, y: g + 30 + rnd(-2, 3), z: boss.z + Math.sin(a) * r, cx: boss.x, cz: boss.z, orbit: .5, size: rnd(9, 16), grow: .4, a: .5, life: rnd(2.5, 4), c: C(pick(['#3a2f58', '#4a3c70', '#2a2240'])) }); }
      for (let i = 0; i < n(2.2); i++) { const a = rnd(0, 6.28), r = rnd(2, 12); GL.emit({ x: x + Math.cos(a) * r, y: bp.y + rnd(-2, 4), z: z + Math.sin(a) * r, vx: rnd(-1, 1), vy: rnd(1, 4), vz: rnd(-1, 1), size: rnd(.5, 1.2), life: rnd(.8, 1.6), c: pick(MOTE) }); }
      boltT -= dt; if (boltT <= 0) { boltT = rnd(.6, 1.6); const a = rnd(0, 6.28), r = rnd(4, 24), tx = boss.x + Math.cos(a) * r, tz = boss.z + Math.sin(a) * r; bolt(V(boss.x + rnd(-10, 10), g + 30, boss.z + rnd(-10, 10)), V(tx, gy(tx, tz), tz), '#d8c4ff', .45, .32, 3.5); for (let k = 0; k < 10; k++) GL.emit({ x: tx, y: gy(tx, tz) + .5, z: tz, vx: rnd(-8, 8), vy: rnd(3, 9), vz: rnd(-8, 8), g: 18, size: rnd(.4, .8), life: rnd(.3, .6), c: pick(MOTE) }); if (glow) glow.flash(tx, tz, '#b08aff', 16, .35, 1.2); }
    } else if (theme === 'sea') {
      for (let i = 0; i < n(3); i++) { const a = rnd(0, 6.28), r = rnd(8, 26); GL.emit({ x: boss.x + Math.cos(a) * r, y: g + .4, z: boss.z + Math.sin(a) * r, cx: boss.x, cz: boss.z, orbit: 1.1, vy: rnd(.5, 2.5), size: rnd(.6, 1.4), life: rnd(1, 2), c: pick(MOTE) }); }
      for (let i = 0; i < n(1); i++) { const a = rnd(0, 6.28), r = rnd(4, 14); SM.emit({ x: boss.x + Math.cos(a) * r, y: g + rnd(1, 4), z: boss.z + Math.sin(a) * r, vy: rnd(3, 7), g: 4, size: rnd(4, 8), grow: .8, a: .35, life: rnd(1, 1.8), c: C('#e8fbff') }); }
      for (let i = 0; i < n(.6); i++) GL.emit({ x: x + rnd(-3, 3), y: bp.y + rnd(2, 10), z: z + rnd(-3, 3), vx: rnd(-4, 4), vy: rnd(2, 6), vz: rnd(-4, 4), g: 12, size: rnd(.4, .9), life: rnd(.6, 1.1), c: C('#ffffff') });
    } else if (theme === 'titan') {
      for (const o of orb) { o.a += o.sp * dt; o.m.position.set(boss.x + Math.cos(o.a) * o.r, g + o.h + Math.sin(T * 1.3 + o.bob) * 1.2, boss.z + Math.sin(o.a) * o.r); o.m.rotation.x += dt * .7; o.m.rotation.y += dt * .5; if (Math.random() < dt * .8) SM.emit({ x: o.m.position.x, y: o.m.position.y - 1, z: o.m.position.z, vy: -2, size: rnd(2, 4), grow: 1, a: .3, life: 1.2, c: C('#a89880') }); }
      for (let i = 0; i < n(1.4); i++) { const a = rnd(0, 6.28), r = rnd(3, 22); GL.emit({ x: boss.x + Math.cos(a) * r, y: g + .3, z: boss.z + Math.sin(a) * r, vy: rnd(1.5, 4), size: rnd(.4, .9), life: rnd(.8, 1.5), c: pick(MOTE) }); }
      for (let i = 0; i < n(.5); i++) { const a = rnd(0, 6.28), r = rnd(5, 20); SM.emit({ x: boss.x + Math.cos(a) * r, y: g + 1, z: boss.z + Math.sin(a) * r, vx: rnd(-1, 1), vy: rnd(.3, 1), vz: rnd(-1, 1), size: rnd(6, 11), grow: .6, a: .28, life: rnd(2, 3), c: C('#b8a890') }); }
    } else if (theme === 'fire') {
      for (let i = 0; i < n(3.2); i++) { const a = rnd(0, 6.28), r = rnd(17, 21); GL.emit({ x: boss.x + Math.cos(a) * r, y: g + .3, z: boss.z + Math.sin(a) * r, vx: rnd(-.5, .5), vy: rnd(3, 7), vz: rnd(-.5, .5), size: rnd(1.4, 2.6), grow: -.5, life: rnd(.5, .9), c: pick(MOTE) }); }
      for (let i = 0; i < n(2); i++) GL.emit({ x: x + rnd(-6, 6), y: bp.y + rnd(-2, 3), z: z + rnd(-6, 6), vx: rnd(-1.5, 1.5), vy: rnd(3, 8), vz: rnd(-1.5, 1.5), drag: .5, size: rnd(.3, .7), life: rnd(1.4, 2.6), c: pick(MOTE) });
      for (let i = 0; i < n(.7); i++) SM.emit({ x: boss.x + rnd(-14, 14), y: g + rnd(2, 6), z: boss.z + rnd(-14, 14), vx: rnd(-1, 1), vy: rnd(2, 4), vz: rnd(-1, 1), size: rnd(7, 13), grow: 1, a: .35, life: rnd(2.5, 4), c: C(pick(['#3a2a26', '#4a3630', '#2a1e1a'])) });
    } else if (theme === 'rune') {
      /* green spirit fire rising off the circle, white sparks, rune crystals circling, and now and then a beam of light */
      for (const o of orb) { o.a += o.sp * dt; o.m.position.set(boss.x + Math.cos(o.a) * o.r, g + o.h + Math.sin(T * 1.6 + o.bob) * 1.4, boss.z + Math.sin(o.a) * o.r); o.m.rotation.y += dt * 1.4; if (Math.random() < dt * 6) GL.emit({ x: o.m.position.x, y: o.m.position.y, z: o.m.position.z, vy: rnd(-1, 1), size: rnd(.5, 1), life: rnd(.5, 1), c: pick(MOTE) }); }
      for (let i = 0; i < n(3.4); i++) { const a = rnd(0, 6.28), r = rnd(0, 1) < .6 ? rnd(17, 19.5) : rnd(2, 17); GL.emit({ x: boss.x + Math.cos(a) * r, y: g + .3, z: boss.z + Math.sin(a) * r, vx: rnd(-.4, .4), vy: rnd(2.5, 7), vz: rnd(-.4, .4), size: rnd(.6, 1.6), grow: -.3, life: rnd(.8, 1.8), c: pick(MOTE) }); }
      for (let i = 0; i < n(1.2); i++) GL.emit({ x: x + rnd(-4, 4), y: bp.y + rnd(2, 12), z: z + rnd(-4, 4), vx: rnd(-1, 1), vy: rnd(.5, 2), vz: rnd(-1, 1), size: rnd(.4, .9), life: rnd(1, 2), c: C('#ffffff') });
      for (let i = 0; i < n(.5); i++) { const a = rnd(0, 6.28), r = rnd(6, 26); SM.emit({ x: boss.x + Math.cos(a) * r, y: g + rnd(.5, 2), z: boss.z + Math.sin(a) * r, cx: boss.x, cz: boss.z, orbit: .3, size: rnd(9, 15), grow: .6, a: .22, life: rnd(3, 4.5), c: C('#3a2a5a') }); }
      boltT -= dt; if (boltT <= 0) { boltT = rnd(1.4, 2.6); const a = rnd(0, 6.28), sx = boss.x + Math.cos(a) * 19, sz = boss.z + Math.sin(a) * 19; if (glow) glow.pillar(sx, sz, '#7dffa0', 24, 1.4); for (let k = 0; k < 12; k++) GL.emit({ x: sx, y: g + 1, z: sz, vx: rnd(-3, 3), vy: rnd(4, 12), vz: rnd(-3, 3), g: 6, size: rnd(.5, 1.1), life: rnd(.6, 1.2), c: pick(MOTE) }); }
    } else if (theme === 'frost') {
      for (const o of orb) { o.m.position.set(boss.x + Math.cos(o.a) * o.r, g + o.h * .42, boss.z + Math.sin(o.a) * o.r); o.m.rotation.set(o.tilt, o.a, o.tilt * .6); }
      for (let i = 0; i < n(3.2); i++) { const a = rnd(0, 6.28), r = rnd(3, 20), h = rnd(0, 22); GL.emit({ x: boss.x + Math.cos(a) * r, y: g + h, z: boss.z + Math.sin(a) * r, cx: boss.x, cz: boss.z, orbit: 2.2 - r * .05, vy: rnd(-.5, 1.5), size: rnd(.4, 1), life: rnd(1.2, 2.2), c: pick(MOTE) }); }
      for (let i = 0; i < n(.8); i++) { const a = rnd(0, 6.28), r = rnd(4, 20); SM.emit({ x: boss.x + Math.cos(a) * r, y: g + rnd(.5, 2), z: boss.z + Math.sin(a) * r, cx: boss.x, cz: boss.z, orbit: .6, size: rnd(8, 14), grow: .6, a: .3, life: rnd(2.5, 4), c: C('#e8f6ff') }); }
    }
  }

  /* ---------- special attacks and the death ---------- */
  function ring(x, z, col, r, n, up = 2) { for (let i = 0; i < n; i++) { const a = i / n * 6.28, sp = r * rnd(1.6, 2.1); GL.emit({ x, y: gy(x, z) + .6, z, vx: Math.cos(a) * sp, vy: rnd(0, up), vz: Math.sin(a) * sp, drag: 1.2, size: rnd(1, 2), life: rnd(.6, .9), c: C(col) }); } }
  function line(x, z, tx, tz, f) { const L = Math.hypot(tx - x, tz - z), n = Math.round(L * 1.6); for (let i = 0; i < n; i++) { const t = i / n; f(x + (tx - x) * t, z + (tz - z) * t, t, i); } }
  function onFx(type, x, z, o = {}) {
    if (type === 'bossMet') {   /* a meteor streaks down, trailing fire, then bursts */
      const d = o.d || .5, sx = x + 26, sz = z - 18, sy = gy(x, z) + 60;
      setTimeout(() => { const st = performance.now(), fall = 600; const tick = () => { const k = Math.min(1, (performance.now() - st) / fall), px = sx + (x - sx) * k, pz = sz + (z - sz) * k, py = sy + (gy(x, z) - sy) * k;
          for (let i = 0; i < 5; i++) GL.emit({ x: px + rnd(-.8, .8), y: py + rnd(-.8, .8), z: pz + rnd(-.8, .8), vx: rnd(-1, 1), vy: rnd(0, 2), vz: rnd(-1, 1), size: rnd(1.5, 3.2), grow: -.6, life: rnd(.3, .6), c: pick(MOTE) });
          SM.emit({ x: px, y: py, z: pz, size: rnd(3, 5), grow: 1.2, a: .4, life: 1, c: C('#3a2a26') });
          if (k < 1) requestAnimationFrame(tick); else { ring(x, z, '#ffb03a', 6, 36, 6); for (let i = 0; i < 14; i++) SM.emit({ x: x + rnd(-2, 2), y: gy(x, z) + 1, z: z + rnd(-2, 2), vx: rnd(-3, 3), vy: rnd(2, 6), vz: rnd(-3, 3), size: rnd(5, 9), grow: 1, a: .45, life: rnd(1.5, 2.5), c: C('#3a2a26') }); if (glow) { glow.flash(x, z, '#ff6a1a', 18, .8, 1.6); } } };
        tick(); }, d * 1000 - 600);
      return;
    }
    if (type === 'boss') {   /* death: a column of the boss's colour, a blast ring and a shower of motes */
      ring(x, z, TH.c1, 14, 80, 10); for (let i = 0; i < 120; i++) GL.emit({ x: x + rnd(-6, 6), y: gy(x, z) + rnd(0, 6), z: z + rnd(-6, 6), vx: rnd(-6, 6), vy: rnd(6, 26), vz: rnd(-6, 6), g: 6, drag: .4, size: rnd(.6, 1.8), life: rnd(1.5, 3), c: pick(MOTE) });
      for (let i = 0; i < 30; i++) SM.emit({ x: x + rnd(-10, 10), y: gy(x, z) + rnd(1, 8), z: z + rnd(-10, 10), vx: rnd(-3, 3), vy: rnd(1, 4), vz: rnd(-3, 3), size: rnd(8, 16), grow: 1, a: .35, life: rnd(2.5, 4), c: C(theme === 'frost' ? '#e8f6ff' : theme === 'sea' ? '#d8f8ff' : '#3a3040') });
      if (theme === 'storm') for (let i = 0; i < 8; i++) setTimeout(() => { const a = rnd(0, 6.28), r = rnd(2, 22); bolt(V(x + rnd(-8, 8), gy(x, z) + 50, z + rnd(-8, 8)), V(x + Math.cos(a) * r, gy(x, z), z + Math.sin(a) * r), '#e8dcff', .6, .4, 4); }, i * 140);
      if (glow) { glow.pillar(x, z, TH.c1, 60, 5); glow.flash(x, z, TH.light, 44, 2.5, 1.1); }
      return;
    }
    if (type !== 'bossAtk') return;
    const k = o.k;
    if (k === 'storm' && o.tx != null) {   /* a lightning lance along the breath, branching */
      const y0 = gy(x, z) + 8; bolt(V(x, y0, z), V(o.tx, gy(o.tx, o.tz) + 1, o.tz), '#efe6ff', .9, .45, 2.5); bolt(V(x, y0, z), V(o.tx, gy(o.tx, o.tz) + 1, o.tz), '#9a6aff', .5, .5, 4.5);
      line(x, z, o.tx, o.tz, (px, pz, t, i) => { if (i % 3 === 0) GL.emit({ x: px, y: gy(px, pz) + 1, z: pz, vx: rnd(-6, 6), vy: rnd(2, 8), vz: rnd(-6, 6), g: 14, size: rnd(.5, 1.2), life: rnd(.4, .8), c: pick(MOTE) }); });
      for (let i = 0; i < 3; i++) setTimeout(() => { const t = rnd(.3, 1), px = x + (o.tx - x) * t, pz = z + (o.tz - z) * t; bolt(V(px + rnd(-6, 6), gy(px, pz) + 40, pz + rnd(-6, 6)), V(px, gy(px, pz), pz), '#d8c4ff', .5, .3, 3); }, 100 + i * 160);
    } else if ((k === 'fire' || k === 'frost') && o.tx != null) {   /* a roaring cone of flame / freezing breath */
      const col = k === 'fire' ? MOTE : MOTE, steps = 26;
      for (let s = 0; s < steps; s++) setTimeout(() => { line(x, z, o.tx, o.tz, (px, pz, t, i) => { if (i % 2) return; const w = 1 + t * 5; GL.emit({ x: px + rnd(-w, w), y: gy(px, pz) + 2 + rnd(0, 3) * (1 - t), z: pz + rnd(-w, w), vx: rnd(-1, 1), vy: rnd(1, k === 'fire' ? 5 : 2), vz: rnd(-1, 1), size: rnd(1.5, 3) * (1 + t), grow: k === 'fire' ? .3 : 0, life: rnd(.25, .5), c: pick(col) }); if (k === 'fire' && Math.random() < .12) SM.emit({ x: px, y: gy(px, pz) + 3, z: pz, vy: 3, size: rnd(5, 9), grow: 1, a: .3, life: 1.5, c: C('#3a2a26') }); }); }, s * 30);
      if (k === 'frost') { line(x, z, o.tx, o.tz, (px, pz, t, i) => { if (i % 5 || t < .15) return; setTimeout(() => { const h = rnd(2, 5); const m = new THREE.Mesh(new THREE.ConeGeometry(rnd(.5, 1), h, 5), new THREE.MeshStandardMaterial({ color: '#d8f6ff', roughness: .1, transparent: true, opacity: .9, emissive: '#4ab0ff', emissiveIntensity: .5, flatShading: true }));
        const sx = px + rnd(-3, 3), sz = pz + rnd(-3, 3); m.position.set(sx, gy(sx, sz) - h / 2, sz); m.rotation.set(rnd(-.3, .3), 0, rnd(-.3, .3)); scene.add(m); const st = performance.now();
        const grow = () => { const a = (performance.now() - st) / 1000; m.position.y = gy(sx, sz) - h / 2 + Math.min(1, a * 6) * h * .9 - Math.max(0, a - 2.2) * h; m.material.opacity = .9 * (1 - Math.max(0, a - 2.2)); if (a < 3.2) requestAnimationFrame(grow); else { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }; grow(); }, t * 500); }); }
      if (glow) glow.flash((x + o.tx) / 2, (z + o.tz) / 2, TH.light, 26, .9, 1.4);
    } else if (k === 'sea') {   /* tidal wave: a wall of water rings out, foam and spray behind */
      for (let w = 0; w < 3; w++) setTimeout(() => { ring(x, z, '#c8fbff', 17 + w * 2, 90, 4); for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), r = rnd(2, 6); SM.emit({ x: x + Math.cos(a) * r, y: gy(x, z) + 1, z: z + Math.sin(a) * r, vx: Math.cos(a) * rnd(14, 20), vy: rnd(4, 9), vz: Math.sin(a) * rnd(14, 20), g: 14, drag: 1, size: rnd(4, 8), grow: .6, a: .45, life: rnd(.9, 1.3), c: C('#e8fbff') }); } }, w * 180);
      if (glow) glow.flash(x, z, '#3ad0e8', 40, 1, 1.6);
    } else if (k === 'rune') {   /* the circle flares: a white shock ring, green fire rings out, and six beams of light rise from the circle's stars */
      ring(x, z, '#ffffff', 17, 90, 2); setTimeout(() => ring(x, z, '#7dffa0', 15, 80, 6), 120);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 - Math.PI / 2, sx = x + Math.cos(a) * 9.5, sz = z + Math.sin(a) * 9.5; setTimeout(() => { bolt(V(sx, gy(sx, sz), sz), V(sx, gy(sx, sz) + 30, sz), '#b8ffd0', .4, .4, .3); if (glow) glow.pillar(sx, sz, '#7dffa0', 22, 1); for (let k = 0; k < 16; k++) GL.emit({ x: sx, y: gy(sx, sz) + 1, z: sz, vx: rnd(-4, 4), vy: rnd(6, 16), vz: rnd(-4, 4), g: 8, size: rnd(.6, 1.4), life: rnd(.6, 1.2), c: pick(MOTE) }); }, i * 60); }
      if (glow) glow.flash(x, z, '#4aff7a', 42, 1.1, 1.8);
    } else if (k === 'titan') {   /* ground slam: shockwave, dust and a ring of rock spikes bursting up */
      ring(x, z, '#ffb36a', 15, 70, 3); for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), r = rnd(2, 8); SM.emit({ x: x + Math.cos(a) * r, y: gy(x, z) + 1, z: z + Math.sin(a) * r, vx: Math.cos(a) * rnd(10, 16), vy: rnd(1, 4), vz: Math.sin(a) * rnd(10, 16), drag: 1.5, size: rnd(6, 12), grow: 1, a: .45, life: rnd(1.4, 2.2), c: C('#b8a890') }); }
      const mat = new THREE.MeshStandardMaterial({ color: '#7c7468', roughness: .95, flatShading: true, emissive: '#ff4a10', emissiveIntensity: .35 });
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28 + rnd(-.1, .1), r = rnd(7, 14), sx = x + Math.cos(a) * r, sz = z + Math.sin(a) * r, h = rnd(3, 6.5); setTimeout(() => { const m = new THREE.Mesh(new THREE.ConeGeometry(rnd(.9, 1.6), h, 5), mat); m.position.set(sx, gy(sx, sz) - h, sz); m.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); m.castShadow = true; scene.add(m); const st = performance.now();
        const up = () => { const t = (performance.now() - st) / 1000; m.position.y = gy(sx, sz) - h + Math.min(1, t * 7) * h * .95 - Math.max(0, t - 2.5) * h * .8; if (t < 3.8) requestAnimationFrame(up); else scene.remove(m); }; up(); }, r * 22); }
      if (glow) glow.flash(x, z, '#ff7a2a', 34, 1, 1.8);
    }
  }
  return { update, onFx };
}
