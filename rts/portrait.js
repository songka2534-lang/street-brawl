/* Live 3D portrait of the selected unit, drawn on a small canvas laid over the HUD's portrait box (.por).
   The unit just idles in the picture; chibi figures are framed head and chest, tall people head and shoulders. */
export function makePortrait(THREE, game) {
  const cv = document.createElement('canvas');
  Object.assign(cv.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', zIndex: 30, borderRadius: '6px', display: 'none' });
  document.body.appendChild(cv);
  let ren = null;
  try { ren = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); ren.outputColorSpace = THREE.SRGBColorSpace; ren.debug.checkShaderErrors = false; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); } catch (e) { console.warn('portrait', e); }
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#5a6a4a', 1.5));
  const key = new THREE.DirectionalLight('#fff2dc', 2.2); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight('#9cc8ff', 1.1); rim.position.set(-4, 3, -3); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, .05, 200);
  let cur = null, curKey = null, acc = 0, w0 = 0, h0 = 0;
  function build(u) {
    if (cur) { scene.remove(cur.root); cur.root.traverse(o => { if (o.isMesh && o.material && o.material.dispose) [].concat(o.material).forEach(m => m.dispose()); }); }
    cur = null; curKey = null;
    let m; try { m = game.unitModel(u.kind, u.owner); } catch (e) { console.warn('portrait', e); return; }
    m.root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; } if (o.geometry && o.geometry.type === 'TorusGeometry') o.visible = false; });
    m.root.rotation.y = .45; scene.add(m.root); m.tick(.1);
    m.root.updateMatrixWorld(true); const bb = new THREE.Box3(); m.root.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); });
    const H = bb.max.y - bb.min.y, c = bb.getCenter(new THREE.Vector3());
    // what to fit in the picture: chibi = head and chest, people = head and shoulders, beasts and machines = all of it
    const span = m.chibi ? H * .62 : m.person ? H * .36 : Math.max(H, bb.max.x - bb.min.x, bb.max.z - bb.min.z) * .9;
    const ty = m.chibi ? bb.max.y - H * .34 : m.person ? bb.max.y - H * .16 : c.y;
    const d = span / 2 / Math.tan(cam.fov * Math.PI / 360) * 1.05;
    cam.position.set(c.x + d * .18, ty + span * .06, c.z + d); cam.lookAt(c.x, ty, c.z);
    cur = m; curKey = u.kind + ':' + u.owner;
  }
  /* call every frame: el = the .por element (or null), u = the single selected unit (or null) */
  function update(dt, el, u) {
    const r = el && u && u.type === 'unit' && !u.dead && ren ? el.getBoundingClientRect() : null;
    if (!r || r.width < 8) { cv.style.display = 'none'; return; }
    if (curKey !== u.kind + ':' + u.owner) build(u);
    if (!cur) { cv.style.display = 'none'; return; }
    cv.style.display = 'block'; cv.style.transform = `translate(${r.left + 2}px,${r.top + 2}px)`;
    const w = Math.round(r.width - 4), h = Math.round(r.height - 4);
    if (w !== w0 || h !== h0) { w0 = w; h0 = h; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    acc += dt; if (acc < 1 / 30) return;   // 30 fps is plenty for a portrait
    cur.tick(acc); acc = 0; ren.render(scene, cam);
  }
  return { update };
}
