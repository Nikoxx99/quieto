Object.assign(I, {
  velo: (f, t, v = .2, d = 4.6) => { [-6, 0, 7].forEach((x, i) => osc(f, 'sine', t, d + 2, env(t, 1.2 + i * .2, d, v * .55), x)); osc(f * 2, 'sine', t, d + 2, env(t, 1.8, d * .8, v * .22), 4); osc(f * 3, 'sine', t, d + 2, env(t, 2.2, d * .6, v * .07)); noiseSrc(t, d, filt('bandpass', f * 4, 1.2, env(t, 1.6, d * .6, v * .05))); },
  arpa: (f, t, v = .3, d = 3.2) => [1, 2, 3, 4, 5].forEach(n => osc(f * n, 'sine', t, d + .3, env(t, .006, d / n, v / Math.pow(n, 1.7)))),
  cristal: (f, t, v = .22, d = 5) => [[1, 1], [2.002, .4], [2.76, .22], [5.4, .08]].forEach(([m, a]) => osc(f * m, 'sine', t, d + 1, env(t, .09, d / Math.sqrt(m), v * a))),
  petalo: (f, t, v = .26, d = 3) => { osc(f, 'sine', t, d + .5, env(t, .03, d, v)); osc(f * 4, 'sine', t, 1.2, env(t, .01, .7, v * .14)); osc(f / 2, 'sine', t, d + 1, env(t, .5, d, v * .5)); },
  luna: (f, t, v = .22, d = 3.6, de = .89) => { const o = osc(f * de, 'sine', t, d + 1.4, env(t, .7, d, v)); o.frequency.exponentialRampToValueAtTime(f, AC.currentTime + t + .9); const l = AC.createOscillator(), k = AC.createGain(); l.frequency.value = 4.2; k.gain.value = f * .006; l.connect(k); k.connect(o.frequency); l.start(AC.currentTime + t + .9); l.stop(AC.currentTime + t + d + 1.4); osc(f / 2, 'sine', t, d + 1, env(t, 1, d, v * .5)); },
});
