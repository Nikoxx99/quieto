// Posturas como ángulos de articulaciones: 0 = derecha, 90 = abajo. El suelo queda en y = 0.
export type Figura = {
  /** 1 de frente, 0 de perfil. */
  v: number;
  torso: [number, number];
  cabeza: number;
  brazoI: number[];
  brazoD: number[];
  piernaI: number[];
  piernaD: number[];
  /** 1 sentada con las piernas cruzadas: acorta las piernas por la perspectiva. */
  sentada?: number;
};

/** x0, y0, r0, x1, y1, r1, extremidad */
export type Capsula = [number, number, number, number, number, number, number];
export type Cuerpo = { capsulas: Capsula[]; ancho: number; alto: number };

const RAD = Math.PI / 180;
type P = [number, number];

const entreAngulos = (a: number, b: number, t: number) => a + (((((b - a) % 360) + 540) % 360) - 180) * t;

function entreListas(a: number[], b: number[], t: number): number[] {
  const n = Math.max(a.length, b.length);
  const en = (q: number[], i: number) => q[Math.min(i, q.length - 1)];
  return Array.from({ length: n }, (_, i) => entreAngulos(en(a, i), en(b, i), t));
}

export function mezclar(a: Figura, b: Figura, t: number): Figura {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    v: a.v + (b.v - a.v) * t,
    torso: entreListas(a.torso, b.torso, t) as [number, number],
    cabeza: entreAngulos(a.cabeza, b.cabeza, t),
    brazoI: entreListas(a.brazoI, b.brazoI, t),
    brazoD: entreListas(a.brazoD, b.brazoD, t),
    piernaI: entreListas(a.piernaI, b.piernaI, t),
    piernaD: entreListas(a.piernaD, b.piernaD, t),
    sentada: (a.sentada ?? 0) + ((b.sentada ?? 0) - (a.sentada ?? 0)) * t,
  };
}

/** La misma postura hacia el otro lado. */
export function reflejar(f: Figura): Figura {
  const m = (a: number[]) => a.map((x) => 180 - x);
  return {
    v: f.v,
    torso: m(f.torso) as [number, number],
    cabeza: 180 - f.cabeza,
    brazoI: m(f.brazoD),
    brazoD: m(f.brazoI),
    piernaI: m(f.piernaD),
    piernaD: m(f.piernaI),
    sentada: f.sentada,
  };
}

export function armarCuerpo(f: Figura, aire = 0): Cuerpo {
  const ir = (o: P, a: number, l: number): P => [o[0] + Math.cos(a * RAD) * l, o[1] + Math.sin(a * RAD) * l];
  const entre = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const { v } = f;
  const s = f.sentada ?? 0;
  const muslo = 41 - 4 * s;
  const canilla = 39 - 3 * s;
  const cadera: P = [0, 0];
  const medio = ir(cadera, f.torso[0], 24);
  const pecho = ir(medio, f.torso[1], 16);
  const cuello = ir(medio, f.torso[1], 29);
  const px = Math.cos((f.torso[1] + 90) * RAD);
  const py = Math.sin((f.torso[1] + 90) * RAD);
  const hx = Math.cos((f.torso[0] + 90) * RAD);
  const hy = Math.sin((f.torso[0] + 90) * RAD);
  const hombro = ir(medio, f.torso[1], 24);
  const S = 13.5 * v;
  const H = 6.5 * v;
  const hombroI: P = [hombro[0] - px * S, hombro[1] - py * S];
  const hombroD: P = [hombro[0] + px * S, hombro[1] + py * S];
  const caderaI: P = [-hx * H, -hy * H];
  const caderaD: P = [hx * H, hy * H];
  const cabezaA = ir(cuello, f.cabeza, 11);
  const cabezaB = ir(cuello, f.cabeza, 17);

  const capsulas: Capsula[] = [];
  let extremidad = 0;
  const cap = (a: P, b: P, r: number, q: number) => capsulas.push([a[0], a[1], r, b[0], b[1], q, extremidad]);
  const pe = 9.4 + aire * 1.1;
  cap(cadera, medio, 9.4 + v * 0.6, 7.6 + v * 0.8);
  cap(medio, pecho, 7.6 + v * 0.8, pe);
  cap(pecho, hombro, pe, 7.4);
  cap(hombro, cuello, 6, 4.2);
  cap(cuello, cabezaA, 3.8, 4.4);
  cap(cabezaA, cabezaB, 7.4, 8.2);
  if (v > 0.05) {
    cap(hombroI, hombroD, 5.4, 5.4);
    cap(caderaI, caderaD, 8.4, 8.4);
  }
  for (const [o, a] of [
    [hombroI, f.brazoI],
    [hombroD, f.brazoD],
  ] as [P, number[]][]) {
    extremidad++;
    const codo = ir(o, a[0], 27);
    const muneca = ir(codo, a[1], 24);
    const mano = ir(muneca, a[2] ?? a[1], 8);
    const ante = entre(codo, muneca, 0.3);
    cap(o, codo, 5, 3.7);
    cap(codo, ante, 3.7, 3.9);
    cap(ante, muneca, 3.9, 2.4);
    cap(muneca, mano, 2.7, 1.8);
  }
  for (const [o, a] of [
    [caderaI, f.piernaI],
    [caderaD, f.piernaD],
  ] as [P, number[]][]) {
    extremidad++;
    const rodilla = ir(o, a[0], muslo);
    const tobillo = ir(rodilla, a[1], canilla);
    const pie = ir(tobillo, a[2], 13);
    const gemelo = entre(rodilla, tobillo, 0.32);
    cap(o, rodilla, 8.6, 5.4);
    cap(rodilla, gemelo, 5.2, 5.6);
    cap(gemelo, tobillo, 5.6, 3.1);
    cap(tobillo, pie, 3.5, 2.2);
  }

  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const c of capsulas)
    for (const [x, y, r] of [
      [c[0], c[1], c[2]],
      [c[3], c[4], c[5]],
    ]) {
      x0 = Math.min(x0, x - r);
      x1 = Math.max(x1, x + r);
      y0 = Math.min(y0, y - r);
      y1 = Math.max(y1, y + r);
    }
  const dx = -(x0 + x1) / 2;
  for (const c of capsulas) {
    c[0] += dx;
    c[3] += dx;
    c[1] -= y1;
    c[4] -= y1;
  }
  return { capsulas, ancho: x1 - x0, alto: y1 - y0 };
}

export const suave = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};
