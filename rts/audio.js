/* Asni Wars sound: recorded hits/spells (shared with the MOBA, ../moba/snd) + small synth cues, positioned by distance to the camera.
   Music: the MOBA lobby track, quieter in battle. */
const S = { hit: ['hit_1', 'hit_2', 'hit_3', 'hit_4', 'hit_5'], slash: ['slash_1', 'slash_2', 'slash_3', 'slash_4'], heavy: ['heavyHit_1', 'heavyHit_2', 'heavyHit_3', 'heavyHit_4'],
  boom: ['boomLow_1'], explode: ['explode_1', 'explode_2', 'explode_3'], big: ['boomBig_1'], heal: ['heal_1', 'heal_2', 'heal_3'], shield: ['shield_1', 'shield_2'],
  magic: ['magicHit_1', 'magicHit_2'], zap: ['zapHit_1', 'zapHit_2', 'zapHit_3'], thunder: ['thunder_1'], quake: ['quake_1', 'quake_2', 'quake_3'], chop: ['chop_1'], coin: ['coin_1', 'coin_2'], fire: ['fireHit_1', 'fireHit_2', 'fireHit_3'] };
const GAIN = { hit: .45, slash: .5, heavy: .6, boom: .7, explode: .8, big: .9, heal: .5, shield: .5, magic: .5, zap: .5, thunder: .7, quake: .7, chop: .35, coin: .25, fire: .55 };
export function createAudio({ base = '../moba/snd/', music = '../moba/mus/lobby.mp3' } = {}) {
  let ctx = null, out = null, mus = null, musEl = null, on = true, vol = .8, battle = 0;
  try { const v = JSON.parse(localStorage.getItem('asniwars-snd') || 'null'); if (v) { on = v.on; vol = v.vol; } } catch (e) { }
  const BUF = {}, last = {};
  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination); out = ctx.createGain(); out.gain.value = on ? vol : 0; out.connect(comp);
    for (const k in S) for (const n of S[k]) fetch(base + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && ctx.decodeAudioData(ab)).then(b => { if (b) BUF[n] = b; }).catch(() => { });
    startMusic(); startDrums();
  }
  function startMusic() {
    if (musEl) return;
    try { musEl = new Audio(music); musEl.loop = true; musEl.volume = 0; const p = musEl.play(); if (p && p.catch) p.catch(() => { }); fadeMusic(); } catch (e) { }
  }
  /* Dec 2026: adaptive music — the lobby track plays while you build; when fighting breaks out a war-drum layer (synthesised) swells in
     and the track ducks, then both ease back once it is quiet again. battle is 0..1 */
  function fadeMusic() { if (musEl) musEl.volume = on ? vol * (.45 - .25 * battle) : 0; if (drumG && ctx) drumG.gain.setTargetAtTime(on ? .9 * battle : 0, ctx.currentTime, .9); }
  let drumG = null, step = 0, nextT = 0;
  function startDrums() {
    if (drumG || !ctx) return; drumG = ctx.createGain(); drumG.gain.value = 0; drumG.connect(out); nextT = ctx.currentTime + .2;
    const SP = 60 / 100 / 4;   /* 100 bpm, 16ths */
    setInterval(() => { if (!ctx || ctx.state !== 'running') return; while (nextT < ctx.currentTime + .25) { if (battle > .02) hitStep(step, nextT); nextT += SP; step = (step + 1) % 32; } }, 80);
  }
  function dTone(f0, f1, dur, type, g, t, flt) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0005, t + dur); let n = o; if (flt) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = flt; o.connect(f); n = f; } n.connect(a); a.connect(drumG); o.start(t); o.stop(t + dur + .05); }
  let NB = null;
  function dNoise(dur, fq, g, t) { if (!NB) { const len = ctx.sampleRate; NB = ctx.createBuffer(1, len, ctx.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = NB; f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = 1.2; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(f); f.connect(a); a.connect(drumG); s.start(t, Math.random() * .5); s.stop(t + dur + .05); }
  const BASS = [73.42, 73.42, 87.31, 65.41];
  function hitStep(i, t) { const b = i % 16;
    if (b === 0 || b === 6 || b === 8 || b === 11 || (i === 30 || i === 31)) { dTone(110, 42, .45, 'sine', .55, t); dNoise(.08, 180, .25, t); }   /* taiko */
    if (b === 4 || b === 12) { dTone(210, 120, .22, 'triangle', .22, t); dNoise(.12, 900, .16, t); }   /* tom + skin slap */
    if (b % 2 === 0) dNoise(.04, 6500, .035 + (b % 4 === 2 ? .02 : 0), t);   /* shaker */
    if (b === 0 || b === 10) dTone(BASS[(i >> 4) % 4 + (b === 10 ? 1 : 0)] || 73.42, BASS[(i >> 4) % 4] || 73.42, .5, 'sawtooth', .09, t, 420);   /* low ostinato */
    if (i === 0) { dTone(146.8, 146.8, 1.4, 'sawtooth', .05, t, 700); dTone(220, 220, 1.4, 'sawtooth', .035, t, 700); }   /* horn swell every two bars */ }
  function tone(f0, f1, dur, type = 'sine', g = .2, at = 0) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .01); a.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(a); a.connect(out); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur, f0, f1, g) {
    const t = ctx.currentTime, len = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(f); f.connect(a); a.connect(out); s.start(t);
  }
  const SYN = {
    shot: g => noise(.18, 2600, 600, .12 * g),
    ui: () => tone(880, 660, .07, 'sine', .08),
    done: () => { tone(660, 660, .25, 'triangle', .12); tone(990, 990, .35, 'triangle', .1, .12); },
    level: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .3, 'triangle', .11, i * .08)),
    alert: () => { [0, .32, .64].forEach(a => { tone(196, 185, .26, 'sawtooth', .09, a); tone(98, 92, .3, 'square', .05, a); }); },   /* war horn: base under attack */
    ping: () => { tone(1320, 1320, .12, 'sine', .14); tone(1760, 1760, .3, 'sine', .11, .1); },
    error: () => tone(200, 150, .15, 'square', .05),
    idle: () => { tone(587, 587, .16, 'triangle', .09); tone(440, 440, .22, 'triangle', .08, .14); }
  };
  /* kind, world position (optional), camera {x,z,dist} */
  function play(kind, x, z, cam) {
    if (!ctx || !on) return;
    let g = 1;
    if (x != null && cam) { const d = Math.hypot(x - cam.x, z - cam.z), r = 90 + cam.dist * .7; if (d > r) return; g = 1 - d / r; g *= g; }
    const now = performance.now(); if (now - (last[kind] || 0) < (kind === 'hit' || kind === 'slash' ? 60 : 110)) return; last[kind] = now;
    if (SYN[kind]) return SYN[kind](g);
    const list = S[kind]; if (!list) return; const n = list[Math.floor(Math.random() * list.length)], b = BUF[n]; if (!b) return;
    const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.playbackRate.value = .92 + Math.random() * .16; a.gain.value = (GAIN[kind] || .5) * g; s.connect(a); a.connect(out); s.start();
  }
  function save() { try { localStorage.setItem('asniwars-snd', JSON.stringify({ on, vol })); } catch (e) { } }
  return {
    unlock, play,
    setBattle(b) { b = +b; if (Math.abs(b - battle) < .02) return; battle = b; fadeMusic(); },
    toggle() { on = !on; if (out) out.gain.value = on ? vol : 0; fadeMusic(); save(); return on; },
    get on() { return on; }
  };
}
