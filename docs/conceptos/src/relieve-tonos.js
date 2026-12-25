Object.assign(I, {
  fieltro: (f, t, v = .4, d = 2.6) => { const l = filt('lowpass', f * 3.2, .4, env(t, .012, d, v)); osc(f, 'triangle', t, d + .3, l); osc(f * 2, 'sine', t, d, env(t, .01, d * .4, v * .18)); noiseSrc(t, .05, filt('lowpass', 500, 1, env(t, .003, .05, v * .5))); },
  olla: (f, t, v = .6) => { const o = osc(f * 1.9, 'sine', t, 1.2, env(t, .003, .7, v)); o.frequency.exponentialRampToValueAtTime(f, AC.currentTime + t + .09); noiseSrc(t, .03, filt('bandpass', 700, 2, env(t, .001, .03, v))); },
  arena: (f, t, v = .5, d = 1.6) => { const b = filt('bandpass', 2600, .9, env(t, .5, d, v * .32)); b.frequency.linearRampToValueAtTime(900, AC.currentTime + t + d + .5); noiseSrc(t, d + .6, b); osc(f, 'sine', t, d + 1.5, env(t, .4, d + .9, v * .42)); },
  brasa: (f, t, v = .24, d = 3.6) => { [1, 1.5, 2].forEach((m, i) => osc(f * m, 'triangle', t, d + 1, filt('lowpass', 700, .6, env(t, .9, d, v / (i + 1))))); for (let i = 0; i < 9; i++) noiseSrc(t + .2 + Math.random() * d * .7, .012, filt('bandpass', 1500 + Math.random() * 2500, 4, env(t + .2 + i * d * .07, .002, .02, v * 1.4))); },
  kalimba: (f, t, v = .42, d = 1.9) => { osc(f, 'sine', t, d + .3, env(t, .003, d, v)); osc(f * 5.4, 'sine', t, .4, env(t, .001, .16, v * .3)); },
  caja: (f, t, v = .26, d = 1.7) => { osc(f, 'sine', t, d + .2, env(t, .002, d, v)); osc(f * 2.76, 'sine', t, .7, env(t, .001, .5, v * .35)); noiseSrc(t, .008, filt('highpass', 3000, 1, env(t, .001, .01, v * .6))); },
  tecla: (f, t, v = .5) => { noiseSrc(t, .018, filt('bandpass', 2400, 3, env(t, .001, .018, v * 1.5, 0))); osc(150, 'sine', t, .12, env(t, .001, .07, v, 0)); if (f) { osc(f, 'triangle', t + .03, 1, env(t + .03, .005, .7, v * .45)); } },
  gong: (f, t, v = .26, d = 7) => [[1, 1], [1.48, .6], [2.09, .5], [2.56, .3], [3.4, .18]].forEach(([m, a]) => osc(f * m, 'sine', t, d + 1, env(t, .06 + m * .05, d / m, v * a))),
  gota: (f, t, v = .4) => { const o = osc(f * .7, 'sine', t, .8, env(t, .004, .34, v)); o.frequency.exponentialRampToValueAtTime(f * 1.5, AC.currentTime + t + .1); osc(f * 1.5, 'sine', t + .09, 1.6, env(t + .09, .02, 1.1, v * .3)); },
});
const TONOS = {
  guijarro: [seq('cuenco', [[262, 0], [330, 1.9], [392, 3.8]], .2, 5), seq('cuenco', [[523, 0]], .2, 2.2), seq('cuenco', [[392, 0], [262, 1.7]], .22, 5)],
  arcilla: [seq('olla', [[98, 0], [147, .5], [131, 1], [98, 1.75], [147, 2.25], [196, 2.75], [147, 3.5]]), seq('olla', [[147, 0], [196, .24]]), seq('olla', [[196, 0], [147, .6], [98, 1.4]])],
  arena: [seq('arena', [[220, 0], [277, 2], [330, 4]]), seq('arena', [[330, 0]], .5, .9), seq('arena', [[330, 0], [220, 1.9]], .5, 2.2)],
  brasa: [seq('brasa', [[110, 0], [147, 2.1], [165, 4.2]]), seq('brasa', [[220, 0]], .24, 1.5), seq('brasa', [[165, 0], [110, 1.9]])],
  cojin: [seq('fieltro', [[262, 0], [330, .7], [392, 1.4], [494, 2.3], [440, 3.2], [392, 4]]), seq('fieltro', [[392, 0], [523, .22]]), seq('fieltro', [[494, 0], [392, .8], [330, 1.6], [262, 2.6]])],
  laminas: [seq('kalimba', [[294, 0], [440, .32], [587, .64], [740, .96], [587, 1.6], [880, 1.92], [740, 2.6]]), seq('kalimba', [[587, 0], [880, .16]]), seq('kalimba', [[880, 0], [740, .3], [587, .6], [440, .9], [294, 1.5]])],
  pines: [seq('caja', Array.from({ length: 14 }, (_, i) => [[659, 784, 988, 1175, 1319][(i * 3) % 5], i * .24])), seq('caja', [[988, 0], [1175, .08], [1319, .16]]), seq('caja', [[1319, 0], [1175, .3], [988, .6], [784, 1], [659, 1.5]])],
  interruptor: [seq('tecla', [[392, 0], [494, .5], [587, 1], [784, 1.5]]), seq('tecla', [[587, 0], [0, .16]]), seq('tecla', [[587, 0], [392, .5], [0, 1.1]])],
  portal: [seq('gong', [[82, 0], [110, 2.4], [165, 4.6]]), seq('gong', [[220, 0]], .2, 2.4), seq('gong', [[165, 0], [82, 2]])],
  gota: [seq('gota', [[523, 0], [659, .5], [784, .85], [587, 1.5], [880, 1.9], [1047, 2.6]]), seq('gota', [[784, 0], [1047, .2]]), seq('gota', [[1047, 0], [784, .5], [523, 1.2]])],
};
