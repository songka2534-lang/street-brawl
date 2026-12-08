/* Synthesized sound effects + menu music (WebAudio, no audio files).
   Layered noise/oscillator recipes with stereo panning, a shared reverb and a limiter. */
export function createSfx(opts) {
  const getVol = opts.vol || (() => 80), getL = opts.listener || (() => null), getLv = opts.lv || (() => ({ m: 100, s: 100, v: 100, a: 100 })); let busM = null, busA = null, verbB = null, verbBIn = null;
  const lvOf = c => { const L = getLv() || {}; const v = L[c]; return v === undefined ? 1 : Math.max(0, Math.min(100, +v || 0)) / 100; };
  let ctx = null, master = null, comp = null, verb = null, verbIn = null, nW = null, nP = null, nB = null, voices = 0, musicOn = false, musicG = null, musT = null, musStep = 0, musNext = 0;
  const last = {}; let ambOn = false;
  /* recorded samples (snd/*.mp3) used where they exist; the synth recipes stay as fallback and for whooshes */
  const V = (b, n) => Array.from({ length: n }, (_, i) => b + '_' + (i + 1));
  const SMP = {
    explode: k => k >= 1.6 ? ['explode_1', 'boomBig_1'] : k >= .75 ? ['explode_3', 'explode_2', 'explode_1'] : V('fireHit', 3),
    boom: k => SMP.explode(k), tower: () => ['boomBig_1'], thunder: k => k >= 1 ? ['thunder_1'] : V('zapHit', 3), zap: () => V('zapHit', 3),
    quake: k => k >= 1.2 ? ['quake_1'] : ['quake_2', 'quake_3'], slam: () => ['quake_1', 'quake_2'], slash: () => V('slash', 4), stab: () => V('slash', 4),
    clang: () => ['chop_1'], hitP: () => V('hit', 5), crit: () => V('heavyHit', 4), arrowHit: () => V('hit', 5), heal: () => V('heal', 3), shield: () => V('shield', 2),
    magicHit: () => V('magicHit', 2), dash: () => V('dash', 2), charge: () => ['charge_1'], coin: () => V('coin', 2), farHit: () => [...V('hit', 5), ...V('slash', 4), 'chop_1'] };
  const SGAIN = { explode: 1, boom: 1, tower: 1.1, thunder: .9, zap: .8, quake: 1, slam: 1, slash: .75, stab: .7, clang: .8, hitP: .7, crit: .9, arrowHit: .55, heal: .7, shield: .7, magicHit: .6, dash: .7, charge: .6, coin: .5, farHit: .4 };
  const LAYER = { clang: 1, tower: 1, explode: 1 };
  /* film-style layers on top of every sample: sub-bass drop, body, transient crack and a long dark hall tail for big hits; air whooshes for swings */
  const CINE = { explode: 2, boom: 2, tower: 2.4, quake: 2.2, slam: 2, meteor: 2.2, thunder: 2, charge: 1.2, heavy: 1, crit: 1.1, clang: .8, whoomp: 1.3, fireCast: .6, magicHit: .6, hitP: .45, arrowHit: .35, stab: .5, death: 1, shield: .5 };
  const WHOOSH = { dash: 1, swing: .8, slash: .8, heavy: .9, whoomp: 1.2, shot: .5 };
  function cine(g, t, lvl, size) { const L = lvl * Math.min(1.5, .7 + size * .3);
    tone(g, t, 110, 30, .3 + .28 * L, 'sine', Math.min(.55, .3 * L), .004);
    hiss(g, t, .25 + .3 * L, 'lowpass', 1400, 110, Math.min(.35, .16 * L), .7, .003, nB);
    hiss(g, t, .035, 'highpass', 3200, 2600, .22 * Math.min(1.2, L), .8, .001);
    if (L >= 1 && verbBIn) { const tg = ctx.createGain(); tg.gain.value = g.gain.value; tg.connect(verbBIn); hiss(tg, t + .02, .9 + .7 * L, 'lowpass', 320, 70, Math.min(.3, .1 * L), .6, .02, nB); tone(tg, t, 60, 34, 1 + .5 * L, 'sine', Math.min(.35, .14 * L), .01); setTimeout(() => { try { tg.disconnect(); } catch (e) { } }, 4000); } }
  function whoosh(g, t, k) { const d = .18 + .14 * k; hiss(g, t, d, 'bandpass', 500, 2600, .16 * k, 2.2, .04); hiss(g, t + d * .35, d * .8, 'bandpass', 2200, 700, .1 * k, 2, .02); }
  const ALL = ['explode_1', 'explode_2', 'explode_3', 'boomBig_1', 'boomLow_1', ...V('fireHit', 3), 'thunder_1', ...V('zapHit', 3), 'quake_1', 'quake_2', 'quake_3', ...V('slash', 4), 'chop_1', ...V('hit', 5), ...V('heavyHit', 4), ...V('heal', 3), ...V('shield', 2), ...V('magicHit', 2), ...V('dash', 2), 'charge_1', ...V('coin', 2)];
  const VOXN = { tank: { eff: 6, hurt: 4, die: 3 }, fighter: { eff: 3, hurt: 5, die: 3 }, marksman: { eff: 5, hurt: 4, die: 3 }, f: { eff: 8, hurt: 8, die: 4 }, m: { hurt: 6 } };
  const VRATE = { tank: .9, fighter: .97, marksman: 1.04, assassin: 1, mage: 1.07, support: 1.13 }, FEMK = { assassin: 1, mage: 1, support: 1 };
  const VALL = []; for (const k in VOXN) for (const t in VOXN[k]) for (let i = 1; i <= VOXN[k][t]; i++) VALL.push(k + '_' + t + '_' + i);
  for (const kit of ['tank', 'fighter', 'marksman', 'assassin', 'mage', 'support']) for (const t of ['eff', 'hurt', 'die']) { const key = FEMK[kit] ? 'f' : kit, n = (VOXN[key] || {})[t] || 0;
    SMP['vx_' + kit + '_' + t] = () => [...V('v:' + key + '_' + t, n), ...(t === 'hurt' && !FEMK[kit] ? V('v:m_hurt', 6) : [])]; SGAIN['vx_' + kit + '_' + t] = t === 'die' ? .95 : t === 'hurt' ? .8 : .75; }
  const BUF = {}; let loading = false;
  function loadSamples() { if (loading || !ctx) return; loading = true; const base = opts.base || new URL('./snd/', import.meta.url).href;
    const vbase = opts.voxBase || new URL('./vox/', import.meta.url).href;
    for (const n of [...ALL, ...VALL.map(v => 'v:' + v)]) fetch((n.startsWith('v:') ? vbase + n.slice(2) : base + n) + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(ab => { if (!ab) return; return new Promise((res, rej) => { const pr = ctx.decodeAudioData(ab, res, rej); if (pr && pr.then) pr.then(res, rej); }); }).then(b => { if (b) BUF[n] = b; }).catch(() => { }); }
  function playBuf(out, v, t, b, gain, rate) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(out); const gv = ctx.createGain(); gv.gain.value = gain * .5; g.connect(gv); gv.connect(v); s.start(t); }
  function mkNoise(kind) { const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, lst = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1;
      if (kind === 'p') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .2; }
      else if (kind === 'b') { lst = (lst + .02 * w) / 1.02; d[i] = lst * 3.5; } else d[i] = w; } return b; }
  function mkIR(sec) { const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); } return b; }
  function unlock() { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC();
        comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .2;
        master = ctx.createGain(); const sat = ctx.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); } sat.curve = cv; sat.oversample = '2x'; master.connect(sat); sat.connect(comp); comp.connect(ctx.destination); busM = ctx.createGain(); busM.connect(master); busA = ctx.createGain(); busA.connect(master);
        verbB = ctx.createConvolver(); verbB.buffer = mkIR(3.6); verbBIn = ctx.createGain(); verbBIn.gain.value = 1; const vbl = ctx.createBiquadFilter(); vbl.type = 'lowpass'; vbl.frequency.value = 900; verbBIn.connect(verbB); verbB.connect(vbl); const vbo = ctx.createGain(); vbo.gain.value = .7; vbl.connect(vbo); vbo.connect(master);
        verb = ctx.createConvolver(); verb.buffer = mkIR(2.2); verbIn = ctx.createGain(); verbIn.gain.value = .9; verbIn.connect(verb); const vo = ctx.createGain(); vo.gain.value = .55; verb.connect(vo); vo.connect(master);
        nW = mkNoise('w'); nP = mkNoise('p'); nB = mkNoise('b'); loadSamples(); }
      if (ctx.state === 'suspended') ctx.resume(); applyVol(); if (musicOn && !musT && !(mEl && !mEl.paused)) startMusic(); if (ambOn && !amb) ambient(true); } catch (e) { } }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, unlock, { passive: true }));
  function applyVol() { if (master) master.gain.value = Math.max(0, Math.min(1, getVol() / 100)) * .8; if (busM) busM.gain.value = lvOf('m'); if (busA) busA.gain.value = lvOf('a'); }
  /* building blocks: out = destination node, t = start time */
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  function tone(out, t, f0, f1, dur, type = 'sine', peak = .3, a = .005) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(g, t, a, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); return o; }
  function hiss(out, t, dur, ftype, f0, f1, peak = .3, q = 1, a = .004, buf) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf || nW; s.loop = true; f.type = ftype; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(g, t, a, peak, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + dur + .05); return g; }
  function crackle(out, t, dur, n, peak = .25, lo = 1500, hi = 6000) { for (let i = 0; i < n; i++) { const tt = t + Math.pow(Math.random(), 1.6) * dur, f = lo + Math.random() * (hi - lo); hiss(out, tt, .006 + Math.random() * .02, 'bandpass', f, f, peak * (.4 + Math.random() * .6), 2.5, .001); } }
  function ring(out, t, freqs, dur, peak = .06) { for (const f of freqs) hiss(out, t, dur * (.6 + Math.random() * .5), 'bandpass', f, f * .995, peak, 60, .002); }
  function flicker(out, t, dur, rate, depth) { const g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); g.gain.value = 1 - depth; l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(t + dur + .1); g.connect(out); return g; }
  /* recipes: (o = dry out, v = reverb send, t = start, k = size) */
  const R = {
    explode: (o, v, t, k = 1) => { const s = Math.max(.4, Math.min(2.2, k));
      hiss(o, t, .05, 'highpass', 1800, 1800, .5, .7, .001);
      hiss(o, t, .5 + .55 * s, 'lowpass', 3200, 160, .75, .6, .004, nB); hiss(v, t, .7 + .6 * s, 'lowpass', 2000, 200, .45, .6, .01, nB);
      tone(o, t, 72, 26, .45 + .35 * s, 'sine', .65, .004);
      hiss(o, t + .02, .35 + .3 * s, 'bandpass', 900, 300, .35, .8, .01, nP);
      crackle(o, t + .08, .5 + .4 * s, Math.round(10 + 10 * s), .22); },
    fireball: (o, v, t) => { const f = flicker(o, t, .5, 17, .45); hiss(f, t, .45, 'bandpass', 320, 1300, .5, .9, .03, nP); hiss(f, t, .4, 'lowpass', 500, 900, .3, .5, .02, nB); crackle(o, t + .05, .35, 6, .12); },
    fireCast: (o, v, t) => { const f = flicker(o, t, .7, 13, .5); hiss(f, t, .6, 'bandpass', 200, 900, .55, .7, .05, nP); hiss(v, t, .5, 'bandpass', 400, 900, .2, .7, .05, nP); crackle(o, t + .1, .5, 9, .14); },
    burn: (o, v, t) => { const f = flicker(o, t, 1.1, 9, .5); hiss(f, t, 1, 'bandpass', 500, 400, .25, .6, .1, nP); crackle(o, t, 1, 16, .16); },
    meteor: (o, v, t) => { tone(o, t, 1900, 380, .7, 'sine', .07, .2); hiss(o, t, .7, 'bandpass', 2400, 500, .25, 3, .25, nP); hiss(v, t, .7, 'bandpass', 1800, 500, .12, 3, .3, nP); },
    thunder: (o, v, t, k = 1) => { for (let i = 0; i < 3; i++) hiss(o, t + i * .03 + Math.random() * .02, .02, 'highpass', 2500, 2500, .55, .7, .0008);
      tone(o, t, 75, 60, .35, 'sawtooth', .07, .003); hiss(o, t, .25, 'bandpass', 4200, 2600, .3, 1.5, .002);
      hiss(o, t + .05, .9 * k + .3, 'lowpass', 700, 90, .45, .6, .02, nB); hiss(v, t + .03, 1.2, 'lowpass', 1200, 150, .35, .6, .02, nB); },
    zap: (o, v, t) => { hiss(o, t, .018, 'highpass', 3000, 3000, .45, .7, .0008); tone(o, t, 1500, 240, .16, 'square', .07); hiss(o, t, .14, 'bandpass', 5200, 2800, .25, 2, .002); hiss(v, t, .3, 'highpass', 2500, 1500, .12, .7, .005); },
    quake: (o, v, t, k = 1) => { tone(o, t, 90, 32, .55 * k + .2, 'sine', .7, .003); hiss(o, t, .7 * k + .2, 'lowpass', 550, 90, .65, .5, .003, nB); hiss(v, t, .9, 'lowpass', 700, 120, .35, .5, .01, nB); crackle(o, t + .06, .6, 14, .2, 600, 2600); },
    rubble: (o, v, t) => { crackle(o, t, .9, 22, .22, 500, 2200); hiss(o, t, .8, 'lowpass', 900, 200, .25, .5, .02, nB); },
    whoomp: (o, v, t) => { tone(o, t, 140, 38, .4, 'sine', .55, .004); hiss(o, t, .4, 'lowpass', 900, 120, .45, .6, .004, nP); hiss(v, t, .6, 'lowpass', 700, 150, .25, .6, .01, nP); },
    slash: (o, v, t) => { hiss(o, t, .16, 'bandpass', 1800, 6500, .45, 1.3, .006); ring(o, t + .02, [2450, 3720, 5180], .3, .035); },
    swing: (o, v, t) => hiss(o, t, .17, 'bandpass', 600, 2600, .4, 1.1, .02, nP),
    heavy: (o, v, t) => { hiss(o, t, .24, 'bandpass', 300, 1200, .45, .9, .03, nP); tone(o, t + .05, 105, 55, .18, 'sine', .4); },
    clang: (o, v, t) => { hiss(o, t, .03, 'highpass', 2200, 2200, .45, .7, .001); tone(o, t, 160, 80, .12, 'sine', .4); ring(o, t, [1850, 2930, 4410, 6100], .45, .045); ring(v, t, [2930, 4410], .5, .025); },
    stab: (o, v, t) => { hiss(o, t, .08, 'bandpass', 3000, 7000, .35, 1.5, .002); hiss(o, t + .02, .06, 'lowpass', 1400, 500, .4, .7, .002, nP); },
    shot: (o, v, t) => { tone(o, t, 210, 150, .12, 'triangle', .22, .002); hiss(o, t, .22, 'highpass', 1200, 4500, .3, .8, .01); },
    arrowHit: (o, v, t) => { hiss(o, t, .05, 'lowpass', 2500, 600, .45, .7, .001, nP); tone(o, t, 180, 90, .08, 'sine', .3); },
    magic: (o, v, t) => { tone(o, t, 820, 1500, .16, 'sine', .14); tone(o, t, 1230, 2250, .16, 'sine', .06); hiss(o, t, .2, 'bandpass', 3000, 6000, .1, 4, .01); tone(v, t, 1640, 1640, .5, 'sine', .04, .01); },
    magicHit: (o, v, t) => { tone(o, t, 1320, 990, .25, 'sine', .1); tone(o, t, 1980, 1480, .25, 'sine', .05); hiss(o, t, .12, 'bandpass', 2500, 1200, .2, 1.5, .002, nP); tone(v, t, 1320, 1320, .6, 'sine', .04); },
    charge: (o, v, t) => { tone(o, t, 120, 480, .6, 'sawtooth', .04, .2); hiss(o, t, .6, 'bandpass', 600, 3000, .12, 3, .3); },
    circle: (o, v, t) => { tone(o, t, 220, 330, .9, 'sine', .05, .3); tone(v, t, 660, 990, .9, 'sine', .03, .3); },
    heal: (o, v, t) => [660, 880, 1320, 1760].forEach((f, i) => { tone(o, t + i * .07, f, f, .45, 'sine', .1); tone(v, t + i * .07, f, f, .6, 'sine', .05); }),
    shield: (o, v, t) => { [520, 783, 1046, 1568].forEach((f, i) => tone(o, t + i * .015, f, f * .995, .9, 'sine', .06, .02)); tone(v, t, 1046, 1046, 1.2, 'sine', .05, .05); hiss(o, t, .5, 'bandpass', 4000, 2000, .08, 3, .1); },
    dash: (o, v, t) => { hiss(o, t, .26, 'bandpass', 380, 3600, .4, 1.2, .02, nP); hiss(v, t, .3, 'bandpass', 800, 2500, .15, 1, .03, nP); },
    slam: (o, v, t) => R.quake(o, v, t, 1),
    boom: (o, v, t, k = 1) => R.explode(o, v, t, k),
    fire: (o, v, t) => R.fireCast(o, v, t),
    hitP: (o, v, t) => { hiss(o, t, .07, 'lowpass', 1800, 500, .45, .7, .001, nP); tone(o, t, 150, 70, .09, 'sine', .4); },
    hitM: (o, v, t) => { tone(o, t, 760, 280, .09, 'square', .1); hiss(o, t, .07, 'bandpass', 3200, 1800, .2, 2, .002); },
    crit: (o, v, t) => { R.clang(o, v, t); tone(o, t, 190, 55, .16, 'sine', .5); },
    hurt: (o, v, t) => { tone(o, t, 220, 120, .12, 'sawtooth', .1); hiss(o, t, .08, 'lowpass', 900, 300, .3, .7, .002, nP); },
    coin: (o, v, t) => { tone(o, t, 1320, 1320, .07, 'square', .06); tone(o, t + .06, 1760, 1760, .18, 'square', .06); tone(v, t + .06, 1760, 1760, .3, 'sine', .03); },
    tick: (o, v, t) => tone(o, t, 1500, 1500, .05, 'triangle', .06),
    death: (o, v, t) => { tone(o, t, 320, 70, .6, 'sawtooth', .12, .01); hiss(o, t, .4, 'lowpass', 800, 150, .25, .7, .01, nB); },
    tower: (o, v, t) => { R.explode(o, v, t, 2.2); R.rubble(o, v, t + .25); },
    recall: (o, v, t) => { tone(o, t, 380, 1150, 2.2, 'sine', .06, .3); tone(v, t, 570, 1720, 2.2, 'sine', .05, .3); },
    warp: (o, v, t) => { tone(o, t, 1400, 300, .35, 'sine', .14); hiss(o, t, .3, 'bandpass', 3000, 600, .2, 2, .002); tone(v, t, 900, 300, .5, 'sine', .06); },
    lvl: (o, v, t) => [523, 659, 784, 1046].forEach((f, i) => { tone(o, t + i * .08, f, f, .35, 'triangle', .12); tone(v, t + i * .08, f, f, .5, 'sine', .05); }),
    good: (o, v, t) => [523, 659, 784, 1046].forEach((f, i) => tone(o, t + i * .09, f, f, .4, 'square', .05)),
    bad: (o, v, t) => [440, 349, 294, 220].forEach((f, i) => tone(o, t + i * .11, f, f, .45, 'square', .05)),
    ping: (o, v, t) => { tone(o, t, 1320, 1320, .12, 'sine', .16); tone(o, t + .11, 1760, 1760, .2, 'sine', .14); tone(v, t + .11, 1760, 1760, .3, 'sine', .06); },
    emote: (o, v, t) => { tone(o, t, 520, 880, .12, 'sine', .14); tone(o, t + .06, 990, 1240, .1, 'triangle', .07); },
    multi: (o, v, t, k = 1) => { const n = Math.max(2, Math.min(5, Math.round(k * 2))); tone(o, t, 70, 40, .6, 'sine', .32); hiss(o, t, .5, 'lowpass', 900, 120, .18, .6, .005, nB);
      for (let i = 0; i < n; i++) { const f = [392, 494, 587, 698, 784][i]; tone(o, t + .08 + i * .09, f, f, .32, 'sawtooth', .05); tone(o, t + .08 + i * .09, f * 2, f * 2, .25, 'square', .02); }
      const top = [784, 880, 988, 1175, 1319][n - 1]; tone(o, t + .1 + n * .09, top, top, .9, 'sawtooth', .06); tone(v, t + .1 + n * .09, top, top, 1.2, 'sine', .07); },
    first: (o, v, t) => { [392, 523, 659, 784].forEach((f, i) => tone(o, t + i * .07, f, f, .5, 'sawtooth', .045)); tone(o, t + .3, 1046, 1046, .8, 'square', .05); tone(v, t + .3, 1046, 1046, 1, 'sine', .05); },
    win: (o, v, t) => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => { tone(o, t + i * .13, f, f, .5, 'square', .06); tone(v, t + i * .13, f, f, .6, 'sine', .03); }),
    lose: (o, v, t) => [392, 349, 311, 262, 196].forEach((f, i) => tone(o, t + i * .2, f, f, .6, 'triangle', .09)),
    click: (o, v, t) => tone(o, t, 900, 700, .04, 'triangle', .07) };
  const GAP = { vx: .22, farHit: .085, hitP: .045, hitM: .045, crit: .05, swing: .05, shot: .05, magic: .05, coin: .08, tick: .06, hurt: .12, explode: .07, boom: .07, clang: .05, slash: .05, stab: .04, arrowHit: .04, magicHit: .05, fireball: .06, burn: .3, rubble: .2, circle: .3, thunder: .08, quake: .1, whoomp: .08, charge: .3 };
  function play(name, p, vol = 1, size = 1, rate = 1) { if (!ctx || ctx.state !== 'running' || !(R[name] || SMP[name]) || getVol() <= 0) return; applyVol(); const now = ctx.currentTime;
    if (last[name] && now - last[name] < (GAP[name] || (name.startsWith('vx_') ? .22 : .03))) return; let k = vol * lvOf(name.startsWith('vx_') ? 'v' : name === 'farHit' ? 'a' : 's'), pan = 0; if (k <= .001) return;
    let lp = 0; if (p) { const L = getL(); if (L) { const dx = p.x - L.x, dz = p.z - L.z, d = Math.hypot(dx, dz), MX = 72; if (d > MX) return; k *= Math.max(.06, Math.pow(1 - d / MX, 1.6)); pan = Math.max(-.85, Math.min(.85, dx / 28)); if (d > 12) lp = 18000 * Math.pow(.08, (d - 12) / (MX - 12)); } }
    if (voices > 18) return; last[name] = now; voices++; setTimeout(() => voices--, 900);
    const g = ctx.createGain(); g.gain.value = k; let tail = g;
    if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(700, lp); f.Q.value = .5; g.connect(f); tail = f; }
    if (ctx.createStereoPanner && pan) { const pn = ctx.createStereoPanner(); pn.pan.value = pan; tail.connect(pn); pn.connect(master); } else tail.connect(master);
    const vs = ctx.createGain(); vs.gain.value = k * (lp ? 1.1 : .8); vs.connect(verbIn);
    let used = false; const route = SMP[name];
    if (route) { const list = route(size).filter(n => BUF[n]); if (list.length) { const n = list[Math.floor(Math.random() * list.length)], big = name === 'explode' || name === 'boom' ? Math.min(1.25, .7 + size * .3) : 1;
        try { playBuf(g, vs, now + .005, BUF[n], (SGAIN[name] || .8) * big, (name === 'explode' && size < .75 ? 1.05 : 1) * rate * (.96 + Math.random() * .08)); used = true;
          if (name === 'tower' && BUF.boomLow_1) playBuf(g, vs, now + .03, BUF.boomLow_1, .9, 1); } catch (e) { } } }
    if (!used && !R[name]) return; if (!used || LAYER[name]) try { if (used && name === 'explode') { hiss(g, now + .005, .6 + .4 * size, 'lowpass', 600, 90, .25, .5, .01, nB); tone(g, now + .005, 60, 28, .5, 'sine', .3, .005); }
      else if (used && name === 'clang') ring(g, now + .005, [1850, 2930, 4410], .4, .03); else if (used && name === 'tower') R.rubble(g, vs, now + .2); else R[name](g, vs, now + .005, size); } catch (e) { }
    try { if (CINE[name]) cine(g, now + .005, CINE[name], size); if (WHOOSH[name]) whoosh(g, now, WHOOSH[name]); } catch (e) { } setTimeout(() => { try { g.disconnect(); vs.disconnect(); } catch (e) { } }, 3200); }
  /* menu music: soft pad + arpeggio, Am-F-C-G */
  const CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]];
  let mEl = null, mSrc = null, mG = null, mFail = false, amb = null;
  function startFile() { if (mFail || !ctx) return false; try { if (!mEl) { mEl = new Audio(opts.music || new URL('./mus/lobby.mp3', import.meta.url).href); mEl.loop = true; mEl.preload = 'auto'; mEl.crossOrigin = 'anonymous'; mEl.addEventListener('error', () => { mFail = true; if (musicOn) { stopFile(); startMusic(); } });
        mSrc = ctx.createMediaElementSource(mEl); mG = ctx.createGain(); mG.gain.value = .0001; mSrc.connect(mG); mG.connect(busM || master); }
      const t = ctx.currentTime; mG.gain.cancelScheduledValues(t); mG.gain.setValueAtTime(Math.max(.0001, mG.gain.value), t); mG.gain.exponentialRampToValueAtTime(.55, t + 2); const pr = mEl.play(); if (pr && pr.catch) pr.catch(() => { }); return true; } catch (e) { mFail = true; return false; } }
  function stopFile() { if (!mEl || !mG || !ctx) return; const t = ctx.currentTime; mG.gain.cancelScheduledValues(t); mG.gain.setValueAtTime(Math.max(.0001, mG.gain.value), t); mG.gain.exponentialRampToValueAtTime(.0001, t + 1.4); setTimeout(() => { if (!musicOn && mEl) mEl.pause(); }, 1500); }
  function ambient(on) { if (!ctx) return; if (on && !amb) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); s.buffer = nB; s.loop = true; f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = .0001;
      l.frequency.value = .07; lg.gain.value = .018; l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(busA || master); s.start(); l.start(); g.gain.setValueAtTime(.0001, ctx.currentTime); g.gain.linearRampToValueAtTime(.04, ctx.currentTime + 3); amb = { s, l, g }; }
    else if (!on && amb) { const a = amb; amb = null; try { a.g.gain.cancelScheduledValues(ctx.currentTime); a.g.gain.setValueAtTime(a.g.gain.value, ctx.currentTime); a.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 1); setTimeout(() => { try { a.s.stop(); a.l.stop(); a.g.disconnect(); } catch (e) { } }, 1200); } catch (e) { } } }
  function startMusic() { if (!ctx || musT) return; if (startFile()) return; musicG = ctx.createGain(); musicG.gain.value = 0.0001; musicG.gain.exponentialRampToValueAtTime(.5, ctx.currentTime + 2.5);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; musicG.connect(lp); lp.connect(busM || master); const ms = ctx.createGain(); ms.gain.value = .35; musicG.connect(ms); ms.connect(verbIn); musicG._lp = lp; musicG._ms = ms; musStep = 0; musNext = ctx.currentTime + .1;
    musT = setInterval(() => { if (!ctx) return; applyVol(); while (musNext < ctx.currentTime + .4) { const bar = Math.floor(musStep / 8) % 4, st = musStep % 8, c = CH[bar], t = musNext;
        if (st === 0) c.forEach(f => [-.6, .6].forEach(dt => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt * 10; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.022, t + .8); g.gain.setValueAtTime(.022, t + 3); g.gain.exponentialRampToValueAtTime(.0001, t + 4.2); o.connect(g); g.connect(musicG); o.start(t); o.stop(t + 4.3); }));
        const ar = [c[0] * 2, c[1] * 2, c[2] * 2, c[1] * 2, c[0] * 4, c[2] * 2, c[1] * 2, c[2] * 2][st]; tone(musicG, t, ar, ar, .45, 'triangle', .05, .01);
        if (st === 0 || st === 4) tone(musicG, t, c[0] / 2, c[0] / 2, .9, 'sine', .12, .02);
        musStep++; musNext += .5; } }, 120); }
  function stopMusic() { stopFile(); if (!musT) return; clearInterval(musT); musT = null; const g = musicG; musicG = null; if (g && ctx) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), ctx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.2); } catch (e) { } setTimeout(() => { try { g.disconnect(); g._lp.disconnect(); g._ms.disconnect(); } catch (e) { } }, 1500); } }
  return { play, unlock, applyVol, vox: (kit, kind, p, vol = 1) => play('vx_' + kit + '_' + kind, p, vol, 1, VRATE[kit] || 1), names: () => Object.keys(R), loaded: () => Object.keys(BUF).length, music(on) { if (musicOn === !!on && (on ? (mEl && !mEl.paused) || musT : true)) return; musicOn = !!on; if (on) startMusic(); else stopMusic(); }, ambient(on) { ambOn = !!on; ambient(ambOn); }, get ready() { return !!ctx; } };
}
