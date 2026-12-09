/* Asni Valley · 3D effects: low-poly smoke, glow, light beams, shock rings, sparks, goo, bone claws, bats.
   Every effect is a real 3D mesh (no flat sprites). makeVFX(THREE, scene, { flash }) → V; call V.tick(dt) every frame. */
export function makeVFX(THREE, scene, opt = {}) {
  const L = [], CAP = opt.cap || 420, R = Math.random, rr = (a, b) => a + R() * (b - a);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), at = p => (typeof p === 'function' ? p() : p);
  const G = { ico: new THREE.IcosahedronGeometry(1, 0), ico1: new THREE.IcosahedronGeometry(1, 1), sph: new THREE.SphereGeometry(1, 16, 12), oct: new THREE.OctahedronGeometry(1, 0),
    tet: new THREE.TetrahedronGeometry(1, 0), cyl: new THREE.CylinderGeometry(1, 1, 1, 14, 1, true), cone: new THREE.ConeGeometry(1, 1, 6), tor: new THREE.TorusGeometry(1, .06, 6, 48),
    box: new THREE.BoxGeometry(1, 1, 1), bat: (() => { const g = new THREE.BufferGeometry(); const v = [0, 0, 0, -1, .35, -.2, -.55, -.15, .1, 0, 0, 0, 1, .35, -.2, .55, -.15, .1, 0, 0, 0, -.55, -.15, .1, -.2, -.05, .35, 0, 0, 0, .55, -.15, .1, .2, -.05, .35];
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })() };
  const add = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  const lit = (c, op = 1, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c, transparent: true, opacity: op, depthWrite: false, flatShading: true }, o));
  const solid = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .05, flatShading: true }, o));
  function push(m, life, upd, end, parent) { (parent || scene).add(m); const o = { m, t: 0, life, upd, end }; L.push(o); if (L.length > CAP) kill(0); return o; }
  function kill(i) { const o = L[i]; L.splice(i, 1); if (o.m.parent) o.m.parent.remove(o.m); o.m.traverse(n => { if (n.material) n.material.dispose(); }); }
  function tick(dt) { for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.t += dt; const k = o.t / o.life; if (k >= 1) { if (o.end) try { o.end(); } catch (e) { } kill(i); continue; } if (o.upd) o.upd(k, dt, o.m, o); } }
  const flash = (p, c, I = 60, dur = .35) => { if (opt.flash) try { opt.flash(p, c, I, dur); } catch (e) { } };

  /* --- smoke: tumbling low-poly puffs, lit by the scene so they read as 3D clouds --- */
  function puff(p, c, o = {}) { const n = o.n || 8, sz = o.size || .7, rise = o.rise === undefined ? 1.2 : o.rise, sp = o.spread === undefined ? 1.4 : o.spread, life = o.life || 1.1, r0 = o.r || .5;
    for (let i = 0; i < n; i++) { const a = R() * 6.283, rr_ = R() * r0, s = sz * rr(.6, 1.3), q = at(p);
      const m = new THREE.Mesh(R() < .5 ? G.ico : G.ico1, o.glow ? add(c, .55) : lit(c, o.op || .85, o.emi ? { emissive: c, emissiveIntensity: o.emi } : {}));
      m.position.set(q.x + Math.cos(a) * rr_, q.y + rr(0, o.h || .4), q.z + Math.sin(a) * rr_); m.scale.setScalar(s * .4); m.rotation.set(R() * 6, R() * 6, R() * 6);
      const v = V3(Math.cos(a) * sp * rr(.3, 1) + (o.vx || 0), rise * rr(.5, 1.3), Math.sin(a) * sp * rr(.3, 1) + (o.vz || 0)), spin = V3(rr(-2, 2), rr(-2, 2), rr(-2, 2)), op0 = m.material.opacity, lf = life * rr(.7, 1.2);
      push(m, lf, (k, dt, m) => { const f = Math.exp(-2.2 * dt); v.x *= f; v.z *= f; v.y *= Math.exp(-1 * dt); m.position.addScaledVector(v, dt); m.rotation.x += spin.x * dt; m.rotation.y += spin.y * dt;
        m.scale.setScalar(s * (.4 + 1.1 * (1 - (1 - k) * (1 - k)))); m.material.opacity = op0 * (k < .12 ? k / .12 : 1 - (k - .12) / .88); }); } }
  /* --- glow: bright core + soft shells + a real point light --- */
  function glow(p, c, o = {}) { const sz = o.size || .6, dur = o.dur || .5, g = new THREE.Group(); const core = new THREE.Mesh(G.sph, add('#ffffff', .95)), sh1 = new THREE.Mesh(G.sph, add(c, .55)), sh2 = new THREE.Mesh(G.sph, add(c, .2));
    core.scale.setScalar(sz * .45); sh1.scale.setScalar(sz); sh2.scale.setScalar(sz * 1.9); g.add(core, sh1, sh2); const q = at(p); g.position.copy(q); if (o.light !== false) flash(q, c, o.I || 50, Math.min(dur, .6));
    return push(g, dur, k => { const q = at(p); g.position.copy(q); const e = o.hold ? Math.min(1, k * 6, (1 - k) * 5) : 1 - k, pu = o.pulse ? 1 + Math.sin(k * o.pulse) * .15 : 1; g.scale.setScalar((o.grow ? .6 + k * o.grow : 1) * pu);
      core.material.opacity = .95 * e; sh1.material.opacity = .55 * e; sh2.material.opacity = .2 * e; }); }
  /* --- projectile: glowing orb with a smoke/glow trail and an arc --- */
  function orb(a, b, c, o = {}, onHit) { const dur = o.dur || .45, sz = o.size || .35, g = new THREE.Group(), core = new THREE.Mesh(G.sph, add('#ffffff', .95)), sh = new THREE.Mesh(G.ico1, add(c, .7)), sh2 = new THREE.Mesh(G.sph, add(c, .22));
    core.scale.setScalar(sz * .5); sh.scale.setScalar(sz); sh2.scale.setScalar(sz * 2); g.add(core, sh, sh2); const A = at(a).clone(); g.position.copy(A); let acc = 0;
    return push(g, dur, (k, dt) => { const B = at(b); g.position.lerpVectors(A, B, k); g.position.y += Math.sin(k * Math.PI) * (o.arc === undefined ? 1 : o.arc); sh.rotation.x += dt * 9; sh.rotation.y += dt * 7;
      acc += dt; if (acc > .03) { acc = 0; if (o.trail === 'smoke') puff(g.position.clone(), o.smoke || c, { n: 1, size: sz * 1.3, rise: .4, spread: .3, life: .6, r: .05, h: 0 }); else glow(g.position.clone(), c, { size: sz * .9, dur: .25, light: false }); } },
      () => { const B = at(b); if (o.boom !== false) { glow(B, c, { size: sz * 3, dur: .3, I: 70 }); sparks(B, c, { n: 8, speed: 5 }); } if (onHit) onHit(); }); }
  /* --- beam: white core + coloured sheath + spiral rings --- */
  function beam(a, b, c, o = {}) { const w = o.w || .25, dur = o.dur || .4, g = new THREE.Group(), core = new THREE.Mesh(G.cyl, add('#ffffff', .9)), sh = new THREE.Mesh(G.cyl, add(c, .55)), sh2 = new THREE.Mesh(G.cyl, add(c, .18));
    g.add(core, sh, sh2); const Y = V3(0, 1, 0), d = V3(), place = () => { const A = at(a), B = at(b), len = A.distanceTo(B); g.position.lerpVectors(A, B, .5); g.quaternion.setFromUnitVectors(Y, d.subVectors(B, A).normalize());
      core.scale.set(w * .35, len, w * .35); sh.scale.set(w, len, w); sh2.scale.set(w * 2.2, len, w * 2.2); }; place();
    return push(g, dur, (k, dt) => { place(); const e = o.hold ? Math.min(1, k * 8, (1 - k) * 6) : 1 - k * k, wob = 1 + Math.sin(k * 60) * .12; core.material.opacity = .9 * e; sh.material.opacity = .55 * e * wob; sh2.material.opacity = .18 * e; }); }
  /* --- shock ring: a 3D torus that rolls outward, with dust --- */
  function wave(p, c, o = {}) { const r = o.r || 4, dur = o.dur || .5, q = at(p), m = new THREE.Mesh(G.tor, add(c, .9)); m.rotation.x = -Math.PI / 2; m.position.set(q.x, q.y + (o.y || .25), q.z);
    const t2 = new THREE.Mesh(G.tor, add('#ffffff', .6)); t2.rotation.x = -Math.PI / 2; t2.position.copy(m.position); scene.add(t2);
    push(t2, dur * .7, k => { const s = .3 + r * .8 * (1 - (1 - k) * (1 - k)); t2.scale.set(s, s, 1 + (1 - k) * 4); t2.material.opacity = .6 * (1 - k); });
    if (o.dust !== false) for (let i = 0; i < (o.nd || 10); i++) { const a = i / (o.nd || 10) * 6.283; puff(V3(q.x + Math.cos(a) * r * .5, q.y, q.z + Math.sin(a) * r * .5), o.dc || '#b8a890', { n: 1, size: .8, rise: .6, spread: 0, vx: Math.cos(a) * r * .9, vz: Math.sin(a) * r * .9, life: .8, r: 0 }); }
    return push(m, dur, k => { const s = .3 + r * (1 - (1 - k) * (1 - k)); m.scale.set(s, s, 1 + (1 - k) * 6); m.material.opacity = .9 * (1 - k); }); }
  /* --- light column --- */
  function pillar(p, c, o = {}) { const r = o.r || 1.2, h = o.h || 8, dur = o.dur || .8, q = at(p), g = new THREE.Group(), a1 = new THREE.Mesh(G.cyl, add(c, .45)), a2 = new THREE.Mesh(G.cyl, add('#ffffff', .5));
    a1.scale.set(r, h, r); a2.scale.set(r * .35, h, r * .35); g.add(a1, a2); g.position.set(q.x, q.y + h / 2, q.z); flash(V3(q.x, q.y + 2, q.z), c, o.I || 80, dur * .6);
    for (let i = 0; i < 10; i++) after(i * dur / 12, () => glow(V3(q.x + rr(-r, r), q.y + rr(0, h * .5), q.z + rr(-r, r)), c, { size: .25, dur: .6, light: false, grow: 0 }));
    return push(g, dur, k => { const e = Math.min(1, k * 8, (1 - k) * 3); a1.material.opacity = .45 * e; a2.material.opacity = .5 * e; g.scale.set(1 + k * .3, 1, 1 + k * .3); g.rotation.y += .05; }); }
  /* --- sparks / shards: tiny glowing octahedra with gravity --- */
  function sparks(p, c, o = {}) { const n = o.n || 10, sp = o.speed || 6, q = at(p);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(R() < .5 ? G.oct : G.tet, add(R() < .3 ? '#ffffff' : c, 1)), s = (o.size || .12) * rr(.6, 1.4); m.scale.setScalar(s); m.position.copy(q);
      const a = R() * 6.283, e = rr(-.2, 1), v = V3(Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + (o.up || 1), Math.sin(a) * Math.cos(e) * sp), gr = o.grav === undefined ? 9 : o.grav;
      push(m, (o.life || .5) * rr(.6, 1.3), (k, dt, m) => { v.y -= gr * dt; m.position.addScaledVector(v, dt); m.rotation.x += dt * 12; m.scale.setScalar(s * (1 - k * .7)); m.material.opacity = 1 - k * k; }); } }
  /* --- chunks of bone / rock --- */
  function debris(p, c, o = {}) { const n = o.n || 8, q = at(p);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(o.bone && R() < .6 ? G.cyl : G.box, solid(c)); const s = (o.size || .22) * rr(.6, 1.4); if (m.geometry === G.cyl) m.scale.set(s * .25, s * 2.2, s * .25); else m.scale.setScalar(s);
      m.material.transparent = true; m.position.copy(q); const a = R() * 6.283, v = V3(Math.cos(a) * rr(2, 5), rr(3, 7), Math.sin(a) * rr(2, 5)), sp = V3(rr(-9, 9), rr(-9, 9), rr(-9, 9)), gy = q.y;
      push(m, o.life || 1.1, (k, dt, m) => { v.y -= 16 * dt; m.position.addScaledVector(v, dt); if (m.position.y < gy) { m.position.y = gy; v.y *= -.35; v.x *= .6; v.z *= .6; } m.rotation.x += sp.x * dt; m.rotation.y += sp.y * dt; m.material.opacity = k > .7 ? (1 - k) / .3 : 1; }); } }
  /* --- swept blade arc (a thick 3D crescent) --- */
  function slash(p, yaw, c, o = {}) { const r = o.r || 2.2, arc = o.arc || 2.4, q = at(p), geo = new THREE.TorusGeometry(r, o.th || .14, 5, 32, arc), m = new THREE.Mesh(geo, add(c, .95)), m2 = new THREE.Mesh(geo, add('#ffffff', .8));
    const g = new THREE.Group(); m2.scale.set(1, 1, .4); g.add(m, m2); g.position.copy(q); g.rotation.set(o.tilt || 0, yaw - arc / 2 + Math.PI / 2, 0, 'YXZ'); g.rotateX(-Math.PI / 2); flash(q, c, 30, .2);
    const dur = o.dur || .28; return push(g, dur, k => { g.scale.setScalar(1 + k * .35); m.material.opacity = .95 * (1 - k); m2.material.opacity = .8 * (1 - k * 1.5); }, () => geo.dispose()); }
  /* --- orbiting glows (souls, swarms) --- */
  function swirl(p, c, o = {}) { const n = o.n || 5, r = o.r || 1.8, dur = o.dur || 1.5, h = o.h || 2, out = [];
    for (let i = 0; i < n; i++) { const ph = i / n * 6.283, f = () => { const q = at(p), t = (o.t0 || 0) + ph + T * (o.spd || 4); return V3(q.x + Math.cos(t) * r, q.y + h + Math.sin(T * 3 + ph) * .3, q.z + Math.sin(t) * r); }; out.push(f);
      const sz = o.size || .32; glow(f, c, { size: sz, dur, light: false, hold: true }); let acc = 0; push(new THREE.Group(), dur, (k, dt) => { acc += dt; if (acc > .06) { acc = 0; puff(f(), c, { n: 1, size: sz * 1.4, rise: .3, spread: .1, life: .5, r: 0, h: 0, glow: true }); } }); }
    return out; }
  /* --- bubbling pool of goo / poison on the ground: glossy blobs + rising bubbles + low smoke --- */
  function pool(p, c, o = {}) { const r = o.r || 2.5, dur = o.dur || 3, q = at(p), g = new THREE.Group(); g.position.copy(q); const blobs = [];
    for (let i = 0; i < Math.round(6 + r * 3); i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * .85, m = new THREE.Mesh(G.sph, solid(c, { roughness: .2, metalness: .1, transparent: true, opacity: .85, emissive: c, emissiveIntensity: .25 }));
      const s = rr(.35, .8) * Math.min(1.4, r / 2.5 + .4); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.scale.set(s, s * .28, s); g.add(m); blobs.push([m, s, R() * 6]); }
    let acc = 0; return push(g, dur, (k, dt) => { const e = Math.min(1, k * 6, (1 - k) * 4); for (const [m, s, ph] of blobs) { m.scale.set(s * e, s * .28 * e * (1 + Math.sin(T * 5 + ph) * .25), s * e); m.material.opacity = .85 * e; }
      acc += dt; if (acc > (o.rate || .12)) { acc = 0; const a = R() * 6.283, d = Math.sqrt(R()) * r * .8; bubble(V3(q.x + Math.cos(a) * d, q.y + .1, q.z + Math.sin(a) * d), c); if (R() < .4) puff(V3(q.x + Math.cos(a) * d, q.y, q.z + Math.sin(a) * d), c, { n: 1, size: .5, rise: .5, spread: .2, life: 1, op: .45, emi: .3, r: 0, h: 0 }); } }); }
  function bubble(p, c) { const m = new THREE.Mesh(G.sph, solid(c, { roughness: .1, transparent: true, opacity: .8, emissive: c, emissiveIntensity: .4 })), s = rr(.08, .2); m.position.copy(p);
    push(m, rr(.4, .8), (k, dt, m) => { m.position.y += dt * 1.2; m.scale.setScalar(s * (k > .85 ? 1.6 : .4 + k)); m.material.opacity = k > .85 ? (1 - k) / .15 * .8 : .8; }); }
  /* --- bone claws bursting out of the ground --- */
  function claws(p, c, o = {}) { const r = o.r || 3, n = o.n || 10, dur = o.dur || 1.4, q = at(p);
    for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d, g = new THREE.Group(), mat = solid(o.bone || '#e8e2cc', { transparent: true });
      for (let f = 0; f < 4; f++) { const fg = new THREE.Mesh(G.cone, mat); fg.scale.set(.09, .9, .09); fg.position.set((f - 1.5) * .16, .45, 0); fg.rotation.z = (f - 1.5) * .18; fg.rotation.x = -.25; g.add(fg); }
      const palm = new THREE.Mesh(G.ico, mat); palm.scale.set(.32, .22, .2); g.add(palm); g.position.set(x, q.y - 1.2, z); g.rotation.y = R() * 6.283; const dl = R() * .25;
      push(g, dur + dl, (k, dt) => { const kk = Math.max(0, (k * (dur + dl) - dl) / dur), up = kk < .2 ? kk / .2 : kk > .8 ? (1 - kk) / .2 : 1; g.position.y = q.y - 1.2 + up * 1.25; g.rotation.x = Math.sin(T * 9 + i) * .15 * up; mat.opacity = Math.min(1, up * 2); });
      after(dl, () => puff(V3(x, q.y, z), o.dust || '#6a5a72', { n: 2, size: .45, rise: .6, spread: .5, life: .7, r: .1, h: 0 })); }
    glow(V3(q.x, q.y + .3, q.z), c, { size: r * .5, dur: dur, light: true, I: 40, hold: true }); }
  /* --- bats: little flapping 3D bats that fly out from a point --- */
  function bats(p, o = {}) { const n = o.n || 10, dur = o.dur || 1.4, c = o.c || '#2a1838', q0 = at(p);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G.bat, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, transparent: true, emissive: o.eye || '#3a0a2a', emissiveIntensity: .4 })), s = rr(.35, .6); m.scale.setScalar(s);
      const a = R() * 6.283, v = V3(Math.cos(a) * rr(2, 5), rr(.5, 3), Math.sin(a) * rr(2, 5)), ph = R() * 6, tgt = o.to; m.position.copy(q0);
      push(m, dur * rr(.7, 1.2), (k, dt, m) => { if (tgt) { const T_ = at(tgt), d = V3().subVectors(T_, m.position); v.lerp(d.multiplyScalar(2.2), Math.min(1, dt * 3)); }
        m.position.addScaledVector(v, dt); m.position.y += Math.sin(T * 9 + ph) * dt * 1.5; m.rotation.y = Math.atan2(v.x, v.z); m.scale.set(s, s * (.4 + .6 * Math.abs(Math.sin(T * 22 + ph))), s); m.material.opacity = k > .8 ? (1 - k) * 5 : 1; }); } }
  /* --- fire / breath jet: hot glowing puffs that cool into dark smoke --- */
  function jet(from, dir, c, o = {}) { const len = o.len || 8, w = o.w || 1.6, dur = o.dur || .6, sp = o.speed || len * 2.4; let acc = 0;
    push(new THREE.Group(), dur, (k, dt) => { acc += dt * (o.rate || 70); while (acc >= 1) { acc--; const A = at(from), D = at(dir), a = rr(-1, 1) * (w / len), cs = Math.cos(a), sn = Math.sin(a), dx = D.x * cs - D.z * sn, dz = D.x * sn + D.z * cs;
      const hot = R() < .6, m = new THREE.Mesh(R() < .5 ? G.ico : G.ico1, hot ? add(R() < .4 ? '#fff0b0' : c, .9) : lit(o.smoke || '#3a2a24', .7)), s = rr(.25, .5) * (o.size || 1);
      m.position.set(A.x, A.y + rr(-.15, .15), A.z); m.rotation.set(R() * 6, R() * 6, R() * 6); const v = V3(dx * sp, rr(-.3, .9), dz * sp), lf = len / sp * rr(.8, 1.15);
      push(m, lf, (kk, dt, m) => { m.position.addScaledVector(v, dt); v.y += dt * 2; m.rotation.x += dt * 5; m.scale.setScalar(s * (1 + kk * (w * 1.6))); m.material.opacity = (hot ? .9 : .7) * (1 - kk); }); } });
    if (o.light !== false) flash(at(from), c, o.I || 60, dur); }
  /* --- shell / dome (6-sided crystal-like shield) --- */
  function shell(p, c, o = {}) { const r = o.r || 2, dur = o.dur || 2, m = new THREE.Mesh(G.ico1, add(c, .25)), w = new THREE.Mesh(G.ico1, new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false }));
    const g = new THREE.Group(); g.add(m, w); return push(g, dur, k => { const q = at(p); g.position.set(q.x, q.y + r * .6, q.z); const e = Math.min(1, k * 8, (1 - k) * 5); g.scale.setScalar(r * (k < .1 ? .6 + k * 4 : 1)); g.rotation.y += .02; m.material.opacity = .22 * e; w.material.opacity = .6 * e; }); }
  /* --- chain of glowing links between two moving points --- */
  function chain(a, b, c, o = {}) { const n = o.n || 12, dur = o.dur || .5, g = new THREE.Group(), links = [];
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G.tor, add(i % 2 ? c : '#ffffff', .9)); m.scale.setScalar(.22); g.add(m); links.push(m); }
    return push(g, dur, k => { const A = at(a), B = at(b), ext = o.extend ? Math.min(1, k / .4) : 1; links.forEach((m, i) => { const f = i / (n - 1) * ext; m.position.lerpVectors(A, B, f); m.rotation.set(i % 2 ? Math.PI / 2 : 0, Math.atan2(B.x - A.x, B.z - A.z), 0); m.material.opacity = .9 * (1 - k * k); }); }); }
  /* --- tiny delay helper driven by the same clock --- */
  let T = 0; function after(s, f) { push(new THREE.Group(), Math.max(.001, s), null, f); }
  function tick2(dt) { T += dt; tick(dt); }
  return { custom: (m, life, upd, end) => push(m, life, upd, end), tick: tick2, puff, glow, orb, beam, wave, pillar, sparks, debris, slash, swirl, pool, bubble, claws, bats, jet, shell, chain, after, count: () => L.length };
}
