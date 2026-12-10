/* Fog of war: a 225 x 225 grid over the 900 x 900 map.
   Each cell is unknown (black), explored (dim) or visible now (bright).
   The grid is uploaded as a texture that every world material samples. */

export function createFow(THREE) {
  const G = 225, CELL = 900 / G, DARK = 4, SEEN = 112;
  const data = new Uint8Array(G * G).fill(DARK);
  const explored = new Uint8Array(G * G);
  const light = new Float32Array(G * G);
  const tex = new THREE.DataTexture(data, G, G, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  const U = { uFow: { value: tex }, uFowOn: { value: 1 } };
  let on = true;

  /* make a built-in three.js material darken by the fog grid */
  function inject(sh) {
    sh.uniforms.uFow = U.uFow; sh.uniforms.uFowOn = U.uFowOn;
    sh.vertexShader = 'varying vec3 vFowW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 fowP = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    fowP = instanceMatrix * fowP;
  #endif
  vFowW = (modelMatrix * fowP).xyz;`);
    sh.fragmentShader = 'varying vec3 vFowW;\nuniform sampler2D uFow;\nuniform float uFowOn;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>',
      `gl_FragColor.rgb *= mix(1.0, texture2D(uFow, (vFowW.xz + 450.0) / 900.0).r, uFowOn);
  #include <tonemapping_fragment>`);
  }
  function patch(mat) {
    mat.onBeforeCompile = inject;
    mat.customProgramCacheKey = () => 'fow1';
    return mat;
  }

  /* sources: [{x, z, r}] — call ~8 times a second */
  function update(sources) {
    light.fill(0);
    for (const s of sources) {
      const i0 = Math.max(0, Math.floor((s.x - s.r + 450) / CELL)), i1 = Math.min(G - 1, Math.ceil((s.x + s.r + 450) / CELL));
      const j0 = Math.max(0, Math.floor((s.z - s.r + 450) / CELL)), j1 = Math.min(G - 1, Math.ceil((s.z + s.r + 450) / CELL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const cx = -450 + (i + .5) * CELL, cz = -450 + (j + .5) * CELL;
        const d = Math.hypot(cx - s.x, cz - s.z);
        if (d > s.r) continue;
        const t = Math.min(1, (s.r - d) / 10), k = j * G + i;
        if (t > light[k]) light[k] = t;
        if (t > .3) explored[k] = 1;
      }
    }
    for (let k = 0; k < G * G; k++) {
      const base = on ? (explored[k] ? SEEN : DARK) : 255;
      const target = Math.max(base, base + (255 - base) * light[k]);
      data[k] = Math.round(data[k] + (target - data[k]) * .45);
    }
    tex.needsUpdate = true;
  }

  const at = (x, z) => { const i = Math.floor((x + 450) / CELL), j = Math.floor((z + 450) / CELL); if (i < 0 || j < 0 || i >= G || j >= G) return 0; return data[j * G + i]; };
  const isExplored = (x, z) => !on || at(x, z) > DARK + 30;
  const isVisible = (x, z) => !on || at(x, z) > 200;

  /* draw the fog onto a minimap 2D context of size w x h */
  const mc = document.createElement('canvas'); mc.width = mc.height = G;
  const mx = mc.getContext('2d'), img = mx.createImageData(G, G);
  function drawMinimap(ctx, w, h) {
    if (!on) return;
    for (let k = 0; k < G * G; k++) { img.data[k * 4 + 3] = Math.round((1 - data[k] / 255) * 250); }
    mx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(mc, 0, 0, w, h);
  }

  function setOn(v) { on = v; U.uFowOn.value = v ? 1 : 0; }
  return { uniforms: U, inject, patch, update, isExplored, isVisible, drawMinimap, setOn, get on() { return on; } };
}
