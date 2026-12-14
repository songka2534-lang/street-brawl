/* Asni Wars — sky, time of day, seasons and the misty map edge (Dec 2026, styled after the Asni Valley MOBA).
   - time of day: night / dawn / day / dusk keyframes blended by the game clock; nights are moonlit blue, not pitch black
   - sky dome with a horizon gradient, sun glow and stars; warm window glows on visible buildings at night
   - seasons: spring / summer / autumn / winter recolour the trees and the painted ground and drop petals, leaves or snow
   - soft clouds of mist drifting around the edge of the map */
const HEX = c => c;   // readability marker for colour literals

const PHASE = {
  night: { top: '#0f1a3e', hor: '#33498a', bot: '#1c2850', sun: '#b4c8ff', sunI: 1.3, hs: '#7d92d4', hg: '#2c3048', hi: 1.15, exp: 1.2, water: .62, stars: 1, glow: 1 },
  dawn:  { top: '#4a5aa8', hor: '#f4a98a', bot: '#8a6a7a', sun: '#ffc49a', sunI: 2.5, hs: '#ffdcc4', hg: '#6a6050', hi: 1.2, exp: 1.12, water: .85, stars: .15, glow: .35 },
  day:   { top: '#2f7fd6', hor: '#cfe8f7', bot: '#9cc2d8', sun: '#fff1d6', sunI: 2.6, hs: '#bfe3ff', hg: '#5b6b3a', hi: 1.1, exp: 1.05, water: 1, stars: 0, glow: 0 },
  /* Dec 2026 — the demon forest's endless violet twilight (locked, no day/night) */
  abyss: { top: '#0c1122', hor: '#4a3c5c', bot: '#18141f', sun: '#c8d4ff', sunI: 2.2, hs: '#8c9ccc', hg: '#2c2a30', hi: 1.0, exp: 1.12, water: .8, stars: .85, glow: 1 },   /* realistic: cold moonlight key, muted violet haze */
  dusk:  { top: '#3d4f9e', hor: '#ffb07a', bot: '#7d5a6e', sun: '#ffb070', sunI: 2.5, hs: '#ffd0a8', hg: '#6a5050', hi: 1.15, exp: 1.12, water: .85, stars: .2, glow: .6 }
};
const KEYS = [[0, 'night'], [4.8, 'night'], [6, 'dawn'], [7.6, 'day'], [16.6, 'day'], [18, 'dusk'], [19.4, 'night'], [24, 'night']];
export const PHASE_NAME = h => h < 5 || h >= 19.2 ? 'กลางคืน' : h < 7.4 ? 'รุ่งเช้า' : h < 16.8 ? 'กลางวัน' : 'ยามเย็น';

export const SEASONS = {
  spring: { name: 'ใบไม้ผลิ', leaves: ['#7cc35a', '#8fd068', '#6db64f', '#83c95f', '#f7a8c8', '#ffc1d9'], blossom: .22, tint: { hor: ['#eaf5e2', .18] },
    weather: { col: '#ffb3d1', n: 700, speed: 3, drift: 3, size: 1.9, shape: 'petal' } },
  summer: { name: 'ร้อน', leaves: null, tint: {}, weather: null },
  autumn: { name: 'ใบไม้ร่วง', leaves: ['#e07a2e', '#d9572c', '#f2b544', '#c9452a', '#e99a3a', '#b8862f', '#6f8a3a'], tint: { hor: ['#f4cc9c', .22], hg: ['#7a6030', .35] },
    weather: { col: '#e8862e', n: 600, speed: 3.5, drift: 3.5, size: 2.1, shape: 'leaf' } },
  winter: { name: 'หนาว', leaves: ['#e8f0f5', '#d8e4ec', '#cbd9e3', '#a9c7d4', '#bcd6e1', '#7f9fae'], tint: { top: ['#7fa9d6', .25], hor: ['#e8f0f6', .4], hg: ['#d6e2ea', .55] },
    weather: { col: '#ffffff', n: 1400, speed: 7, drift: 1.2, size: 1.4, shape: 'snow' } },
  /* Dec 2026 — the volcano map: dry olive scrub, sand and ash, embers drifting on the hot wind (not one of the rotating seasons) */
  desert: { name: 'แห้งแล้ง', leaves: ['#8a8a4a', '#9a8a52', '#7a7444', '#a8945a', '#6e6a3e', '#b09a62'], tint: { top: ['#d9a070', .25], hor: ['#e8b888', .45], hg: ['#c09068', .45] },
    weather: { col: '#ff9a4a', n: 500, speed: 1.6, drift: 2.6, size: 1.1, shape: 'snow' } },
  /* Dec 2026 — the demon forest map: violet-black foliage with teal and magenta, purple ground, green spirit motes drifting up */
  demon: { name: 'ป่าปีศาจ', phase: 'abyss', leaves: ['#1f3326', '#28402e', '#1c2c24', '#33453a', '#2c3a3e', '#3a3446', '#24362a', '#2a2f3c'], tint: {},
    weather: { col: '#e2ff9a', n: 450, speed: -.8, drift: 2.2, size: .85, shape: 'snow', glow: true } }   /* fireflies */
};
export const SEASON_KEYS = ['spring', 'summer', 'winter'];   // autumn removed at the user's request (Dec 2026); its data stays unused

export function createAtmos(THREE, { scene, renderer, world, fow, game, mobile, HALF }) {
  const C1 = new THREE.Color(), C2 = new THREE.Color(), C3 = new THREE.Color();
  const P = {}; for (const k in PHASE) { P[k] = {}; for (const f in PHASE[k]) P[k][f] = typeof PHASE[k][f] === 'string' ? new THREE.Color(PHASE[k][f]) : PHASE[k][f]; }
  let season = 'summer';

  /* ---------- sky dome (follows the camera) ---------- */
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunK: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top, hor, bot, sunCol, sunDir; uniform float sunK; varying vec3 vD;
      void main(){ float y = vD.y; vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y,0.0,1.0), .55)) : mix(hor, bot, clamp(-y*3.0,0.0,1.0));
        float s = max(dot(normalize(vD), normalize(sunDir)), 0.0); c += sunCol * (pow(s, 280.0) * 1.4 + pow(s, 9.0) * .25) * sunK; gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  scene.background = null;

  /* stars */
  const SN = mobile ? 500 : 1200, sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) { const a = Math.random() * Math.PI * 2, y = .08 + Math.random() * .92, r = Math.sqrt(1 - y * y); sp.set([Math.cos(a) * r * 1400, y * 1400, Math.sin(a) * r * 1400], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const stars = new THREE.Points(sg, starMat); stars.frustumCulled = false; stars.renderOrder = -9; scene.add(stars);

  /* ---------- soft round sprite textures ---------- */
  const tex = (draw, n = 64) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glowTex = tex((x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,214,140,1)'); g.addColorStop(.35, 'rgba(255,170,80,.45)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
  const cloudTex = tex((x, n) => {
    for (let i = 0; i < 14; i++) { const cx = n * (.25 + Math.random() * .5), cy = n * (.35 + Math.random() * .3), r = n * (.12 + Math.random() * .2);
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
  }, 128);
  const flake = { snow: tex((x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }, 32),
    petal: tex((x, n) => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(n / 2, n / 2, n * .42, n * .22, .6, 0, 7); x.fill(); }, 32),
    leaf: tex((x, n) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(n * .1, n * .5); x.quadraticCurveTo(n * .5, n * .05, n * .9, n * .5); x.quadraticCurveTo(n * .5, n * .95, n * .1, n * .5); x.fill(); }, 32) };

  /* ---------- mist and clouds around the map edge ---------- */
  const mist = [];
  const MN = mobile ? 46 : 90;
  for (let i = 0; i < MN; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: '#ffffff', transparent: true, opacity: .0, depthWrite: false, fog: false }));
    const u = Math.random(), side = Math.floor(Math.random() * 4), off = 70 + Math.random() * 90, along = (u - .5) * 2 * (HALF + 60);
    const x = side === 0 ? along : side === 1 ? along : side === 2 ? -(HALF + off) : HALF + off, z = side === 0 ? -(HALF + off) : side === 1 ? HALF + off : along;
    const s = 90 + Math.random() * 100; m.scale.set(s * 1.6, s * .5, 1);
    m.position.set(x, 4 + Math.random() * 18, z); m.userData = { base: .3 + Math.random() * .25, ph: Math.random() * 6.28, side, sp: (Math.random() - .5) * 2.2 };
    m.renderOrder = 5; scene.add(m); mist.push(m);
  }

  /* a sea of cloud around the whole map: a big flat sheet, clear over the playable square, thick cloud beyond the mountains */
  const SEA = 3200, seaTex = tex((x, n) => {
    const img = x.createImageData(n, n), d = img.data, inner = (HALF + 25) / (SEA / 2), outer = (HALF + 95) / (SEA / 2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = Math.abs(i / (n - 1) * 2 - 1), v = Math.abs(j / (n - 1) * 2 - 1), e = Math.max(u, v);
      const w = Math.sin(i * .21) * Math.cos(j * .17) * .012 + Math.sin(i * .05 + j * .07) * .02;
      const a = Math.max(0, Math.min(1, (e + w - inner) / (outer - inner)));
      const k = (j * n + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = Math.round(a * a * (3 - 2 * a) * 245);
    }
    x.putImageData(img, 0, 0);
  }, 512);
  const seaMat = new THREE.MeshBasicMaterial({ map: seaTex, color: '#ffffff', transparent: true, depthWrite: false, fog: false });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(SEA, SEA).rotateX(-Math.PI / 2), seaMat); sea.position.y = 36; sea.renderOrder = 4; scene.add(sea);
  /* big puffs riding on the cloud sheet, so its edge looks soft and alive */
  for (let i = 0; i < (mobile ? 30 : 60); i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, fog: false }));
    const side = i % 4, off = 190 + Math.random() * 130, along = (Math.random() - .5) * 2 * (HALF + 200);
    const x = side === 0 ? along : side === 1 ? along : side === 2 ? -(HALF + off) : HALF + off, z = side === 0 ? -(HALF + off) : side === 1 ? HALF + off : along;
    const sc = 260 + Math.random() * 200; m.scale.set(sc * 1.6, sc * .5, 1); m.position.set(x, 20 + Math.random() * 25, z);
    m.userData = { base: .75 + Math.random() * .2, ph: Math.random() * 6.28, side, sp: (Math.random() - .5) * 3 }; m.renderOrder = 5; scene.add(m); mist.push(m);
  }

  /* ---------- falling petals / leaves / snow ---------- */
  const WN = 1400, wp = new Float32Array(WN * 3), wv = new Float32Array(WN);
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
  const wMat = new THREE.PointsMaterial({ size: 1, map: flake.snow, color: '#fff', transparent: true, opacity: .9, depthWrite: false, alphaTest: .05 });
  const weather = new THREE.Points(wg, wMat); weather.frustumCulled = false; weather.visible = false; scene.add(weather);
  let wBox = 260, wCount = 0, wCfg = null;
  function seedWeather(cx, cz) { for (let i = 0; i < WN; i++) { wp[i * 3] = cx + (Math.random() - .5) * wBox; wp[i * 3 + 1] = Math.random() * 90; wp[i * 3 + 2] = cz + (Math.random() - .5) * wBox; wv[i] = .6 + Math.random() * .8; } wg.attributes.position.needsUpdate = true; }

  /* ---------- warm window glows at night ---------- */
  const glows = new Map();
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: '#ffd08a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  function syncGlows(k) {
    const seen = new Set();
    if (k > .02) for (const b of game.buildings) {
      if (!b.done || !b.final || b.owner === game.NEU || b.def.wall) continue;
      if (!(b.owner === 0 || !game.enemy(0, b.owner) || fow.isVisible(b.x, b.z))) continue;
      seen.add(b); let g = glows.get(b);
      if (!g) { g = new THREE.Sprite(glowMat); const s = Math.max(10, b.def.size * 1.7); g.scale.set(s, s, 1); g.renderOrder = 6; scene.add(g); glows.set(b, g); }
      g.position.set(b.x, (b.final.position.y || 0) + Math.min(8, (b.final.userData.height || b.def.size) * .35), b.z + b.def.size * .55);   // on the camera-facing side so it is not hidden inside the building
    }
    for (const [b, g] of glows) if (!seen.has(b)) { scene.remove(g); glows.delete(b); }
    glowMat.opacity = .7 * k;
  }

  /* ---------- seasons ---------- */
  const hash = (x, z) => { let h = Math.imul((x * 73856093) | 0, 1) ^ Math.imul((z * 19349663) | 0, 1); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function treeColor(t, k) {
    const S = SEASONS[k]; C1.setHex(t.leaf); if (!S.leaves) return C1;
    const r = hash(Math.round(t.x * 10), Math.round(t.z * 10));
    if (k === 'spring' && t.race !== 'demon') { if (r < S.blossom) return C1.set(S.leaves[4 + (r * 20 | 0) % 2]); return C1.lerp(C2.set(S.leaves[(r * 37 | 0) % 4]), .45); }
    if (t.race === 'demon' || t.race === 'elf') return C1.lerp(C2.set(S.leaves[(r * 37 | 0) % S.leaves.length]), k === 'winter' ? .6 : .25);
    return C1.set(S.leaves[(r * 37 | 0) % S.leaves.length]).offsetHSL(0, 0, (r - .5) * .06);
  }
  function groundFn(k) {
    return (d) => {
      for (let i = 0; i < d.length; i += 4) {
        let r = d[i], g = d[i + 1], b = d[i + 2];
        const green = Math.max(0, Math.min(1, (g - Math.max(r, b)) / 40));
        if (k === 'spring') { r = r * 1.03 + 4; g = g * 1.07 + 6; b = b * 1.02; if (green > .5 && ((i * 2654435761) >>> 0) % 997 === 0) { r = 255; g = 190; b = 215; } }
        else if (k === 'autumn') { const t = green * .8; r += (g * .98 + 22 - r) * t; g += (g * .84 - g) * t; b *= 1 - .45 * t; }
        else if (k === 'desert') { const lum = Math.max(.55, Math.min(1.1, (r + g + b) / 300)), t = .35 + .55 * green; r += (206 * lum - r) * t; g += (170 * lum - g) * t; b += (116 * lum - b) * t; }
        else if (k === 'demon') { const lum = Math.max(.42, Math.min(1.05, (r + g + b) / 330)), t = .6 + .35 * green; r += (66 * lum - r) * t; g += (70 * lum - g) * t; b += (66 * lum - b) * t; }   /* dark mossy earth */
        else if (k === 'winter') { const lum = Math.max(.5, Math.min(1.08, (r + g + b) / 330)), sn = .55 + .35 * green; r += (226 * lum - r) * sn; g += (234 * lum - g) * sn; b += (244 * lum - b) * sn; }
        d[i] = r; d[i + 1] = g; d[i + 2] = b;
      }
    };
  }
  let onGround = null;
  /* seasons change slowly: trees and ground cross-fade over SEASON_FADE seconds, weather fades out then in */
  const SEASON_FADE = 40, GROUND_STEPS = 24;
  let tr = null, fromS = null, wFade = 1;
  const CA = new THREE.Color();
  function applyWeather(k) {
    const S = SEASONS[k]; wCfg = S.weather; weather.visible = !!wCfg;
    if (wCfg) { wCount = Math.round(wCfg.n * (mobile ? .4 : 1)); wg.setDrawRange(0, wCount); wMat.map = flake[wCfg.shape]; wMat.color.set(wCfg.col); wMat.size = wCfg.size; wMat.blending = wCfg.glow ? THREE.AdditiveBlending : THREE.NormalBlending; wMat.needsUpdate = true; seedWeather(lastCam.x, lastCam.z); }
  }
  function setSeason(k, instant) {
    if (!SEASONS[k] || (k === season && !tr && !instant)) return;
    if (instant || !season) {
      tr = null; fromS = null; season = k; wFade = 1;
      world.recolorTrees(t => treeColor(t, k));
      world.repaintGround(groundFn(k)); onGround && onGround();
      applyWeather(k); return;
    }
    const from = tr ? tr.to : season;
    tr = { from, to: k, p: 0, treeT: 0, step: -1, weatherSwapped: false,
      A: world.groundLayer(groundFn(from)), B: world.groundLayer(groundFn(k)), cols: new Map() };
    for (const t of world.trees) { const a = treeColor(t, from).getHex(), b = treeColor(t, k).getHex(); tr.cols.set(t, [a, b]); }
    fromS = SEASONS[from]; season = k;
  }
  function stepSeason(dt) {
    if (!tr) return;
    tr.p = Math.min(1, tr.p + dt / SEASON_FADE); const p = tr.p, s = p * p * (3 - 2 * p);
    tr.treeT -= dt;
    if (tr.treeT <= 0 || p >= 1) { tr.treeT = .25; world.recolorTrees(t => { const c = tr.cols.get(t); if (!c) return C1.setHex(t.leaf); return C1.setHex(c[0]).lerp(CA.setHex(c[1]), s); }); }
    const step = p >= 1 ? GROUND_STEPS : Math.floor(s * GROUND_STEPS);
    if (step !== tr.step) { tr.step = step; world.blendGround(tr.A, tr.B, step / GROUND_STEPS); onGround && onGround(); }
    // weather: old fades out over the first half, new fades in over the second
    if (p < .5) wFade = 1 - p * 2; else { if (!tr.weatherSwapped) { tr.weatherSwapped = true; applyWeather(tr.to); } wFade = p * 2 - 1; }
    if (p >= 1) { world.repaintGround(groundFn(tr.to)); onGround && onGround(); tr = null; fromS = null; wFade = 1; }
  }
  const lastCam = { x: 0, z: 0 };

  /* ---------- per frame ---------- */
  const st = {};
  function blend(h) {
    let a = KEYS[0], b = KEYS[1];
    for (let i = 1; i < KEYS.length; i++) if (h <= KEYS[i][0]) { a = KEYS[i - 1]; b = KEYS[i]; break; }
    const t = b[0] === a[0] ? 0 : (h - a[0]) / (b[0] - a[0]), A = P[a[1]], B = P[b[1]], s = t * t * (3 - 2 * t);
    for (const f in A) st[f] = A[f].isColor ? (st[f] || new THREE.Color()).copy(A[f]).lerp(B[f], s) : A[f] + (B[f] - A[f]) * s;
    return st;
  }
  const tint = (col, tt, night) => { if (tt) col.lerp(C3.set(tt[0]), tt[1] * (night ? .35 : 1)); return col; };

  return {
    get season() { return season; }, get fade() { return tr ? tr.p : 1; }, setSeason, set onGroundRepaint(f) { onGround = f; },
    /* h = game hour 0..24, sunDir = normalised direction to the sun/moon, light handles from main */
    update(dt, t, h, { sun, hemi, fog, camera, camTarget, camDist }) {
      stepSeason(dt);
      const S0 = SEASONS[season], L = S0 && S0.phase ? P[S0.phase] : blend(h), S = S0, night = L.stars > .5, F = fromS, fp = tr ? (tr.p * tr.p * (3 - 2 * tr.p)) : 1;
      const tt = (base, key) => { tint(C1.copy(base), S.tint[key], night); if (F) C1.lerp(tint(C2.copy(base), F.tint[key], night), 1 - fp); return C1; };
      skyMat.uniforms.top.value.copy(tt(L.top, 'top'));
      skyMat.uniforms.hor.value.copy(tt(L.hor, 'hor'));
      skyMat.uniforms.bot.value.copy(tt(L.bot, 'hor'));
      skyMat.uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize(); skyMat.uniforms.sunCol.value.copy(L.sun); skyMat.uniforms.sunK.value = 1 - L.stars * .6;
      sky.position.copy(camera.position); stars.position.copy(camera.position); starMat.opacity = L.stars * .9;
      sun.color.copy(L.sun); sun.intensity = L.sunI;
      hemi.color.copy(L.hs); hemi.groundColor.copy(tt(L.hg, 'hg')); hemi.intensity = L.hi;
      fog.color.copy(skyMat.uniforms.hor.value).lerp(C2.copy(skyMat.uniforms.bot.value), .3);
      renderer.toneMappingExposure = L.exp; world.waterMat.uniforms.uLight.value = L.water;
      // mist takes the colour of the sky near the horizon, a little brighter
      const mc = C1.copy(skyMat.uniforms.hor.value).lerp(C2.set('#ffffff'), night ? .15 : .45);
      seaMat.color.copy(mc);
      for (const m of mist) { const u = m.userData; m.material.color.copy(mc); m.material.opacity = u.base * (.85 + .15 * Math.sin(t * .3 + u.ph)); const d = u.sp * dt; if (u.side < 2) { m.position.x += d; if (m.position.x > HALF + 80) m.position.x = -HALF - 80; if (m.position.x < -HALF - 80) m.position.x = HALF + 80; } else { m.position.z += d; if (m.position.z > HALF + 80) m.position.z = -HALF - 80; if (m.position.z < -HALF - 80) m.position.z = HALF + 80; } }
      // falling weather in a box around what the camera looks at
      if (wCfg) {
        const nb = Math.max(160, camDist * 1.7);
        if (Math.abs(nb - wBox) > 60 || Math.hypot(camTarget.x - lastCam.x, camTarget.z - lastCam.z) > wBox * .8) { wBox = nb; seedWeather(camTarget.x, camTarget.z); }
        const half = wBox / 2;
        for (let i = 0; i < wCount; i++) {
          const k = i * 3, v = wv[i];
          wp[k + 1] -= wCfg.speed * v * dt; wp[k] += Math.sin(t * .8 + i) * wCfg.drift * dt; wp[k + 2] += Math.cos(t * .6 + i * .7) * wCfg.drift * .5 * dt;
          if (wp[k + 1] > 60) { wp[k + 1] = Math.random() * 3; wp[k] = camTarget.x + (Math.random() - .5) * wBox; wp[k + 2] = camTarget.z + (Math.random() - .5) * wBox; }   /* rising motes start again at the ground */
          if (wp[k + 1] < 0) { wp[k + 1] = 70 + Math.random() * 20; wp[k] = camTarget.x + (Math.random() - .5) * wBox; wp[k + 2] = camTarget.z + (Math.random() - .5) * wBox; }
          if (wp[k] < camTarget.x - half) wp[k] += wBox; else if (wp[k] > camTarget.x + half) wp[k] -= wBox;
          if (wp[k + 2] < camTarget.z - half) wp[k + 2] += wBox; else if (wp[k + 2] > camTarget.z + half) wp[k + 2] -= wBox;
        }
        wg.attributes.position.needsUpdate = true; wMat.opacity = (night && !wCfg.glow ? .6 : .9) * wFade;
      }
      lastCam.x = camTarget.x; lastCam.z = camTarget.z;
      syncGlows(L.glow);
      return L;
    }
  };
}
