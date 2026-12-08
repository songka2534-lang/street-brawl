/* Synthesized sound effects + menu music (WebAudio, no audio files). */
export function createSfx(opts) {
  const getVol = opts.vol || (() => 80), getL = opts.listener || (() => null);
  let ctx = null, master = null, noise = null, voices = 0, musicOn = false, musicG = null, musT = null, musStep = 0, musNext = 0;
  const last = {};
  function unlock() { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ctx.state === 'suspended') ctx.resume(); applyVol(); if (musicOn && !musT) startMusic(); } catch (e) { } }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, unlock, { passive: true }));
  function applyVol() { if (master) master.gain.value = Math.max(0, Math.min(1, getVol() / 100)) * .7; }
  /* building blocks */
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  function tone(out, t, f0, f1, dur, type = 'sine', peak = .3, a = .005) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(g, t, a, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); }
  function hiss(out, t, dur, ftype, f0, f1, peak = .3, q = 1, a = .004) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = ftype; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(g, t, a, peak, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .05); }
  const R = {
    swing: (o, t) => hiss(o, t, .16, 'bandpass', 700, 2600, .35, 1.2),
    heavy: (o, t) => { hiss(o, t, .22, 'bandpass', 380, 1300, .4, 1); tone(o, t + .04, 110, 60, .16, 'sine', .35); },
    shot: (o, t) => { tone(o, t, 620, 260, .09, 'triangle', .3); hiss(o, t, .06, 'highpass', 3000, 3000, .15); },
    magic: (o, t) => { tone(o, t, 820, 1500, .14, 'sine', .22); tone(o, t, 410, 750, .14, 'triangle', .1); },
    hitP: (o, t) => { hiss(o, t, .07, 'lowpass', 1600, 500, .4); tone(o, t, 150, 70, .09, 'sine', .35); },
    hitM: (o, t) => { tone(o, t, 760, 280, .09, 'square', .12); hiss(o, t, .06, 'bandpass', 3200, 1800, .2, 2); },
    crit: (o, t) => { hiss(o, t, .1, 'lowpass', 2400, 600, .5); tone(o, t, 180, 60, .14, 'sine', .45); tone(o, t + .01, 1900, 1400, .12, 'triangle', .12); },
    hurt: (o, t) => { tone(o, t, 220, 120, .12, 'sawtooth', .12); hiss(o, t, .08, 'lowpass', 900, 300, .3); },
    boom: (o, t) => { hiss(o, t, .55, 'lowpass', 900, 110, .6, .7, .01); tone(o, t, 80, 38, .45, 'sine', .5, .01); },
    fire: (o, t) => { hiss(o, t, .4, 'bandpass', 500, 1600, .35, .8, .03); tone(o, t, 200, 420, .3, 'sawtooth', .05, .03); },
    heal: (o, t) => [660, 880, 1320].forEach((f, i) => tone(o, t + i * .07, f, f, .3, 'sine', .14)),
    shield: (o, t) => [520, 783, 1046].forEach(f => tone(o, t, f, f * .99, .7, 'sine', .1, .003)),
    dash: (o, t) => hiss(o, t, .22, 'bandpass', 420, 3400, .35, 1.4),
    slam: (o, t) => { hiss(o, t, .35, 'lowpass', 700, 120, .55, .7); tone(o, t, 95, 45, .3, 'sine', .5); },
    zap: (o, t) => { tone(o, t, 1300, 220, .16, 'square', .1); hiss(o, t, .12, 'highpass', 2500, 5000, .18); },
    coin: (o, t) => { tone(o, t, 1320, 1320, .07, 'square', .07); tone(o, t + .06, 1760, 1760, .16, 'square', .07); },
    tick: (o, t) => tone(o, t, 1500, 1500, .05, 'triangle', .07),
    death: (o, t) => { tone(o, t, 320, 70, .6, 'sawtooth', .14, .01); hiss(o, t, .4, 'lowpass', 800, 150, .25); },
    tower: (o, t) => { hiss(o, t, 1.3, 'lowpass', 1200, 70, .7, .6, .01); tone(o, t, 70, 30, 1.1, 'sine', .6, .01); hiss(o, t + .15, .9, 'bandpass', 300, 120, .3, .7); },
    recall: (o, t) => { tone(o, t, 380, 1150, 2.2, 'sine', .07, .3); tone(o, t, 570, 1720, 2.2, 'sine', .04, .3); },
    warp: (o, t) => { tone(o, t, 1400, 300, .35, 'sine', .15); hiss(o, t, .3, 'bandpass', 3000, 600, .2, 2); },
    lvl: (o, t) => [523, 659, 784, 1046].forEach((f, i) => tone(o, t + i * .08, f, f, .35, 'triangle', .14)),
    good: (o, t) => [523, 659, 784, 1046].forEach((f, i) => tone(o, t + i * .09, f, f, .4, 'square', .06)),
    bad: (o, t) => [440, 349, 294, 220].forEach((f, i) => tone(o, t + i * .11, f, f, .45, 'square', .06)),
    first: (o, t) => { [392, 523, 659, 784].forEach((f, i) => tone(o, t + i * .07, f, f, .5, 'sawtooth', .05)); tone(o, t + .3, 1046, 1046, .8, 'square', .06); },
    win: (o, t) => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(o, t + i * .13, f, f, .5, 'square', .07)),
    lose: (o, t) => [392, 349, 311, 262, 196].forEach((f, i) => tone(o, t + i * .2, f, f, .6, 'triangle', .1)),
    click: (o, t) => tone(o, t, 900, 700, .04, 'triangle', .08) };
  const GAP = { hitP: .045, hitM: .045, crit: .05, swing: .05, shot: .05, magic: .05, coin: .08, tick: .06, hurt: .12, boom: .06 };
  function play(name, p, vol = 1) { if (!ctx || ctx.state !== 'running' || !R[name] || getVol() <= 0) return; applyVol(); const now = ctx.currentTime;
    if (last[name] && now - last[name] < (GAP[name] || .03)) return; let k = vol;
    if (p) { const L = getL(); if (L) { const d = Math.hypot(p.x - L.x, p.z - L.z); if (d > 42) return; k *= Math.max(.12, 1 - d / 42); } }
    if (voices > 14) return; last[name] = now; voices++; setTimeout(() => voices--, 700);
    const g = ctx.createGain(); g.gain.value = k; g.connect(master); try { R[name](g, now + .005); } catch (e) { } setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 2600); }
  /* menu music: soft pad + arpeggio, Am-F-C-G */
  const CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]];
  function startMusic() { if (!ctx || musT) return; musicG = ctx.createGain(); musicG.gain.value = 0.0001; musicG.gain.exponentialRampToValueAtTime(.5, ctx.currentTime + 2.5);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; musicG.connect(lp); lp.connect(master); musicG._lp = lp; musStep = 0; musNext = ctx.currentTime + .1;
    musT = setInterval(() => { if (!ctx) return; applyVol(); while (musNext < ctx.currentTime + .4) { const bar = Math.floor(musStep / 8) % 4, st = musStep % 8, c = CH[bar], t = musNext;
        if (st === 0) c.forEach(f => [-.6, .6].forEach(dt => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt * 10; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.022, t + .8); g.gain.setValueAtTime(.022, t + 3); g.gain.exponentialRampToValueAtTime(.0001, t + 4.2); o.connect(g); g.connect(musicG); o.start(t); o.stop(t + 4.3); }));
        const ar = [c[0] * 2, c[1] * 2, c[2] * 2, c[1] * 2, c[0] * 4, c[2] * 2, c[1] * 2, c[2] * 2][st]; tone(musicG, t, ar, ar, .45, 'triangle', .05, .01);
        if (st === 0 || st === 4) tone(musicG, t, c[0] / 2, c[0] / 2, .9, 'sine', .12, .02);
        musStep++; musNext += .5; } }, 120); }
  function stopMusic() { if (!musT) return; clearInterval(musT); musT = null; const g = musicG; musicG = null; if (g && ctx) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), ctx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.2); } catch (e) { } setTimeout(() => { try { g.disconnect(); g._lp.disconnect(); } catch (e) { } }, 1500); } }
  return { play, unlock, applyVol, music(on) { musicOn = !!on; if (on) startMusic(); else stopMusic(); }, get ready() { return !!ctx; } };
}
