// Tonos sintetizados en el momento, un timbre por concepto.
let AC, OUT, WET;
function audio() {
  if (AC) { AC.resume(); return; }
  AC = new (window.AudioContext || window.webkitAudioContext)();
  OUT = AC.createDynamicsCompressor(); OUT.connect(AC.destination);
  WET = AC.createConvolver(); const n = AC.sampleRate * 3.2 | 0, b = AC.createBuffer(2, n, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  WET.buffer = b; const g = AC.createGain(); g.gain.value = .35; WET.connect(g); g.connect(OUT);
}
let voices = [];
const stopAll = () => { const t = AC.currentTime; voices.forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .06); }); voices = []; };
function env(t, a, d, v, wet = 1) { const g = AC.createGain(), T = AC.currentTime + t; g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + a + d); const m = AC.createGain(); g.connect(m); m.connect(OUT); if (wet) m.connect(WET); voices.push(m); return g; }
function osc(f, type, t, len, to, det = 0) { const o = AC.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + len); return o; }
function filt(type, f, q, to) { const x = AC.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; }
function noiseSrc(t, len, to) { const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(); s.buffer = b; s.connect(to); s.start(AC.currentTime + t); }
const I = {
  puro: (f, t, v = .3, d = 4) => { osc(f, 'sine', t, d + 1, env(t, .35, d, v)); osc(f * 2, 'sine', t, d, env(t, .5, d * .5, v * .08)); },
  coro: (f, t, v = .1, d = 5) => { const g = env(t, 1.6, d, v), l = filt('lowpass', 900, .5, g); l.frequency.linearRampToValueAtTime(2200, AC.currentTime + t + 2.5); [-9, 0, 8].forEach(x => osc(f, 'sawtooth', t, d + 2, l, x)); },
  madera: (f, t, v = .5) => { osc(f, 'sine', t, .6, env(t, .002, .28, v)); osc(f * 3.93, 'sine', t, .3, env(t, .001, .07, v * .4)); noiseSrc(t, .02, filt('bandpass', 1800, 2, env(t, .001, .02, v * .5))); },
  cuenco: (f, t, v = .28, d = 7) => [[1, 1], [1.003, .7], [2.71, .45], [5.2, .2], [8.1, .08]].forEach(([m, a]) => osc(f * m, 'sine', t, d + 1, env(t, .01, d / Math.sqrt(m), v * a))),
  soplo: (f, t, v = .5, d = 2.4) => { noiseSrc(t, d + .6, filt('bandpass', f, 28, env(t, .35, d, v * 2.4))); osc(f, 'sine', t, d + .6, env(t, .4, d, v * .22)); },
  pulso: (f, t, v = .12, d = .16) => { osc(f, 'square', t, d + .1, filt('lowpass', f * 4, 3, env(t, .004, d, v, 0))); osc(f / 2, 'triangle', t, d + .1, env(t, .004, d, v, 0)); },
  vidrio: (f, t, v = .2, d = 3) => { [[1, 1], [3.01, .3], [6.3, .1]].forEach(([m, a]) => osc(f * m, 'sine', t, d + .5, env(t, .003, d / m, v * a))); osc(f, 'sine', t + .33, 2, env(t + .33, .003, 1.4, v * .25)); },
  cuerno: (f, t, v = .22, d = 3.4) => { const g = env(t, .7, d, v), l = filt('lowpass', 260, 2, g); l.frequency.linearRampToValueAtTime(760, AC.currentTime + t + 1); [-7, 0, 6].forEach(x => osc(f, 'sawtooth', t, d + 1, l, x)); },
  voz: (f, t, v = .3, d = 2.6, vocal = [730, 1090, 2440]) => { const g = env(t, .5, d, v); vocal.forEach((q, i) => { const b = filt('bandpass', q, 9, g); [-6, 5].forEach(x => { const o = osc(f, 'sawtooth', t, d + .7, b, x); const l = AC.createOscillator(), k = AC.createGain(); l.frequency.value = 5; k.gain.value = 2.2; l.connect(k); k.connect(o.frequency); l.start(); l.stop(AC.currentTime + t + d + 1); }); }); },
  sonar: (f, t, v = .3, d = 3.6) => { const o = osc(f, 'sine', t, d + .5, env(t, .01, d, v)); o.frequency.setValueAtTime(f * 1.04, AC.currentTime + t); o.frequency.exponentialRampToValueAtTime(f, AC.currentTime + t + .3); osc(f / 8, 'sine', t, d + 1, env(t, .8, d, v)); },
  cuerda: (f, t, v = .5, d = 2.8) => { for (let n = 1; n < 9; n++) osc(f * n * (1 + n * n * .0002), n > 1 ? 'sine' : 'triangle', t, d + .2, env(t, .004, d / Math.pow(n, .8), v * .6 / Math.pow(n, 1.3))); },
};
const seq = (ins, notes, ...r) => () => notes.forEach(([f, t]) => I[ins](f, t, ...r));
