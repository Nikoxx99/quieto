// Posturas como ángulos de articulaciones. 0 = derecha, 90 = abajo. El suelo queda en y = 0.
const RAD = Math.PI / 180;
const POSES = {
  montana:  { v: 1, tor: [-90, -90], hd: -90, aL: [100, 96], aR: [80, 84], lL: [93, 91, 165], lR: [87, 89, 15] },
  saludo:   { v: 1, tor: [-90, -90], hd: -90, aL: [-98, -84], aR: [-82, -96], lL: [93, 91, 165], lR: [87, 89, 15] },
  arbol:    { v: 1, tor: [-90, -90], hd: -90, aL: [-115, -42], aR: [-65, -138], lL: [91, 90, 165], lR: [38, 141, 118] },
  guerrero: { v: 1, tor: [-90, -90], hd: -90, aL: [180, 180], aR: [0, 0], lL: [146, 146, 176], lR: [7, 90, 4] },
  guerreroUno: { v: 0, tor: [-88, -94], hd: -84, aL: [-100, -94], aR: [-90, -84], lL: [149, 150, 42], lR: [12, 90, 2] },
  triangulo:{ v: 1, tor: [-20, -14], hd: -12, aL: [-90, -90], aR: [90, 90], lL: [121, 121, 172], lR: [59, 59, 6] },
  perro:    { v: 0, tor: [48, 44], hd: 104, aL: [46, 47, 16], aR: [48, 45, 16], lL: [106, 104, 12], lR: [104, 105, 10] },
  cobra:    { v: 0, tor: [-14, -52], hd: -72, aL: [150, 50, 2], aR: [148, 52, 2], lL: [179, 180, 176], lR: [178, 180, 176] },
  nino:     { v: 0, tor: [-14, 20], hd: 34, aL: [22, 6], aR: [24, 4], lL: [22, 180, 178], lR: [21, 180, 178] },
  barco:    { v: 0, tor: [-122, -116], hd: -106, aL: [2, -4], aR: [4, -6], lL: [-38, -38, -58], lR: [-37, -37, -56] },
  puente:   { v: 0, tor: [160, 126], hd: 176, aL: [6, 2], aR: [8, 2], lL: [4, 90, 2], lR: [2, 90, 2] },
  pinza:    { v: 0, tor: [26, 78], hd: 100, aL: [112, 72, 12], aR: [106, 76, 12], lL: [90, 91, 4], lR: [92, 90, 4] },
  loto:     { v: 1, tor: [-90, -90], hd: -90, aL: [104, 116], aR: [76, 64], lL: [160, 9, 14], lR: [20, 171, 166], sit: 1 },
};
const lerpA = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;
const mixPose = (A, B, t) => {
  const m = (a, b) => { const n = Math.max(a.length, b.length), g = (q, i) => i < q.length ? q[i] : q[q.length - 1]; return Array.from({ length: n }, (_, i) => lerpA(g(a, i), g(b, i), t)); };
  return { v: A.v + (B.v - A.v) * t, tor: m(A.tor, B.tor), hd: lerpA(A.hd, B.hd, t), aL: m(A.aL, B.aL), aR: m(A.aR, B.aR),
    lL: m(A.lL, B.lL), lR: m(A.lR, B.lR), sit: (A.sit || 0) + ((B.sit || 0) - (A.sit || 0)) * t };
};
function body(p, breath = 0) {
  if (typeof p === 'string') p = POSES[p];
  const go = (o, a, l) => [o[0] + Math.cos(a * RAD) * l, o[1] + Math.sin(a * RAD) * l];
  const v = p.v, s = p.sit || 0, thigh = 41 - 4 * s, shin = 39 - 3 * s;
  const hip = [0, 0], mid = go(hip, p.tor[0], 24), chest = go(mid, p.tor[1], 16), neck = go(mid, p.tor[1], 29);
  const px = Math.cos((p.tor[1] + 90) * RAD), py = Math.sin((p.tor[1] + 90) * RAD);
  const hx = Math.cos((p.tor[0] + 90) * RAD), hy = Math.sin((p.tor[0] + 90) * RAD);
  const sh = go(mid, p.tor[1], 24), S = 13.5 * v, H = 6.5 * v;
  const shL = [sh[0] - px * S, sh[1] - py * S], shR = [sh[0] + px * S, sh[1] + py * S];
  const hpL = [-hx * H, -hy * H], hpR = [hx * H, hy * H];
  const headA = go(neck, p.hd, 11), headB = go(neck, p.hd, 17);
  const arm = (o, a) => { const e = go(o, a[0], 27), w = go(e, a[1], 24); return [o, e, w, go(w, a.length > 2 ? a[2] : a[1], 8)]; };
  const leg = (o, a) => { const k = go(o, a[0], thigh), n = go(k, a[1], shin); return [o, k, n, go(n, a[2], 13)]; };
  const AL = arm(shL, p.aL), AR = arm(shR, p.aR), LL = leg(hpL, p.lL), LR = leg(hpR, p.lR);
  const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const b = breath * 1.1, caps = []; let limb = 0;
  const cap = (a, c, r, q) => caps.push([a[0], a[1], r, c[0], c[1], q, limb]);
  cap(hip, mid, 9.4 + v * .6, 7.6 + v * .8); cap(mid, chest, 7.6 + v * .8, 9.4 + b); cap(chest, sh, 9.4 + b, 7.4);
  cap(sh, neck, 6, 4.2); cap(neck, headA, 3.8, 4.4); cap(headA, headB, 7.4, 8.2);
  if (v > .05) { cap(shL, shR, 5.4, 5.4); cap(hpL, hpR, 8.4, 8.4); }
  for (const A of [AL, AR]) { limb++; cap(A[0], A[1], 5, 3.7); cap(A[1], mixp(A[1], A[2], .3), 3.7, 3.9); cap(mixp(A[1], A[2], .3), A[2], 3.9, 2.4); cap(A[2], A[3], 2.7, 1.8); }
  for (const L of [LL, LR]) { limb++; cap(L[0], L[1], 8.6, 5.4); cap(L[1], mixp(L[1], L[2], .32), 5.2, 5.6); cap(mixp(L[1], L[2], .32), L[2], 5.6, 3.1); cap(L[2], L[3], 3.5, 2.2); }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const c of caps) for (const [x, y, r] of [[c[0], c[1], c[2]], [c[3], c[4], c[5]]]) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
  const dx = -(x0 + x1) / 2, dy = -y1, mv = q => [q[0] + dx, q[1] + dy];
  for (const c of caps) { c[0] += dx; c[3] += dx; c[1] += dy; c[4] += dy; }
  const J = { hip: mv(hip), mid: mv(mid), chest: mv(chest), neck: mv(neck), sh: mv(sh), head: mv(mixp(headA, headB, .5)), AL: AL.map(mv), AR: AR.map(mv), LL: LL.map(mv), LR: LR.map(mv) };
  return { caps, J, w: x1 - x0, h: y1 - y0 };
}
function sdf(caps, x, y, k = 5) {
  let d = 1e9, cur = 1e9, id = 0;
  const join = () => { const q = Math.max(k - Math.abs(d - cur), 0) / k; d = Math.min(d, cur) - q * q * k * .25; };
  for (const c of caps) {
    if (c[6] !== id) { join(); cur = 1e9; id = c[6]; }
    const vx = c[3] - c[0], vy = c[4] - c[1], wx = x - c[0], wy = y - c[1];
    const l = vx * vx + vy * vy, h = l ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / l)) : 0;
    cur = Math.min(cur, Math.hypot(wx - h * vx, wy - h * vy) - (c[2] + (c[5] - c[2]) * h));
  }
  join(); return d;
}
// Isolíneas por marching squares, encadenadas en trazados cerrados.
function field(fn, x0, y0, x1, y1, st) {
  const nx = Math.ceil((x1 - x0) / st) + 1, ny = Math.ceil((y1 - y0) / st) + 1, g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = fn(x0 + i * st, y0 + j * st);
  return { g, nx, ny, x0, y0, st };
}
function iso(F, lv, prec = 1) {
  const { g, nx, ny, x0, y0, st } = F, next = new Map(), pts = new Map();
  const H = (i, j) => { const a = g[j * nx + i], b = g[j * nx + i + 1], k = (j * nx + i) * 2; if (!pts.has(k)) pts.set(k, [x0 + (i + (lv - a) / (b - a)) * st, y0 + j * st]); return k; };
  const V = (i, j) => { const a = g[j * nx + i], b = g[(j + 1) * nx + i], k = (j * nx + i) * 2 + 1; if (!pts.has(k)) pts.set(k, [x0 + i * st, y0 + (j + (lv - a) / (b - a)) * st]); return k; };
  const link = (a, b) => { next.set(a, b); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = j * nx + i, c = (g[o] < lv ? 1 : 0) | (g[o + 1] < lv ? 2 : 0) | (g[o + nx + 1] < lv ? 4 : 0) | (g[o + nx] < lv ? 8 : 0);
    if (!c || c === 15) continue;
    const T = () => H(i, j), B = () => H(i, j + 1), L = () => V(i, j), R = () => V(i + 1, j);
    switch (c) {
      case 1: link(L(), T()); break; case 2: link(T(), R()); break; case 3: link(L(), R()); break; case 4: link(R(), B()); break;
      case 5: link(L(), T()); link(R(), B()); break; case 6: link(T(), B()); break; case 7: link(L(), B()); break; case 8: link(B(), L()); break;
      case 9: link(B(), T()); break; case 10: link(T(), R()); link(B(), L()); break; case 11: link(B(), R()); break; case 12: link(R(), L()); break;
      case 13: link(R(), T()); break; case 14: link(T(), L()); break;
    }
  }
  const has = new Set(next.values()), starts = [...next.keys()].filter(k => !has.has(k));
  let d = '';
  const walk = k0 => { let k = k0, s = '', n = 0; while (next.has(k)) { const p = pts.get(k); s += (n++ ? 'L' : 'M') + p[0].toFixed(prec) + ' ' + p[1].toFixed(prec); const q = next.get(k); next.delete(k); k = q; } const p = pts.get(k); return s + (k === k0 ? 'Z' : 'L' + p[0].toFixed(prec) + ' ' + p[1].toFixed(prec)); };
  for (const k of starts) d += walk(k);
  for (const k of [...next.keys()]) if (next.has(k)) d += walk(k);
  return d;
}
const bodyField = (B, m = 4, st = 1.6, k = 5) => field((x, y) => sdf(B.caps, x, y, k), -B.w / 2 - m, -B.h - m, B.w / 2 + m, m, st);
const sil = (B, st = 1.6) => iso(bodyField(B, 4, st), 0);
// Curva suave por puntos
const spline = (P, close) => {
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; const n = P.length, at = i => close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(x => x.toFixed(1)).join(' ')}`; }
  return d + (close ? 'Z' : '');
};
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => hash(a * 57 + b * 113); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
