/* Asni Wars — builds the 3D map: terrain + painted ground, river, forests, rocks,
   gold mines, creep camps, bridges, watchtowers, boss island and the 4 base sites. */
import {
  WORLD, WHALF, SIZE, HALF, RACES, BASES, BASE_R, MINES, CAMPS, BRIDGES, TOWERS, ISLAND_R, BOSS, PLAYER_RACE,
  heightAt, waterMask, cliffMask, MAP_TYPE, pathOpen, rimMask, forestDensity, treeBlocked, riverX, riverZ,
  smooth, lerp, fbm, noise, rng
} from './layout.js?v=28';

const tick = () => new Promise(r => setTimeout(r, 0));

export async function buildWorld(THREE, { scene, mobile, fow, mergeGeometries, progress }) {
  const rand = rng(20261208);
  const std = (c, o = {}) => fow.patch(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .88, flatShading: true }, o)));
  const mk = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const anim = [];

  /* ---------- terrain mesh ---------- */
  progress('กำลังปั้นภูมิประเทศ…', 12);
  const SEG = mobile ? 220 : 420;
  const tg = new THREE.PlaneGeometry(WORLD, WORLD, SEG, SEG); tg.rotateX(-Math.PI / 2);
  const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, heightAt(tp.getX(i), tp.getZ(i)));
  tg.computeVertexNormals();
  await tick();

  /* ---------- painted ground texture ---------- */
  // slow fields sampled on a coarse grid once, then read per pixel
  const grid = (fn, N = 680) => { const a = new Float32Array(N * N), S = WORLD / (N - 1);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) a[j * N + i] = fn(-WHALF + i * S, -WHALF + j * S);
    return (x, z) => { const fx = Math.min(N - 1.001, Math.max(0, (x + WHALF) / S)), fz = Math.min(N - 1.001, Math.max(0, (z + WHALF) / S)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i;
      return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + N] * (1 - u) + a[k + N + 1] * u) * v; }; };
  const fdAt = grid(forestDensity), poAt = grid(pathOpen), wAt = grid(waterMask), rimAt = grid(rimMask, 256), clAt = MAP_TYPE === 'canyon' || MAP_TYPE === 'demon' ? grid(cliffMask, 400) : () => 0;
  await tick();
  const TEX = mobile ? 1536 : 2560;
  const gc = document.createElement('canvas'); gc.width = gc.height = TEX;
  const gx = gc.getContext('2d'), img = gx.createImageData(TEX, TEX), px = img.data;
  const tints = BASES.map(b => ({ b, t: RACES[b.race].tint, p: RACES[b.race].plaza }));
  const ROWS = 64;
  for (let j0 = 0; j0 < TEX; j0 += ROWS) {
    progress('กำลังวาดพื้นดิน…', 15 + 45 * j0 / TEX);
    for (let j = j0; j < Math.min(TEX, j0 + ROWS); j++) {
      const z = -WHALF + (j + .5) / TEX * WORLD;
      for (let i = 0; i < TEX; i++) {
        const x = -WHALF + (i + .5) / TEX * WORLD;
        let r = 106, g = 152, b = 70;
        // race land tint
        let wDemon = 0, wElf = 0, wOrc = 0, wHum = 0;
        for (const T of tints) {
          const d = Math.hypot(x - T.b.x, z - T.b.z); if (d > 200) continue;
          const w = smooth(200, 70, d) * .9;
          r = lerp(r, T.t[0], w); g = lerp(g, T.t[1], w); b = lerp(b, T.t[2], w);
          if (T.b.race === 'demon') wDemon = w; else if (T.b.race === 'elf') wElf = w; else if (T.b.race === 'orc') wOrc = w; else wHum = w;
        }
        const n1 = fbm(x * .045, z * .045, 2), n2 = noise(x * .7, z * .7);
        const v = .8 + .34 * n1 + .1 * (n2 - .5);
        r *= v; g *= v; b *= v;
        if (wOrc > .2) { const dry = smooth(.45, .7, fbm(x * .03 + 5, z * .03, 2)) * wOrc; r = lerp(r, 176, dry * .6); g = lerp(g, 156, dry * .6); b = lerp(b, 92, dry * .6); }
        if (wDemon > .2) { const c = Math.abs(fbm(x * .07 + 3, z * .07 + 9, 2) - .5); if (c < .014 * wDemon) { r = 196; g = 74; b = 34; } }
        // (tiny yellow/purple flower specks removed at the user's request, Dec 2026)
        // forest floor
        const fd = fdAt(x, z);
        if (fd > .2) { const t = smooth(.2, .85, fd) * .18; r *= 1 - t * .58; g *= 1 - t * .42; b *= 1 - t * .6; }   // faint; the real shade is painted under each tree below
        // corridors: slightly worn, lighter grass (no road)
        const pd = poAt(x, z);
        if (pd < 0) { const t = smooth(0, -8, pd) * .14 * (.4 + 1.2 * n1); r = lerp(r, 150, t); g = lerp(g, 160, t); b = lerp(b, 96, t); }
        // base clearings: just trampled grass with bare-earth patches
        for (const T of tints) {
          const d = Math.hypot(x - T.b.x, z - T.b.z); if (d > 60) continue;
          const t = smooth(60, 20, d) * smooth(.52, .7, fbm(x * .05 + 2, z * .05 + 7, 3)) * .75;
          r = lerp(r, 128 * (.9 + .2 * n2), t); g = lerp(g, 108 * (.9 + .2 * n2), t); b = lerp(b, 74 * (.9 + .2 * n2), t);
        }
        // mines & camps
        const wob = .7 + .6 * fbm(x * .12 + 4, z * .12 - 2, 2);
        for (const m of MINES) { const d = Math.hypot(x - m.x, z - m.z) / wob; if (d < 16) { const t = smooth(16, 9, d); r = lerp(r, 120, t); g = lerp(g, 104, t); b = lerp(b, 84, t); } }
        for (const c of CAMPS) { const d = Math.hypot(x - c.x, z - c.z) / wob; if (d < 12) { const t = smooth(12, 7, d); r = lerp(r, 112, t); g = lerp(g, 96, t); b = lerp(b, 72, t); } }
        // boss island stone circle
        const rr = Math.hypot(x, z);
        if (rr < ISLAND_R + 1) { const t = smooth(ISLAND_R + 1, ISLAND_R - 3, rr), q = (((rr % 7) + 7) % 7 < .5) ? .72 : .92 + .12 * n2; r = lerp(r, 128 * q, t); g = lerp(g, 122 * q, t); b = lerp(b, 112 * q, t); }
        // river banks and bed
        const w = wAt(x, z);
        if (w > 0) { const s = smooth(0, .3, w) * (1 - smooth(.55, .85, w)); r = lerp(r, 204, s); g = lerp(g, 188, s); b = lerp(b, 138, s); const bed = smooth(.5, .9, w); r = lerp(r, 62, bed); g = lerp(g, 92, bed); b = lerp(b, 84, bed); }
        // mountain rim
        const m = rimAt(x, z);
        if (m > .1) { const t = smooth(.1, .45, m), q = .78 + .4 * n1; r = lerp(r, 124 * q, t); g = lerp(g, 118 * q, t); b = lerp(b, 104 * q, t); }
        // canyon ridge: bare layered rock
        const cl = clAt(x, z);
        if (cl > .05 && MAP_TYPE === 'demon') { const t = smooth(.05, .3, cl), q = .7 + .45 * n1 + .1 * n2, vein = smooth(.82, .9, n2) * smooth(.3, .6, cl); r = lerp(r, 74 * q, t); g = lerp(g, 74 * q, t); b = lerp(b, 80 * q, t); r = lerp(r, 90, vein * .6); g = lerp(g, 200, vein * .6); b = lerp(b, 120, vein * .6); }   /* demon rock: wet basalt, faint green veins */
        else if (cl > .05) { const t = smooth(.05, .35, cl), hh = heightAt(x, z), q = .74 + .42 * n1 + .1 * n2, snowcap = smooth(44, 60, hh) * .85; r = lerp(r, 128 * q, t); g = lerp(g, 120 * q, t); b = lerp(b, 106 * q, t); r = lerp(r, 236, snowcap); g = lerp(g, 240, snowcap); b = lerp(b, 244, snowcap); }
        // volcano: black basalt round the lava and a glowing crater on the boss island
        if (MAP_TYPE === 'volcano') { if (w > .05) { const t = smooth(.05, .45, w); r = lerp(r, 52, t); g = lerp(g, 40, t); b = lerp(b, 36, t); }
          if (rr < ISLAND_R + 4) { const t = smooth(ISLAND_R + 4, ISLAND_R - 6, rr); r = lerp(r, 70 + 20 * n2, t); g = lerp(g, 58 + 14 * n2, t); b = lerp(b, 52 + 10 * n2, t); const cr = smooth(12, 5, rr); r = lerp(r, 255, cr); g = lerp(g, 120, cr); b = lerp(b, 30, cr); } }
        if (MAP_TYPE === 'demon' && w > .02) { const t = smooth(.02, .5, w); r = lerp(r, 34, t); g = lerp(g, 30, t); b = lerp(b, 34, t); }   /* the island's edge darkens into the abyss */
        if (MAP_TYPE === 'islands') { const sea = smooth(.3, .6, w); r = lerp(r, 214, smooth(0, .3, w) * (1 - sea) * .6); g = lerp(g, 198, smooth(0, .3, w) * (1 - sea) * .6); b = lerp(b, 150, smooth(0, .3, w) * (1 - sea) * .6); }
        const k = (j * TEX + i) * 4;
        px[k] = r; px[k + 1] = g; px[k + 2] = b; px[k + 3] = 255;
      }
    }
    await tick();
  }
  gx.putImageData(img, 0, 0);
  const gtex = new THREE.CanvasTexture(gc); gtex.colorSpace = THREE.SRGBColorSpace; gtex.anisotropy = 8;
  const terrain = new THREE.Mesh(tg, fow.patch(new THREE.MeshStandardMaterial({ map: gtex, roughness: .95 })));
  terrain.receiveShadow = true; scene.add(terrain);

  /* ---------- river water ---------- */
  progress('กำลังเติมน้ำในแม่น้ำ…', 62);
  const DG = 384, dd = new Uint8Array(DG * DG * 4);
  for (let j = 0; j < DG; j++) for (let i = 0; i < DG; i++) { const x = -WHALF + (i + .5) / DG * WORLD, z = -WHALF + (j + .5) / DG * WORLD, d = Math.max(0, Math.min(3, -.55 - heightAt(x, z))); const o = (j * DG + i) * 4; dd[o] = d / 3 * 255; dd[o + 3] = 255; }
  const depthTex = new THREE.DataTexture(dd, DG, DG); depthTex.magFilter = depthTex.minFilter = THREE.LinearFilter; depthTex.needsUpdate = true;
  const waterMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uLight: { value: 1 }, uFow: fow.uniforms.uFow, uFowOn: fow.uniforms.uFowOn, uDepth: { value: depthTex }, uRain: { value: 0 }, uNight: { value: 0 },
      uL: { value: Array.from({ length: 48 }, () => new THREE.Vector4(0, 0, 1, 0)) }, uLC: { value: Array.from({ length: 48 }, () => new THREE.Vector3()) } },
    vertexShader: `varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW,1.0); }`,
    fragmentShader: `varying vec3 vW; uniform float uTime, uLight, uFowOn, uRain, uNight; uniform sampler2D uFow, uDepth; uniform vec4 uL[48]; uniform vec3 uLC[48];
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.0), f.x), f.y); }
      void main(){
        vec2 p = vW.xz * .11;
        float r = n(p + vec2(uTime*.32, uTime*.18)) * .6 + n(p*2.4 - vec2(uTime*.22, uTime*.38)) * .4;
        vec3 c = mix(vec3(.07,.34,.46), vec3(.24,.62,.66), r);
        c += smoothstep(.8, .97, r) * .32;
        /* shoreline: shallow water turns lighter and a band of foam laps against the bank */
        float dep = texture2D(uDepth, (vW.xz + ${WHALF.toFixed(1)}) / ${WORLD.toFixed(1)}).r * 3.0;
        c = mix(c, vec3(.36,.66,.62), smoothstep(1.2, .2, dep) * .45);
        float wave = sin(dep * 9.0 - uTime * 2.4 + n(vW.xz * .3) * 4.0) * .5 + .5;
        float foam = smoothstep(.95, .1, dep) * smoothstep(.45, .9, wave) * (.55 + .45 * n(vW.xz * .7 + uTime * .4));
        /* ripple rings: little circles spreading on the water, many more in the rain */
        vec2 cell = floor(vW.xz / 4.0), fr = fract(vW.xz / 4.0) - .5;
        float rnd = h(cell), ph = fract(uTime * (.35 + rnd * .3) + rnd * 7.0);
        float ring = smoothstep(.06, 0.0, abs(length(fr - (vec2(h(cell + 3.1), h(cell + 7.7)) - .5) * .5) - ph * .45)) * (1.0 - ph);
        ring *= step(1.0 - (.12 + uRain * .8), rnd);
        c *= uLight;
        c += (foam * .55 + ring * .35) * max(uLight, .35) * vec3(.92,.97,1.0);
        /* torch and campfire light reflected on the water at night: a shimmering streak */
        vec3 refl = vec3(0.0);
        for (int i = 0; i < 48; i++) { vec4 L = uL[i]; if (L.w <= 0.0) continue; vec2 d = vW.xz - L.xy; float k = 1.0 - length(vec2(d.x, d.y * .45)) / (L.z * 1.4); if (k <= 0.0) continue; refl += uLC[i] * k * k * L.w * (.55 + .45 * n(vW.xz * vec2(.6, 2.2) + vec2(0.0, uTime * 1.5))); }
        c += refl * .9;
        ${MAP_TYPE === 'volcano' ? `/* lava: slow glowing flow with a dark cooling crust, lit from within (ignores daylight) */
        float fl = n(vW.xz * .07 + vec2(uTime * .05, uTime * .03)) * .6 + n(vW.xz * .19 - vec2(uTime * .08, -uTime * .04)) * .4;
        float cr1 = abs(n(vW.xz * .32 + vec2(uTime * .03, 0.0)) - .5), cr2 = abs(n(vW.xz * .71 - vec2(0.0, uTime * .02)) - .5);
        float crust = smoothstep(.06, .015, cr1) * .8 + smoothstep(.045, .01, cr2) * .5 + smoothstep(.62, .8, n(vW.xz * .05 + 7.0)) * .55;
        c = mix(vec3(1.0, .42, .06), vec3(1.0, .82, .32), smoothstep(.3, .8, fl));
        c = mix(c, vec3(.16, .07, .05), clamp(crust, 0.0, 1.0) * .85) + vec3(1.0, .5, .1) * smoothstep(.9, .2, dep) * .35;` : ''}
        ${MAP_TYPE === 'demon' ? `/* the abyss under the floating island: deep violet, slow swirling glow and twinkling spirit lights far below */
        float sw = n(vW.xz * .012 + vec2(uTime * .01, -uTime * .008)) * .6 + n(vW.xz * .045 - vec2(uTime * .02, 0.0)) * .4;
        c = mix(vec3(.012, .01, .02), vec3(.1, .07, .14), smoothstep(.35, .9, sw)) + vec3(.05, .14, .1) * smoothstep(.8, .96, n(vW.xz * .02 + 9.0 + uTime * .015)) * .4;
        vec2 sc = floor(vW.xz / 3.0); float st = h(sc); c += vec3(.6, .8, .7) * step(.993, st) * (.35 + .35 * sin(uTime * (1.5 + st * 3.0) + st * 40.0));
        c += vec3(.22, .18, .3) * smoothstep(1.4, .0, dep) * .45;` : ''}
        ${MAP_TYPE === 'snow' ? `/* frozen river: pale ice with white frost and cracks */
        float fr2 = n(vW.xz * .09) * .6 + n(vW.xz * .4) * .4, crk = smoothstep(.02, 0.0, abs(n(vW.xz * .16) - .5)) * .6;
        c = mix(vec3(.62,.8,.9), vec3(.9,.96,1.0), fr2) * max(uLight, .3) - crk * vec3(.25,.18,.1) + smoothstep(1.0, .1, dep) * .25;` : ''}
        c *= mix(1.0, texture2D(uFow, (vW.xz + 450.0) / 900.0).r, uFowOn);
        gl_FragColor = vec4(c, ${MAP_TYPE === 'volcano' || MAP_TYPE === 'snow' || MAP_TYPE === 'demon' ? '1.0' : '.8'});
      }`
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD).rotateX(-Math.PI / 2), waterMat);
  water.position.y = -.55; water.renderOrder = 1; scene.add(water);

  /* ---------- trees (instanced) ---------- */
  progress('กำลังปลูกป่า…', 68);
  const PAL = {
    neutral: ['#3f7a34', '#4b8a3a', '#2f6a32', '#5a9440'],
    human: ['#4f8f3a', '#5fa046', '#3e7f35', '#78a848'],
    demon: ['#5a2a26', '#3d2826', '#70352a', '#4a302a'],
    elf: ['#9a7ad8', '#c28ad8', '#3f9a7a', '#58b08a', '#e0a0d0'],
    orc: ['#7f8a3a', '#9a9440', '#6b7a35', '#a88a48']
  };
  const ROUND = { neutral: .35, human: .5, demon: .1, elf: .7, orc: .45 };
  const trees = [];
  const STEP = mobile ? 7 : 5.6, TRIES = Math.round(SIZE * SIZE / (STEP * STEP) * 1.35);
  for (let n = 0; n < TRIES; n++) {
    const tx = (rand() - .5) * SIZE, tz = (rand() - .5) * SIZE;   // fully random spots: natural clumps and gaps
    const d = forestDensity(tx, tz); if (d < .02) continue;
    if (rand() > d * .78) continue;
    if (treeBlocked(tx, tz)) continue;
    let best = 'neutral', bw = .35;
    for (const b of BASES) { const w = smooth(260, 80, Math.hypot(tx - b.x, tz - b.z)); if (w > bw) { bw = w; best = b.race; } }
    if (best !== 'neutral' && rand() > bw + .25) best = 'neutral';
    const pal = PAL[best], big = rand();
    trees.push({ x: tx, z: tz, s: (mobile ? .95 : .8) + big * big * .9, ry: rand() * 6.28, round: rand() < ROUND[best], col: pal[Math.floor(rand() * pal.length)], dead: best === 'demon', race: best });
  }
  const trunkG = new THREE.CylinderGeometry(.28, .44, 2.4, 5).translate(0, 1.2, 0);
  const coneG = mergeGeometries([new THREE.ConeGeometry(2.1, 3.6, 7).translate(0, 3.3, 0), new THREE.ConeGeometry(1.5, 2.8, 7).translate(0, 5.1, 0)]);
  const roundG = mergeGeometries([new THREE.IcosahedronGeometry(2.2, 0).translate(0, 3.7, 0), new THREE.IcosahedronGeometry(1.5, 0).translate(.9, 4.7, .3)]);
  /* trees are split into map chunks (one instanced mesh set per chunk) so three.js can skip chunks outside the camera view */
  const CH = 6, CW = SIZE / CH, chunks = [];
  const chunkOf = t => Math.min(CH - 1, Math.max(0, Math.floor((t.x + HALF) / CW))) + Math.min(CH - 1, Math.max(0, Math.floor((t.z + HALF) / CW))) * CH;
  for (let c = 0; c < CH * CH; c++) chunks.push({ list: [] });
  for (const t of trees) { t.ch = chunkOf(t); chunks[t.ch].list.push(t); }
  const trunkMat = std('#6b4a2e'), leafMat = std('#ffffff');
  const M4 = new THREE.Matrix4(), Qt = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
  for (const ck of chunks) {
    const L = ck.list, nR = L.filter(t => t.round).length;
    ck.trunk = new THREE.InstancedMesh(trunkG, trunkMat, Math.max(1, L.length)); ck.cone = new THREE.InstancedMesh(coneG, leafMat, Math.max(1, L.length - nR)); ck.round = new THREE.InstancedMesh(roundG, leafMat, Math.max(1, nR));
    ck.trunk.count = L.length; ck.cone.count = L.length - nR; ck.round.count = nR;
    let ic = 0, ir = 0;
    L.forEach((t, i) => {
      t.y = heightAt(t.x, t.z);
      M4.compose(V.set(t.x, t.y, t.z), Qt.setFromAxisAngle(Y, t.ry), S.setScalar(t.s));
      ck.trunk.setMatrixAt(i, M4); ck.trunk.setColorAt(i, C.set(t.dead ? '#3a2a24' : '#8a6a48'));
      C.set(t.col).offsetHSL(0, 0, (rand() - .5) * .06);
      t.ti = i; t.wood = 50; t.leaf = C.getHex();
      if (t.round) { t.fi = ir; ck.round.setMatrixAt(ir, M4); ck.round.setColorAt(ir++, C); } else { t.fi = ic; ck.cone.setMatrixAt(ic, M4); ck.cone.setColorAt(ic++, C); }
    });
    for (const im of [ck.trunk, ck.cone, ck.round]) { if (!im.count) continue; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = !mobile; scene.add(im); }
  }
  let preShade = null, shadeSprite = null, curGroundFn = null;
  /* soft canopy shade painted onto the ground under every tree (overlapping splats = deep, natural forest floor with soft ragged edges) */
  {
    const pxu = TEX / WORLD, R = Math.max(7, Math.round(4.4 * pxu)), sp = document.createElement('canvas'); sp.width = sp.height = R * 2;
    const sx = sp.getContext('2d'), gr = sx.createRadialGradient(R, R, 0, R, R, R);
    gr.addColorStop(0, 'rgba(30,44,18,0.62)'); gr.addColorStop(.5, 'rgba(30,44,18,0.36)'); gr.addColorStop(1, 'rgba(38,52,24,0)');
    sx.fillStyle = gr; sx.fillRect(0, 0, R * 2, R * 2);
    preShade = gx.getImageData(0, 0, TEX, TEX); shadeSprite = sp;
    gx.save(); gx.globalCompositeOperation = 'multiply';
    for (const t of trees) {
      const k = t.s * (1.1 + rand() * .5), w = R * 2 * k, cx = (t.x + WHALF) * pxu + 1.2 * pxu, cz = (t.z + WHALF) * pxu + .8 * pxu;   // nudged away from the sun
      t.sh = [cx - w / 2, cz - w / 2, w, .75 + rand() * .25]; gx.globalAlpha = t.sh[3]; gx.drawImage(sp, t.sh[0], t.sh[1], w, w);
    }
    gx.restore(); gtex.needsUpdate = true;
  }
  const groundBase = gx.getImageData(0, 0, TEX, TEX);   // the summer ground, kept for seasonal repaints
  /* a felled tree disappears completely (no stump) and its shade is lifted off the ground */
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function clearShade(t) {
    if (!t.sh || !preShade) return;
    const [sx0, sz0, w] = t.sh, x0 = Math.max(0, Math.floor(sx0) - 1), z0 = Math.max(0, Math.floor(sz0) - 1), x1 = Math.min(TEX, Math.ceil(sx0 + w) + 1), z1 = Math.min(TEX, Math.ceil(sz0 + w) + 1), W = x1 - x0, H = z1 - z0;
    if (W <= 0 || H <= 0) return;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const cx = c.getContext('2d'), reg = cx.createImageData(W, H);
    for (let j = 0; j < H; j++) reg.data.set(preShade.data.subarray(((z0 + j) * TEX + x0) * 4, ((z0 + j) * TEX + x1) * 4), j * W * 4);
    cx.putImageData(reg, 0, 0); cx.globalCompositeOperation = 'multiply';
    for (const o of trees) { if (o === t || o.wood <= 0 || !o.sh) continue; const [ox, oz, ow, oa] = o.sh; if (ox > x1 || oz > z1 || ox + ow < x0 || oz + ow < z0) continue; cx.globalAlpha = oa; cx.drawImage(shadeSprite, ox - x0, oz - z0, ow, ow); }
    const out = cx.getImageData(0, 0, W, H);
    for (let j = 0; j < H; j++) groundBase.data.set(out.data.subarray(j * W * 4, (j + 1) * W * 4), ((z0 + j) * TEX + x0) * 4);
    if (curGroundFn) curGroundFn(out.data, W);
    gx.putImageData(out, x0, z0); gtex.needsUpdate = true;
  }
  function fellTree(t) {
    const ck = chunks[t.ch], f = t.round ? ck.round : ck.cone;
    f.setMatrixAt(t.fi, ZERO); f.instanceMatrix.needsUpdate = true;
    ck.trunk.setMatrixAt(t.ti, ZERO); ck.trunk.instanceMatrix.needsUpdate = true;
    t.wood = 0; clearShade(t);
  }
  await tick();

  /* ---------- rocks ---------- */
  const rocks = [];
  for (let i = 0; i < (mobile ? 260 : 600); i++) {
    const x = (rand() - .5) * (SIZE + 40), z = (rand() - .5) * (SIZE + 40);
    const edge = Math.max(Math.abs(x), Math.abs(z));
    if (edge < HALF - 30 && rand() < .7) continue;
    if (edge < HALF && (pathOpen(x, z) < 2 || BASES.some(b => Math.hypot(x - b.x, z - b.z) < 44) || MINES.some(m => Math.hypot(x - m.x, z - m.z) < 16) || Math.hypot(x, z) < ISLAND_R + 12)) continue;
    if (waterMask(x, z) > .3) continue;
    rocks.push({ x, z });
  }
  const rockIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), std('#ffffff', { roughness: 1 }), rocks.length);
  rocks.forEach((r, i) => {
    const s = 1 + rand() * 2.6;
    M4.compose(V.set(r.x, heightAt(r.x, r.z) + s * .2, r.z), Qt.setFromEuler(new THREE.Euler(rand() * 3, rand() * 3, rand() * 3)), S.set(s * (1 + rand() * .6), s * (.5 + rand() * .5), s * (1 + rand() * .6)));
    rockIM.setMatrixAt(i, M4); rockIM.setColorAt(i, C.setHSL(.08 + rand() * .04, .08 + rand() * .08, .38 + rand() * .16));
  });
  rockIM.castShadow = rockIM.receiveShadow = true; scene.add(rockIM);

  /* ---------- gold mines ---------- */
  progress('กำลังขุดเหมืองทอง…', 76);
  const rockMat = std('#7d7466'), goldMat = std('#f2c14e', { emissive: '#8a5a08', emissiveIntensity: .55, roughness: .35, metalness: .4 }), woodMat = std('#5a3f26'), darkMat = std('#120e0c', { roughness: 1 });
  const mineMeshes = [];
  const moundG = new THREE.DodecahedronGeometry(7, 1), crystalG = new THREE.OctahedronGeometry(1.1, 0);
  for (const m of MINES) {
    const g = new THREE.Group(); g.position.set(m.x, heightAt(m.x, m.z), m.z); g.rotation.y = Math.atan2(-m.x, -m.z); scene.add(g); mineMeshes.push(g);
    const mound = mk(moundG, rockMat, 0, 1.2, 0, g); mound.scale.set(1.15, .62, 1);
    for (let k = 0; k < 7; k++) { const a = rand() * 6.28, rr = 3 + rand() * 4; const c = mk(crystalG, goldMat, Math.cos(a) * rr, 3.2 + rand() * 1.6, Math.sin(a) * rr * .8, g); c.scale.set(.8, 1.4 + rand(), .8); c.rotation.set(rand(), rand() * 3, rand() * .6); }
    mk(new THREE.BoxGeometry(.6, 4.4, .6), woodMat, -2.3, 2.2, 6.6, g); mk(new THREE.BoxGeometry(.6, 4.4, .6), woodMat, 2.3, 2.2, 6.6, g);
    mk(new THREE.BoxGeometry(6, .7, .8), woodMat, 0, 4.5, 6.6, g); mk(new THREE.BoxGeometry(4, 3.8, 1), darkMat, 0, 1.9, 6.2, g);
    if (m.kind === 'main') { const cart = mk(new THREE.BoxGeometry(2.4, 1.2, 1.6), woodMat, 4.6, .9, 9, g); mk(crystalG, goldMat, 0, .9, 0, cart).scale.set(.7, .6, .7); }
  }

  /* ---------- creep camps ---------- */
  const stoneG = new THREE.DodecahedronGeometry(.9, 0), stoneMat = std('#8a8478');
  const fireMat = new THREE.MeshBasicMaterial({ color: '#ffb347' }), fireG = new THREE.ConeGeometry(.9, 2.4, 6);
  for (const c of CAMPS) {
    const g = new THREE.Group(); g.position.set(c.x, heightAt(c.x, c.z), c.z); scene.add(g);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; mk(stoneG, stoneMat, Math.cos(a) * 7.5, .4, Math.sin(a) * 7.5, g).scale.setScalar(.8 + rand() * .6); }
    mk(new THREE.CylinderGeometry(1.6, 1.8, .5, 8), darkMat, 0, .25, 0, g);
    const f = new THREE.Mesh(fireG, fireMat); f.position.y = 1.6; g.add(f); anim.push(t => { f.scale.set(1 + Math.sin(t * 13 + c.x) * .12, 1 + Math.sin(t * 9 + c.z) * .22, 1); });
    const tentCol = c.level === 3 ? '#7a3b2e' : '#6b5a3a';
    const tent = mk(new THREE.ConeGeometry(3, 4, 4), std(tentCol), 4.2, 2, -3.4, g); tent.rotation.y = .6;
    const bones = mk(new THREE.CylinderGeometry(.18, .18, 6, 5), std('#c8bea8'), -3.5, 3, 2.5, g); bones.rotation.z = .1;
    mk(new THREE.BoxGeometry(2.6, 1.6, .1), std(c.level === 3 ? '#a33a2a' : '#8a7a3a', { side: THREE.DoubleSide }), -2.2, 5, 2.5, g);
  }

  /* ---------- bridges ---------- */
  progress('กำลังสร้างสะพาน…', 82);
  /* old, rotting rope-and-plank bridges: sagging deck, missing and broken planks, leaning posts, mossy wood */
  const postMat = std('#4a3620');
  const rotMats = ['#7a6a55', '#6b5c48', '#5a4b3a', '#6a7048', '#827358'].map(c => std(c, { roughness: 1 }));
  const wetMat = std('#2e261d', { roughness: 1 }), mossMat = std('#56703a', { roughness: 1 });
  const plankG = new THREE.BoxGeometry(1.25, .22, 1), pileG = new THREE.CylinderGeometry(.35, .45, 1, 6), railG = new THREE.BoxGeometry(1, .26, .26);
  const bridgeList = [];
  for (const b of BRIDGES) {
    let { x, z } = b;
    if (!b.diag) { if (b.rot === 0) x = riverX(z); else z = riverZ(x); }
    const W = b.diag ? 6.5 : 9, L = b.len, half = L / 2; bridgeList.push({ x, z, rot: b.rot, len: L, w: W });
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = b.rot; scene.add(g);
    const sag = p => .62 - .38 * (1 - (p / half) ** 2);
    // stringers under the planks (seen through the gaps)
    for (const sz of [-1, 1]) { const st = mk(new THREE.BoxGeometry(L, .45, .5), wetMat, 0, .2, sz * (W / 2 - 1.1), g); st.rotation.x = (rand() - .5) * .05; }
    // pilings standing in the water, some leaning
    for (let p = -half + 4; p <= half - 4; p += 7 + rand() * 3) for (const sz of [-1, 1]) {
      const pl = mk(pileG, wetMat, p, -1, sz * (W / 2 - .9), g); pl.scale.y = 3.4; pl.rotation.set((rand() - .5) * .25, 0, (rand() - .5) * .25);
    }
    // deck planks
    for (let p = -half + .7; p < half - .5; p += 1.38) {
      const r = rand();
      if (r < .13 && Math.abs(p) < half - 3) continue;                 // missing plank
      const pk = mk(plankG, rotMats[Math.floor(rand() * rotMats.length)], p + (rand() - .5) * .2, sag(p) + (rand() - .5) * .08, 0, g);
      let w = W - rand() * .8; if (r < .25) { w = W * (.35 + rand() * .3); pk.position.z = (rand() < .5 ? -1 : 1) * (W - w) / 2; }  // broken short plank
      pk.scale.z = w; pk.rotation.set((rand() - .5) * .12, (rand() - .5) * .14, (rand() - .5) * .1);
      if (rand() < .18) { const m = mk(new THREE.BoxGeometry(.9, .06, 1.2 + rand() * 1.5), mossMat, pk.position.x, pk.position.y + .13, (rand() - .5) * (W - 2), g); m.castShadow = false; }
    }
    // railings: posts every ~5, some missing or leaning; rails between them, some gone or hanging
    for (const sz of [-1, 1]) {
      let prev = null;
      for (let p = -half + .8; p <= half - .5; p += 4.6 + rand() * 1.2) {
        if (rand() < .22 && Math.abs(p) > 2 && Math.abs(p) < half - 2) { prev = null; continue; }
        const lean = (rand() - .5) * .45, hgt = 1.6 + rand() * .7;
        const post = mk(new THREE.BoxGeometry(.4, hgt, .4), rotMats[2], p, sag(p) + hgt / 2, sz * (W / 2 - .2), g); post.rotation.set(sz * Math.abs(lean) * .6, 0, lean * .5);
        const top = { x: p, y: sag(p) + hgt - .15 };
        if (prev && rand() > .28) {
          const dx = top.x - prev.x, dy = top.y - prev.y, len = Math.hypot(dx, dy);
          const rail = mk(railG, rotMats[Math.floor(rand() * 3)], (top.x + prev.x) / 2, (top.y + prev.y) / 2, sz * (W / 2 - .2), g);
          rail.scale.x = len; rail.rotation.z = Math.atan2(dy, dx);
          if (rand() < .25) { rail.scale.x = len * .55; rail.position.x = prev.x + len * .27; rail.position.y -= .5; rail.rotation.z -= .5 + rand() * .4; }   // snapped rail hanging down
        }
        prev = top;
      }
    }
  }

  /* ---------- watchtowers on river islets ---------- */
  const towerStone = std('#9a948a'), roofMat = std('#5b6170');
  for (const t of TOWERS) {
    const g = new THREE.Group(); g.position.set(t.x, Math.max(heightAt(t.x, t.z), 0), t.z); scene.add(g);
    mk(new THREE.CylinderGeometry(4.6, 5.2, 2, 8), towerStone, 0, 1, 0, g);
    mk(new THREE.CylinderGeometry(2.6, 3.2, 12, 8), towerStone, 0, 8, 0, g);
    mk(new THREE.CylinderGeometry(3.8, 3.4, .9, 8), postMat, 0, 14.4, 0, g);
    mk(new THREE.ConeGeometry(4.2, 4.2, 8), roofMat, 0, 17, 0, g);
    mk(new THREE.BoxGeometry(.2, 2.2, 1.6), std('#e8e4d8', { side: THREE.DoubleSide }), 2.8, 11, 0, g);
  }

  /* ---------- boss island ---------- */
  progress('กำลังปลุก' + BOSS.name + '…', 88);
  const pillarMat = std('#a49c8c'), runeMat = new THREE.MeshBasicMaterial({ color: '#b48cff', transparent: true, opacity: .55 });
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * 6.28 + .2, h = k % 3 === 1 ? 4 + rand() * 3 : 10 + rand() * 3;
    const p = mk(new THREE.CylinderGeometry(1.3, 1.6, h, 7), pillarMat, Math.cos(a) * 33, h / 2, Math.sin(a) * 33); p.rotation.z = (rand() - .5) * .08;
    if (h > 9) mk(new THREE.BoxGeometry(3.6, .9, 3.6), pillarMat, Math.cos(a) * 33, h + .4, Math.sin(a) * 33);
  }
  const rune = new THREE.Mesh(new THREE.RingGeometry(18, 19.4, 64).rotateX(-Math.PI / 2), runeMat); rune.position.y = 1.02; scene.add(rune);
  mk(new THREE.CylinderGeometry(6, 7, 1.6, 8), pillarMat, 0, 1.4, 0);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 0), new THREE.MeshStandardMaterial({ color: '#c9a2ff', emissive: '#7a3cff', emissiveIntensity: 1.4, flatShading: true }));
  crystal.position.y = 7; crystal.scale.set(1, 1.7, 1); scene.add(crystal);
  anim.push(t => { crystal.rotation.y = t * .6; crystal.position.y = 7 + Math.sin(t * 1.4) * .6; runeMat.opacity = .35 + Math.sin(t * 2) * .2; });

  /* ---------- base sites: just a banner marking where you start ---------- */
  const flags = [];
  for (const b of BASES) {
    if (b.race === PLAYER_RACE) continue;   // your town hall stands here
    const R = RACES[b.race], col = new THREE.Color(R.color);
    const g = new THREE.Group(); g.position.set(b.x, .4, b.z); scene.add(g);
    mk(new THREE.CylinderGeometry(.32, .4, 16, 6), postMat, 0, 8, 0, g);
    const fg = new THREE.PlaneGeometry(7, 4.2, 10, 4).translate(3.5, 0, 0);
    const flag = new THREE.Mesh(fg, fow.patch(new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .7 })));
    flag.position.y = 13.4; flag.castShadow = true; g.add(flag); flags.push({ flag, base: fg.attributes.position.array.slice(), ph: b.x * .1 });
  }
  anim.push(t => {
    for (const f of flags) {
      const a = f.flag.geometry.attributes.position, src = f.base;
      for (let i = 0; i < a.count; i++) { const x = src[i * 3]; a.array[i * 3 + 2] = Math.sin(x * .9 - t * 4 + f.ph) * .35 * (x / 7); }
      a.needsUpdate = true;
    }
  });

  /* ---------- landmarks (labels, info, minimap) ---------- */
  const landmarks = [];
  const MK = { main: 'เหมืองหลักในฐาน', near: 'เหมืองสำรองใกล้ฐาน', mid: 'เหมืองสำรองกลางเขต' };
  for (const m of MINES) landmarks.push({ type: 'mine', x: m.x, z: m.z, r: 12, name: 'เหมืองทอง', sub: MK[m.kind], lines: [`ทองคงเหลือ ${m.gold.toLocaleString()}`, m.kind === 'main' ? 'อยู่ในฐานเริ่มต้น' : 'สร้างฐานย่อยข้างเหมืองเพื่อขยายเศรษฐกิจ'] });
  for (const c of CAMPS) landmarks.push({ type: 'camp', x: c.x, z: c.z, r: 10, name: 'แคมป์มอนสเตอร์', sub: `ระดับ ${c.level} ${c.level === 3 ? '(ยาก)' : '(ปานกลาง)'}`, lines: ['ฆ่าแล้วได้ทอง + EXP ฮีโร่', c.level === 3 ? 'ยักษ์ป่าและโจรเฝ้าอยู่' : 'โจรป่าเฝ้าอยู่'] });
  for (const t of TOWERS) landmarks.push({ type: 'tower', x: t.x, z: t.z, r: 9, name: 'หอสังเกตการณ์', sub: 'ยืนข้างหอเพื่อยึด', lines: ['ยึดแล้วเห็นพื้นที่รอบสะพาน', 'อยู่บนเกาะเล็กกลางแม่น้ำ'] });
  landmarks.push({ type: 'boss', x: BOSS.x, z: BOSS.z, r: 30, name: 'บอสกลาง: ' + BOSS.name, sub: 'เกาะกลางแผนที่', lines: ['ฆ่าได้: ทั้งทีมตีแรง +10% และทองคนละ 500', 'ฮีโร่ที่ฆ่าได้มงกุฎอัสนี'] });
  for (const b of BASES) if (b.race !== PLAYER_RACE) landmarks.push({ type: 'base', race: b.race, x: b.x, z: b.z, r: 44, name: 'ฐาน' + RACES[b.race].name, sub: `ทีม ${RACES[b.race].team} · จุดเกิด`, lines: ['ฐานเริ่มต้นของฝ่ายตรงข้าม', 'บอทจะมาในรอบที่ 3'] });

  progress('เกือบเสร็จแล้ว…', 94);
  return {
    terrain, groundCanvas: gc, landmarks, trees, waterMat, fellTree, mineMeshes, bridges: bridgeList, groundBase, groundTex: gtex,
    /* recolour every tree's foliage: fn(tree) -> THREE.Color */
    treeGeo: { trunkG, coneG, roundG, trunkMat },
    recolorTrees(fn) { for (const ck of chunks) { for (const t of ck.list) (t.round ? ck.round : ck.cone).setColorAt(t.fi, (c => (t.cur = c.getHex(), c))(fn(t))); for (const im of [ck.cone, ck.round]) if (im.instanceColor) im.instanceColor.needsUpdate = true; } },
    /* repaint the ground from the kept summer pixels: fn(data) edits a copy in place */
    groundLayer(fn) { const c = document.createElement('canvas'); c.width = groundBase.width; c.height = groundBase.height; const img = new ImageData(new Uint8ClampedArray(groundBase.data), groundBase.width, groundBase.height); fn(img.data, img.width); c.getContext('2d').putImageData(img, 0, 0); return c; },
    blendGround(a, b, p) { gx.save(); gx.globalCompositeOperation = 'copy'; gx.globalAlpha = 1; gx.drawImage(a, 0, 0); gx.globalCompositeOperation = 'source-over'; if (p > 0) { gx.globalAlpha = p; gx.drawImage(b, 0, 0); } gx.restore(); gtex.needsUpdate = true; },
    repaintGround(fn) { curGroundFn = fn; const img = new ImageData(new Uint8ClampedArray(groundBase.data), groundBase.width, groundBase.height); fn(img.data, img.width); gx.putImageData(img, 0, 0); gtex.needsUpdate = true; },
    tick(t) { waterMat.uniforms.uTime.value = t; for (const f of anim) f(t); }
  };
}

