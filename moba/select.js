/* MOBA-style hero select: 3D hero on a pedestal with an intro move, skill info, misty sky background. */
const CSS = `
.hs{position:fixed;inset:0;z-index:40;color:#eef3ff;font-family:inherit;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation;
  background:linear-gradient(180deg,#1a2350 0%,#33407a 30%,#7d86b8 56%,#d9c3c6 72%,#f1dccb 80%,#e9e2ec 100%)}
.hs .fog{position:absolute;left:0;right:0;pointer-events:none;background-repeat:repeat-x;will-change:background-position}
.hs .f1{top:4%;height:34%;opacity:.38;animation:hsDrift 140s linear infinite}
.hs .f2{top:30%;height:36%;opacity:.55;animation:hsDrift 90s linear infinite reverse}
.hs .f3{bottom:-6%;height:46%;opacity:.95;animation:hsDrift 70s linear infinite}
.hs .f4{bottom:-14%;height:34%;opacity:1;animation:hsDrift 46s linear infinite reverse}
@keyframes hsDrift{from{background-position:0 0}to{background-position:-1600px 0}}
.hs .sun{position:absolute;left:50%;top:44%;width:70vmin;height:70vmin;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,236,200,.55),rgba(255,220,190,0) 62%);pointer-events:none}
.hs .h3{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none;cursor:grab;display:block}
.hs.ov{background:transparent}
body.hsel .title,body.hsel .bar,body.hsel .boss,body.hsel .walkui,body.hsel #labels,body.hsel .hint,body.hsel .cap,body.hsel .shud,body.hsel #joy,body.hsel #gfxWarn,body.hsel .warn{display:none!important}
.hs .top{position:absolute;left:0;right:0;top:0;height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));background:linear-gradient(rgba(8,12,32,.7),rgba(8,12,32,0))}
.hs .top b{font-size:19px;letter-spacing:.05em;color:#ffe6a0;text-shadow:0 0 14px #ffb84a}
.hs .tbtn{min-height:34px;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:rgba(8,14,32,.6);color:#eef3ff;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}
.hs .list{position:absolute;left:max(12px,env(safe-area-inset-left));top:54px;width:156px;display:grid;grid-template-columns:1fr 1fr;gap:7px;max-height:calc(100% - 112px);overflow-y:auto;align-content:start;padding:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.hs .list::-webkit-scrollbar{display:none}
.hs .hc{position:relative;height:70px;border-radius:11px;border:1px solid rgba(160,180,255,.35);background:linear-gradient(160deg,rgba(26,37,80,.92),rgba(12,21,48,.92));overflow:hidden;font:inherit;font-size:11px;color:#eef3ff;text-align:left;padding:0;cursor:pointer}
.hs .hc .em{position:absolute;right:-8px;top:-6px;width:52px;height:52px;opacity:.9}
.hs .hc .gl{position:absolute;inset:0;opacity:.55}
.hs .hc span{position:absolute;left:6px;bottom:16px;font-weight:600;text-shadow:0 1px 3px #000}.hs .hc small{position:absolute;left:6px;bottom:3px;color:#b8c4e6;font-size:10px}
.hs .hc.on{border:2px solid #ffd66a;box-shadow:0 0 14px rgba(255,190,80,.6)}
.hs .nm{position:absolute;top:50px;text-align:center;pointer-events:none}
.hs .nm div{font-size:24px;font-weight:700;color:#fff;letter-spacing:.02em}.hs .skn{display:flex;gap:6px;justify-content:center;margin-top:8px;pointer-events:auto}.skn button{display:flex;flex-direction:column;align-items:center;gap:2px;width:52px;padding:4px 0 3px;border-radius:10px;border:1.5px solid rgba(255,255,255,.18);background:rgba(10,16,40,.75);color:#dfe6f6;font:inherit;font-size:11px;cursor:pointer}.skn button.on{border-color:#f2c14e;box-shadow:0 0 0 1px #f2c14e;color:#ffe6a0}.skn i{width:18px;height:24px;border-radius:9px 9px 4px 4px;display:block}
.nm small{display:block;font-size:12px;color:#ffe6a0;text-shadow:0 1px 3px #000}
.hs .info{position:absolute;right:max(12px,env(safe-area-inset-right));top:54px;width:330px;max-height:calc(100% - 120px);overflow:auto;border-radius:13px;border:1px solid rgba(212,171,78,.6);background:linear-gradient(180deg,rgba(10,16,40,.9),rgba(10,16,40,.78));padding:10px 12px;box-sizing:border-box}
.hs .st{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px;margin-bottom:6px}
.hs .st div{display:flex;align-items:center;gap:6px;font-size:10.5px;color:#cfd9f2}.hs .st span{width:46px}.hs .st i{flex:1;height:6px;border-radius:3px;background:#1a2550;overflow:hidden}.hs .st b{display:block;height:100%;background:linear-gradient(90deg,#ffd66a,#ff9a4a)}
.hs .sk{display:flex;gap:9px;align-items:flex-start;margin-top:8px}.hs .sk .ic{position:relative;flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 1px rgba(255,214,106,.6)}
.hs .sk p{margin:1px 0 0;font-size:11px;line-height:1.35;color:#cfd9f2}.hs .sk b{font-size:12.5px;color:#ffe6a0;font-weight:600}.hs .sk em{font-style:normal;font-size:10px;color:#9fb0d6;margin-left:4px}
.hs .bot{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:12px;display:flex;gap:8px;align-items:center}
.hs .chip{display:flex;align-items:center;gap:7px;min-height:42px;border-radius:12px;border:1px solid rgba(212,171,78,.6);background:rgba(10,16,40,.82);color:#eef3ff;font:inherit;font-size:12px;padding:3px 10px 3px 4px;cursor:pointer}
.hs .chip .ic{position:relative;width:34px;height:34px;border-radius:50%;overflow:hidden}.hs .chip small{display:block;color:#9fb0d6;font-size:10px}
.hs .go{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:10px;width:210px;height:44px;border-radius:13px;border:none;background:linear-gradient(180deg,#ffe08a,#e39a2a);color:#3a2206;font:inherit;font-size:17px;font-weight:700;box-shadow:0 0 20px rgba(255,180,70,.6);cursor:pointer}
.hs .go[disabled]{filter:grayscale(.6);opacity:.7}
.hs .pop{position:absolute;inset:0;background:rgba(4,8,20,.55);display:flex;align-items:center;justify-content:center}
.hs .pop>div{width:min(560px,94vw);max-height:88vh;overflow:auto;border-radius:14px;border:2px solid #d4ab4e;background:#0c1530;padding:14px;box-sizing:border-box}
.hs .pop h3{margin:0 0 8px;color:#ffe6a0;font-size:16px}
.hs .spg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.hs .spg button{display:flex;align-items:center;gap:8px;text-align:left;min-height:52px;border-radius:11px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;font-size:13px;padding:5px 8px;cursor:pointer}
.hs .spg button.on{border-color:#ffd66a;box-shadow:0 0 0 1px #ffd66a inset}.hs .spg .ic{position:relative;flex:none;width:38px;height:38px;border-radius:50%;overflow:hidden}.hs .spg small{display:block;color:#9fb0d6;font-size:11px}
.hs .dfr{display:flex;align-items:center;gap:6px;margin:6px 0}.hs .dfr span{width:80px;font-size:13px}.hs .dfr button{min-height:38px;min-width:66px;border-radius:9px;border:1px solid #33447a;background:#101b3a;color:#e6ecfa;font:inherit;cursor:pointer}.hs .dfr button.on{border-color:#ffd66a;color:#ffe6a0}
.hs .ld{position:absolute;color:#fff;font-size:13px;text-shadow:0 1px 3px #000;pointer-events:none}
.hs .go2{position:absolute;right:calc(max(12px,env(safe-area-inset-right)) + 222px);bottom:10px;width:104px;height:44px;border-radius:13px;border:1px solid #d4ab4e;background:rgba(20,26,44,.9);color:#ffe6a0;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
@media (max-width:760px){.hs .info{width:262px}.hs .list{width:132px}.hs .hc{height:60px}.hs .go{width:170px}.hs .go2{right:calc(max(12px,env(safe-area-inset-right)) + 180px);width:92px}}
@media (max-height:520px) and (min-aspect-ratio:1/1){.hs .list{width:232px;grid-template-columns:repeat(3,1fr);gap:5px}.hs .hc{height:54px}.hs .hc .em{width:38px;height:38px;right:-6px;top:-4px}.hs .hc span{font-size:10px}}
@media (max-aspect-ratio:1/1){.hs .list{top:52px;width:auto;right:12px;grid-template-columns:repeat(7,1fr);max-height:none}.hs .hc{height:48px}.hs .info{left:12px;right:12px;width:auto;top:auto;bottom:64px;max-height:34%}.hs .nm{top:112px}}
.gico{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}`;

let cloudCv = null;
function cloudTex() {
  if (cloudCv) return cloudCv;
  const W = 800, H = 260, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  const hsh = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const val = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), X = n => ((n % p) + p) % p;
    const a = hsh(X(xi), yi), b = hsh(X(xi + 1), yi), cc = hsh(X(xi), yi + 1), dd = hsh(X(xi + 1), yi + 1); return a + (b - a) * u + (cc - a) * v + (a - b - cc + dd) * u * v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let f = 0, amp = .55, fr = 1;
    for (let o = 0; o < 5; o++) { const per = 8 * fr; f += amp * val(x / W * per, y / H * 3 * fr + o * 7, per); amp *= .5; fr *= 2; }
    const vy = y / H, band = Math.pow(Math.sin(Math.PI * vy), 1.6), a = Math.max(0, Math.min(1, (f - .42) * 2.6)) * band, i = (y * W + x) * 4, sh = .9 + .1 * (1 - vy);
    d[i] = 255 * sh; d[i + 1] = 250 * sh; d[i + 2] = 255; d[i + 3] = a * 255; }
  g.putImageData(img, 0, 0); cloudCv = c; return c;
}

const SIDLE = { tank: 'Melee_2H_Idle', fighter: 'Melee_2H_Idle', assassin: 'Idle_B', mage: 'Idle_A', marksman: 'Ranged_Bow_Idle', support: 'Idle_A' };
const INTRO = { tank: ['Spawn_Ground', 'Melee_2H_Attack_Slice'], fighter: ['Spawn_Ground', 'Melee_2H_Attack_Spinning'], assassin: ['Spawn_Ground', 'Melee_Dualwield_Attack_Slice', 'Dodge_Backward'],
  mage: ['Spawn_Ground', 'Ranged_Magic_Summon'], marksman: ['Spawn_Ground', 'Ranged_Bow_Draw', 'Ranged_Bow_Release'], support: ['Spawn_Ground', 'Ranged_Magic_Raise'] };
/* intro steps: a clip name, or { c: clip, s: speed, d: seconds, mv: k => pose, fx: [[at 0-1, effect, colour]] } */
const eo = k => 1 - (1 - k) * (1 - k) * (1 - k);
Object.assign(INTRO, {
  skwar: [{ c: 'Skeletons_Spawn_Ground', fx: [[0, 'smoke', '#7dff9a'], [.1, 'smoke', '#3a5a40']] }, 'Skeletons_Taunt', { c: 'Melee_1H_Attack_Jump_Chop', fx: [[.42, 'shake'], [.42, 'burst', '#9dffb0'], [.42, 'smoke', '#8a9a90']] }],
  skmage: [{ c: 'Skeletons_Awaken_Standing', fx: [[0, 'smoke', '#9dffb0']] }, { c: 'Ranged_Magic_Summon', fx: [[0, 'circle', '#7dff6a'], [.15, 'souls', '#b8ff9a']] }],
  skrogue: [{ c: 'Skeletons_Death_Resurrect', fx: [[0, 'smoke', '#b07cff'], [.6, 'smoke', '#6a4a8a']] }, { c: 'Melee_Dualwield_Attack_Slice', fx: [[.35, 'burst', '#ff8ad8']] }, { c: 'Dodge_Backward', fx: [[0, 'smoke', '#5a4a6a']] }],
  skxbow: [{ c: 'Skeletons_Spawn_Ground', fx: [[0, 'smoke', '#e8d8a8'], [.1, 'smoke', '#5a5040']] }, 'Ranged_2H_Reload', { c: 'Ranged_2H_Shoot', fx: [[.12, 'arrow', '#ffe08a']] }],
  slime: [{ c: 'Slime_Walk', d: .65, mv: k => ({ y: 9 * (1 - k * k) }) },
    { c: 'Slime_Idle', d: .6, mv: k => { const q = .45 * Math.exp(-5 * k) * Math.cos(13 * k); return { sy: 1 - q, sx: 1 + q * .6 }; }, fx: [[0, 'splash', '#7dff6a'], [0, 'shake']] },
    { c: 'Slime_Walk', d: 1.1, mv: k => ({ y: Math.abs(Math.sin(k * Math.PI * 2)) * 1.3 * (1 - k * .4) }) }, { c: 'Slime_Attack', fx: [[.35, 'splash', '#9dff6a']] }],
  bat: [{ c: 'Bat_Flying', d: 1.1, mv: k => { const e = eo(k); return { x: 9 * (1 - e), y: 4 * (1 - e) + Math.sin(k * 9) * .35 * (1 - e), z: -5 * (1 - e) }; } },
    { c: 'Bat_Attack2', mv: k => ({ rx: k < .5 ? -k / .5 * Math.PI * 2 : 0, cy: 2.3 }), fx: [[.45, 'bats', '#2a1440'], [.5, 'burst', '#ff4a6a']] }],
  dragon: [{ c: 'Dragon_Flying', d: 1.4, mv: k => { const e = eo(k); return { y: 8 * (1 - e), z: -4 * (1 - e), rx: -.45 * (1 - e), cy: 2 }; } },
    { c: 'Dragon_Attack2', fx: [[.25, 'fire', '#ff8a2a'], [.25, 'shake']] }] });
const SPAS = { tank: 'tank2', fighter: 'fighter3', assassin: 'assa2', mage: 'mage1', marksman: 'atk:marksman', support: 'sup3', skwar: 'skw5', skmage: 'skm1', skrogue: 'skr2', skxbow: 'skx1', slime: 'sl5', bat: 'bat5', dragon: 'dr1' };
const STATL = ['ความทน', 'โจมตี', 'สกิล', 'ความยาก'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* heroSelect(A, { hero, spell, spells, icon, title, sub, startLabel, bots:{cfg, diff, onChange}, onStart(hi, spell), onBack() }) -> { close() } */
export function heroSelect(A, o) {
  const THREE = A.THREE, HD = A.HD; let sel = o.hero || 0, spell = o.spell, closed = false;
  if (!document.getElementById('hsCSS')) { const st = document.createElement('style'); st.id = 'hsCSS'; st.textContent = CSS; document.head.appendChild(st); }
  const el = document.createElement('div'); el.className = 'hs';
  const OV = A.overlay && A.overlay.renderer ? A.overlay : null; if (OV) { el.classList.add('ov'); document.body.classList.add('hsel'); }
  el.innerHTML = `${OV ? '<div class="h3"></div>' : '<canvas class="h3"></canvas>'}<div class="ld"></div>
    <div class="top"><button class="tbtn" data-back>‹ กลับ</button><b>${esc(o.title || 'เลือกฮีโร่')}</b><span style="font-size:12px;color:#cfd9f2;text-align:right">${o.bots ? '<button class="tbtn" data-bots></button>' : esc(o.sub || '')}</span></div>
    <div class="list"></div><div class="nm"></div><div class="info"></div>
    <div class="bot"><button class="chip" data-spell></button></div><button class="go" data-go></button><button class="go2" data-trial hidden>ทดลอง</button>`;
  document.body.appendChild(el);
  const q = s => el.querySelector(s), cv = q('.h3');
  /* ---------- 3D stage ---------- */
  let R3 = null, fogs = [], scene, cam, ped, ring2, beam, rimL, H = null, intro = [], introI = 0, introT = 0, yaw = 0, yawV = 0, drag = null, raf = 0, last = performance.now(), flash = 0;
  try {
    if (OV) R3 = OV.renderer; else { R3 = new THREE.WebGLRenderer({ canvas: cv, alpha: false, antialias: true }); R3.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); R3.outputColorSpace = THREE.SRGBColorSpace; R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.15; }
    scene = new THREE.Scene();
    { const sc = document.createElement('canvas'); sc.width = 256; sc.height = 512; const g = sc.getContext('2d'), lg = g.createLinearGradient(0, 0, 0, 512);
      [[0, '#141c44'], [.3, '#2f3b78'], [.55, '#7a83b6'], [.7, '#d6c0c6'], [.8, '#f0dccb'], [1, '#e7e1ec']].forEach(([o, c]) => lg.addColorStop(o, c)); g.fillStyle = lg; g.fillRect(0, 0, 256, 512);
      const rg = g.createRadialGradient(128, 225, 0, 128, 225, 150); rg.addColorStop(0, 'rgba(255,236,200,.5)'); rg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.25 + (i % 4) * .15})`; g.fillRect((i * 97) % 256, (i * 53) % 170, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
      const bt = new THREE.CanvasTexture(sc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt; }
    fogs = []; { const ct = cloudTex();
      [[-28, 10, 150, 14, .26, '#d8d4f0', .0035], [-20, 3.6, 130, 12, .38, '#ece6f6', -.005], [-11, -2.6, 110, 9, .92, '#ffffff', .008], [5, -2.8, 70, 4.6, 1, '#ffffff', -.013]].forEach(([z, y, w, h, op, col, sp]) => {
        const t = new THREE.CanvasTexture(ct); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = w / 34;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, color: col, fog: false }));
        m.position.set(0, y, z); m.renderOrder = z > 0 ? 5 : -5; scene.add(m); fogs.push({ t, sp }); }); }
    cam = new THREE.PerspectiveCamera(26, 1, .1, 160); cam.position.set(0, 6, 32); cam.lookAt(0, 4.2, 0);
    scene.add(new THREE.HemisphereLight('#dfe6ff', '#4a3a5a', 1.35)); const key = new THREE.DirectionalLight('#fff1dc', 2.4); key.position.set(3, 6, 5); scene.add(key);
    rimL = new THREE.DirectionalLight('#7fb2ff', 2.2); rimL.position.set(-4, 4, -5); scene.add(rimL);
    const add = m => { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; return m; };
    ped = new THREE.Group(); scene.add(ped);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, .28, 48), new THREE.MeshStandardMaterial({ color: '#2a2f4a', metalness: .6, roughness: .35 })); disc.position.y = -.14; ped.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.86, .05, 8, 72), new THREE.MeshBasicMaterial({ color: '#ffd66a' })); rim.rotation.x = Math.PI / 2; rim.position.y = .01; ped.add(rim);
    ring2 = new THREE.Mesh(new THREE.RingGeometry(1.95, 2.35, 72), add(new THREE.MeshBasicMaterial({ color: '#ffcf6a', opacity: .55, side: THREE.DoubleSide }))); ring2.rotation.x = -Math.PI / 2; ring2.position.y = .02; ped.add(ring2);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), add(new THREE.MeshBasicMaterial({ color: '#ffe3a0', opacity: .28 }))); glow.rotation.x = -Math.PI / 2; glow.position.y = .015; ped.add(glow);
    beam = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.9, 24, 40, 1, true), add(new THREE.MeshBasicMaterial({ color: '#fff3d0', opacity: .07, side: THREE.DoubleSide }))); beam.position.y = 12; ped.add(beam);
  } catch (e) { R3 = null; console.warn('hero select 3D', e); }
  /* ---------- small effects for the intro moves ---------- */
  const PS = [], EM = []; let shakeT = 0, soft = null, batT = null;
  const cvTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  function texes() { if (soft) return; soft = cvTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    batT = cvTex(64, 32, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 26); [[36, 20], [42, 22], [46, 16], [52, 20], [62, 6], [40, 10], [36, 4], [34, 9], [30, 9], [28, 4], [24, 10], [2, 6], [12, 20], [18, 16], [22, 22], [28, 20]].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); }); }
  function part(o) { texes(); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: o.tex || soft, color: o.col, transparent: true, depthWrite: false, opacity: o.op === undefined ? 1 : o.op, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending }));
    m.position.set(o.x || 0, o.y || 0, o.z || 0); m.scale.set(o.sz, o.sz * (o.ar || 1), 1); ped.add(m); PS.push(Object.assign({ m, t: 0, op0: m.material.opacity }, o)); }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function fxRun(type, col) { if (!R3) return; flash = Math.max(flash, .6);
    if (type === 'shake') { shakeT = .4; flash = 1; return; }
    if (type === 'smoke') { for (let i = 0; i < 18; i++) { const a = rnd(0, 6.28), r = rnd(.1, 1.5); part({ col, add: false, op: .5, x: Math.cos(a) * r, y: rnd(.1, .5), z: Math.sin(a) * r, vx: Math.cos(a) * .4, vy: rnd(.5, 1.4), vz: Math.sin(a) * .4, sz: rnd(.7, 1.2), grow: 1.4, life: rnd(1, 1.6) }); } return; }
    if (type === 'burst') { for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), e = rnd(-.6, .9), v = rnd(3.5, 7); part({ col, x: 0, y: 1.6, z: .5, vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v, vz: Math.sin(a) * Math.cos(e) * v, drag: 3, sz: rnd(.18, .34), life: rnd(.35, .6) }); } part({ col, y: 1.6, z: .5, sz: 2.6, grow: .8, life: .3 }); return; }
    if (type === 'splash') { for (let i = 0; i < 32; i++) { const a = rnd(0, 6.28), v = rnd(2, 5); part({ col, add: false, op: .9, x: Math.cos(a) * .8, y: .3, z: Math.sin(a) * .8, vx: Math.cos(a) * v, vy: rnd(2.5, 6), vz: Math.sin(a) * v, grav: 14, sz: rnd(.16, .3), life: rnd(.6, 1) }); } return; }
    if (type === 'bats') { for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(2.5, 5); part({ tex: batT, col, add: false, op: .95, x: 0, y: 2.2, z: 0, vx: Math.cos(a) * v, vy: rnd(1, 3.5), vz: Math.sin(a) * v, sz: rnd(.5, .8), ar: .5, flap: rnd(14, 20), life: rnd(1.1, 1.7) }); } return; }
    if (type === 'circle') { const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 2.3, 6, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      const ring2_ = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.4, 48), ring.material); ring.rotation.x = ring2_.rotation.x = -Math.PI / 2; ring.position.y = ring2_.position.y = .04; ped.add(ring); ped.add(ring2_);
      PS.push({ m: ring, m2: ring2_, t: 0, life: 2.6, spin: 1.6, ring: true }); return; }
    if (type === 'souls') { for (let i = 0; i < 6; i++) part({ col, sz: .55, orbit: i / 6 * 6.28, oy: rnd(1.4, 2.6), life: 2.6 }); return; }
    if (type === 'fire') { EM.push({ t: 0, dur: 1.1, acc: 0, fn: () => { const a = rnd(.35, .95); const hot = Math.random() < .45; part({ col: hot ? '#ffd06a' : ['#ff6a1a', '#ff3a0a', col][Math.random() * 3 | 0], add: hot ? true : false, op: hot ? 1 : .85, x: .3, y: 2.9, z: .9, vx: Math.sin(a) * 7, vy: rnd(-.6, .9), vz: Math.cos(a) * 7, drag: 1.5, sz: rnd(.45, .8), grow: 2.6, life: rnd(.45, .7) }); } }); return; }
    if (type === 'arrow') { const g = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.4, 6), new THREE.MeshBasicMaterial({ color: '#f4ecd8' })); g.rotation.x = Math.PI / 2; g.position.set(.2, 1.55, .8); ped.add(g);
      PS.push({ m: g, t: 0, life: .7, vx: 2, vy: .2, vz: 24, solid: true }); EM.push({ t: 0, dur: .6, acc: 0, fn: () => part({ col, x: g.position.x, y: g.position.y, z: g.position.z - .5, sz: .3, life: .3 }) }); } }
  function fxStep(dt) { for (const e of EM) { e.t += dt; e.acc += dt * 60; while (e.acc >= 1 && e.t < e.dur) { e.acc--; e.fn(); } } for (let i = EM.length - 1; i >= 0; i--) if (EM[i].t >= EM[i].dur) EM.splice(i, 1);
    for (let i = PS.length - 1; i >= 0; i--) { const p = PS[i]; p.t += dt; const k = p.t / p.life, m = p.m;
      if (k >= 1) { ped.remove(m); if (p.m2) ped.remove(p.m2); if (m.material) m.material.dispose(); if (m.geometry && p.ring) m.geometry.dispose(); PS.splice(i, 1); continue; }
      if (p.ring) { const op = Math.min(1, p.t * 4, (1 - k) * 4) * .7; m.material.opacity = op; m.rotation.z += p.spin * dt; continue; }
      if (p.orbit !== undefined) { const a = p.orbit + p.t * 3.2, r = 1.7 + (k > .8 ? (k - .8) * 30 : 0); m.position.set(Math.cos(a) * r, p.oy + Math.sin(p.t * 4 + p.orbit) * .2, Math.sin(a) * r); m.material.opacity = Math.min(1, p.t * 3) * (k > .8 ? (1 - k) * 5 : 1); continue; }
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; p.vz *= f; } if (p.grav) p.vy -= p.grav * dt;
      m.position.x += (p.vx || 0) * dt; m.position.y += (p.vy || 0) * dt; m.position.z += (p.vz || 0) * dt; if (p.solid) continue;
      const sz = p.sz * (1 + (p.grow || 0) * k); m.scale.set(sz, sz * (p.ar || 1) * (p.flap ? .4 + .6 * Math.abs(Math.sin(p.t * p.flap)) : 1), 1); m.material.opacity = p.op0 * (k < .15 ? k / .15 : 1 - (k - .15) / .85); } }
  function fxClear() { for (const p of PS) { ped.remove(p.m); if (p.m2) ped.remove(p.m2); } PS.length = 0; EM.length = 0; shakeT = 0; }
  /* intro playback: each step plays a clip; some steps also move the hero (fly in, drop, squash) and fire effects */
  /* heroes climbing out of the ground: hide whatever is still below the pedestal top */
  const clipPl = typeof THREE.Plane === 'function' ? new THREE.Plane(new THREE.Vector3(0, 1, 0), .02) : null;
  function clipH(H) { if (!clipPl || !R3) return; R3.localClippingEnabled = true; const own = new Set(H.mats || []);
    H.root.traverse(m => { if (!m.isMesh || !m.material) return; if (!own.has(m.material)) m.material = m.material.clone(); m.material.clippingPlanes = [clipPl]; }); }
  const clipOf = n => (H && H.xc && H.xc[n]) || (A.RIG.clips && A.RIG.clips[n]) || null;
  const stepOf = st => typeof st === 'string' ? { c: st } : st;
  function pose(p) { if (!H) return; const r = H.root, b = H.body || r; r.position.set(p && p.x || 0, p && p.y || 0, p && p.z || 0);
    const rx = p && p.rx || 0, cy = p && p.cy || 0; b.rotation.x = rx; if (b !== r) b.position.set(0, cy - cy * Math.cos(rx), -cy * Math.sin(rx));
    b.scale.set(p && p.sx || 1, p && p.sy || 1, p && p.sx || 1); }
  function playStep() { const st = intro[introI]; if (!st) { pose(null); A.setClip(H, H.idleS); return; } st.fired = 0; A.setClip(H, st.s ? [st.c, st.s] : st.c); if (st.mv) pose(st.mv(0)); else pose(null); }
  function startIntro() { if (!H) return; fxClear(); introI = 0; introT = 0; flash = 1; if (intro.length) playStep(); else { pose(null); A.setClip(H, H.idleS); } }
  function layout() { const W = innerWidth, Hh = innerHeight, li = q('.list').getBoundingClientRect(), inf = q('.info').getBoundingClientRect(), port = W < Hh;
    const x0 = port ? 0 : li.right + 6, x1 = port ? W : inf.left - 6, y0 = port ? li.bottom + 30 : 46, y1 = port ? inf.top : Hh - 6, w = Math.max(120, x1 - x0), h = Math.max(160, y1 - y0);
    const nm = q('.nm'); nm.style.left = x0 + 'px'; nm.style.width = w + 'px'; if (port) nm.style.top = (y0 - 26) + 'px';
    const ld = q('.ld'); ld.style.left = (x0 + w / 2 - 60) + 'px'; ld.style.top = (y0 + h / 2) + 'px';
    if (R3) { if (!OV) R3.setSize(W, Hh, false); cam.aspect = W / Hh; const k = h / Hh; cam.position.z = (w / h < .8 ? 40 : 32) / Math.max(.55, k); cam.setViewOffset(W, Hh, W / 2 - (x0 + w / 2), Hh / 2 - (y0 + h / 2), W, Hh); cam.updateProjectionMatrix(); } }
  function setHero(i) { const chg = sel !== i || !setHero.done; sel = i; setHero.done = 1; const h = HD[i]; if (chg && o.onHero) try { o.onHero(i); } catch (e) { } if (!R3) return;
    if (H) { pose(null); ped.remove(H.root); H = null; } fxClear();
    if (!A.RIG.has(h.kit)) { q('.ld').textContent = A.RIG.ready ? 'กำลังโหลดฮีโร่ใหม่…' : 'กำลังโหลดตัวละคร…'; return; } q('.ld').textContent = '';
    try { H = A.makeRigHero(h.kit); H.cw = 0; H.idleS = A.RIG.clips && A.RIG.clips[SIDLE[h.kit]] ? SIDLE[h.kit] : H.idle; H.root.visible = true; H.root.position.set(0, 0, 0); ped.add(H.root); clipH(H); if (A.applySkin) A.applySkin(H, o.skin ? o.skin(i) : 0); } catch (e) { console.warn(e); H = null; return; }
    rimL.color.set(h.c); intro = (INTRO[h.kit] || []).map(stepOf).filter(st => clipOf(st.c)).map(st => Object.assign({}, st)); yaw = 0; startIntro(); }
  function tick(now, dtIn) { if (closed) return; if (!OV) raf = requestAnimationFrame(tick); const dt = dtIn !== undefined ? dtIn : Math.min(.05, (now - last) / 1000); last = now; if (!R3) return;
    if (!H && A.RIG.has(HD[sel].kit)) setHero(sel);
    if (H) { if (introI < intro.length) { introT += dt; const st = intro[introI], c = clipOf(st.c), dur = st.d || (c ? c.duration / (st.s || 1) : 1), k = Math.min(1, introT / dur);
        if (st.fx) st.fx.forEach((f, j) => { if (!(st.fired & (1 << j)) && k >= f[0]) { st.fired |= 1 << j; fxRun(f[1], f[2]); } }); if (st.mv) pose(st.mv(k));
        if (introT >= dur - .05) { introI++; introT = 0; playStep(); } }
      H.mixer.update(dt); if (H.carry) try { A.doCarry(H, 0, dt); } catch (e) { } }
    if (!drag) { yaw += yawV * dt; yawV *= Math.pow(.04, dt); if (Math.abs(yawV) < .05) yaw += (0 - yaw) * Math.min(1, dt * 1.2) * (introI >= intro.length ? .25 : 1); }
    fxStep(dt); if (shakeT > 0) { shakeT = Math.max(0, shakeT - dt); ped.position.set((Math.random() - .5) * shakeT * .5, (Math.random() - .5) * shakeT * .3, 0); } else ped.position.set(0, 0, 0);
    for (const f of fogs) f.t.offset.x += f.sp * dt; ped.rotation.y = yaw; flash = Math.max(0, flash - dt * .9); ring2.material.opacity = .4 + .25 * Math.sin(now / 500) + flash * .6; ring2.scale.setScalar(1 + flash * .35); beam.material.opacity = .06 + flash * .14;
    const ex = R3.toneMappingExposure; if (OV) R3.toneMappingExposure = 1.15; R3.render(scene, cam); if (OV) R3.toneMappingExposure = ex; }
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y0: yaw, t: performance.now() }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const nx = (e.clientX - drag.x) / 120; yawV = (yaw - (drag.y0 + nx)) / -.016; yaw = drag.y0 + nx; });
  const up = () => { if (drag) { yawV = Math.max(-8, Math.min(8, yawV)); drag = null; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  /* ---------- panels ---------- */
  const ic = n => `<i class="ic">${o.icon(n)}</i>`;
  function draw() { const h = HD[sel], sp = o.spells.find(s => s.id === spell) || o.spells[0];
    q('.list').innerHTML = HD.map((x, i) => `<button class="hc${i === sel ? ' on' : ''}" data-h="${i}"><div class="gl" style="background:radial-gradient(circle at 70% 30%,${x.c},transparent 70%)"></div><div class="em">${o.icon(x.sk[3][4] || x.kit + '3')}</div><span>${esc(x.n)}</span><small>${esc(x.r.split(' · ')[0])}</small></button>`).join('');
    const skc = o.skin ? o.skin(sel) : 0, SKC = ['linear-gradient(#c8d4ea,#3f7fe0)', 'linear-gradient(#ffe08a,#c88a10)', 'linear-gradient(#7a5ab0,#7a2ee0)', 'linear-gradient(#ffffff,#8fd6ff)'];
    q('.nm').innerHTML = `<div style="text-shadow:0 0 16px ${h.c},0 2px 4px #000">${esc(h.n)}</div><small>${esc(h.r)}</small>${A.SKINS && o.skin ? `<div class="skn">${A.SKINS.map((k, j) => `<button class="${j === skc ? 'on' : ''}" data-skn="${j}" title="${esc(k.n)}"><i style="background:${SKC[j]}"></i><span>${esc(k.n)}</span></button>`).join('')}</div>` : ''}`;
    q('.info').innerHTML = `<div class="st">${STATL.map((l, i) => `<div><span>${l}</span><i><b style="width:${Math.min(5, (h.st || [])[i] || 0) * 20}%"></b></i></div>`).join('')}</div>
      <div class="sk">${ic(SPAS[h.kit] || 'tank2')}<div><b>พลังแฝง · ${esc(h.sk[0][1])}</b><p>${esc(h.sk[0][3])}</p></div></div>
      ${[1, 2, 4, 3, 5].filter(k => h.sk[k]).map(k => `<div class="sk">${ic(h.sk[k][4] || h.kit + k)}<div><b>${k < 3 ? 'สกิล ' + k : k === 4 ? 'สกิล 3' : k === 3 ? 'อัลติ' : 'อัลติ 2'} · ${esc(h.sk[k][1])}</b><em>${esc(h.sk[k][2])}</em><p>${esc(h.sk[k][3])}</p></div></div>`).join('')}
      <div class="sk">${ic('atk:' + h.kit)}<div><b>ตีปกติ</b><p>${['mage', 'marksman', 'support'].includes(h.arch || h.kit) ? 'โจมตีระยะไกล' : 'โจมตีระยะประชิด'} · กดค้างเพื่อตีต่อเนื่อง</p></div></div>`;
    q('[data-spell]').innerHTML = `${ic(sp.id)}<span>สกิลชาเลนเจอร์<small style="color:#ffe6a0">${esc(sp.n)} · แตะเพื่อเปลี่ยน</small></span>`;
    const go = q('[data-go]'); go.textContent = A.RIG.all ? (o.startLabel || 'เริ่มเกม') : 'กำลังโหลด…'; go.disabled = !A.RIG.all; q('[data-trial]').hidden = !o.onTrial;
    if (o.bots) { const c = o.bots.cfg, n = k => (o.bots.diff[k] || {}).n || k; q('[data-bots]').textContent = `บอทเรา ${n(c.b)} · ศัตรู ${n(c.r)}`; } }
  function pop(html, bind) { const p = document.createElement('div'); p.className = 'pop'; p.innerHTML = `<div>${html}</div>`; el.appendChild(p); p.addEventListener('click', e => { if (e.target === p) p.remove(); else bind(e, p); }); }
  el.addEventListener('click', e => { const t = s => e.target.closest(s);
    const hb = t('[data-h]'); if (hb) { const i = +hb.dataset.h; if (i !== sel) { setHero(i); draw(); } else if (H) startIntro(); return; }
    const skb = t('[data-skn]'); if (skb) { const j = +skb.dataset.skn; o.onSkin && o.onSkin(sel, j); if (H && A.applySkin) { A.applySkin(H, j); flash = 1; } draw(); return; }
    if (t('[data-back]')) { close(); o.onBack && o.onBack(); return; }
    if (t('[data-go]')) { if (!A.RIG.all) return; close(); o.onStart && o.onStart(sel, spell); return; }
    if (t('[data-trial]')) { if (!A.RIG.all || !o.onTrial) return; close(); o.onTrial(sel, spell); return; }
    if (t('[data-spell]')) { pop(`<h3>สกิลชาเลนเจอร์</h3><div class="spg">${o.spells.map(s => `<button class="${s.id === spell ? 'on' : ''}" data-sp="${s.id}">${ic(s.id)}<span>${esc(s.n)} · ${s.cd} วิ<small>${esc(s.d)}</small></span></button>`).join('')}</div>`,
      (ev, p) => { const b = ev.target.closest('[data-sp]'); if (b) { spell = b.dataset.sp; o.onSpell && o.onSpell(spell); p.remove(); draw(); } }); return; }
    if (t('[data-bots]') && o.bots) { const B = o.bots, rows = () => [['b', 'บอททีมเรา'], ['r', 'บอทศัตรู']].map(([k, l]) => `<div class="dfr"><span>${l}</span>${Object.keys(B.diff).map(d => `<button class="${B.cfg[k] === d ? 'on' : ''}" data-bd="${k}:${d}">${esc(B.diff[d].n)}</button>`).join('')}</div>`).join('');
      pop(`<h3>ความเก่งของบอท</h3><div data-rows>${rows()}</div>`, (ev, p) => { const b = ev.target.closest('[data-bd]'); if (!b) return; const [k, d] = b.dataset.bd.split(':'); B.cfg[k] = d; B.onChange && B.onChange(B.cfg); p.querySelector('[data-rows]').innerHTML = rows(); draw(); }); return; } });
  const onR = () => layout(); addEventListener('resize', onR);
  const wait = setInterval(() => { if (closed) return clearInterval(wait); if (A.RIG.all) { draw(); clearInterval(wait); } }, 400);
  function close() { if (closed) return; closed = true; cancelAnimationFrame(raf); removeEventListener('resize', onR); clearInterval(wait);
    try { if (H) ped.remove(H.root); if (OV) { OV.set(null); document.body.classList.remove('hsel'); } else if (R3) { R3.dispose(); R3.forceContextLoss && R3.forceContextLoss(); } } catch (e) { } el.remove(); }
  draw(); layout(); setHero(sel); if (OV) OV.set(d => tick(performance.now(), d)); else raf = requestAnimationFrame(tick);
  return { close, get hero() { return sel; }, get spell() { return spell; } };
}
