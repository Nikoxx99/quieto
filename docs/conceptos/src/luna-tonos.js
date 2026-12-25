Object.assign(I, {
  ola: (t, v = .22, d = 4) => { const g = env(t, d * .45, d * .7, v), l = filt('lowpass', 420, .5, g); l.frequency.linearRampToValueAtTime(1500, AC.currentTime + t + d * .45); l.frequency.linearRampToValueAtTime(350, AC.currentTime + t + d * 1.1); noiseSrc(t, d * 1.2, l); },
});
const TONOS = {
  marea: [() => { I.ola(0); I.ola(3.4); [[294, .8], [440, 2.6], [587, 4.4]].forEach(([f, t]) => I.luna(f, t, .22, 3)); }, () => { I.ola(0, .16, 1.2); I.luna(587, .1, .2, 1.3); }, () => { I.luna(440, 0, .22, 3, 1.1); I.luna(294, 1.9, .22, 3.6, 1.1); I.ola(2.4, .2, 4); }],
  halo: [() => { [[220, 0], [330, 1.4], [440, 2.8], [554, 4.2]].forEach(([f, t]) => I.velo(f, t, .17, 3.6)); I.cristal(880, 4.6, .1, 4); }, seq('cristal', [[659, 0], [880, .18]], .18, 1.8), () => { I.cristal(880, 0, .16, 3); I.velo(440, .3, .17, 3); I.velo(220, 1.8, .2, 3.6); }],
  creciente: [seq('arpa', [[294, 0], [370, .55], [440, 1.05], [554, 1.5], [659, 1.9], [740, 2.25], [880, 2.55], [1109, 3.1]], .26, 3.4), seq('arpa', [[554, 0], [740, .12]], .3, 2), seq('arpa', [[1109, 0], [880, .3], [740, .65], [554, 1.05], [440, 1.5], [294, 2.1]], .26, 3.4)],
};
