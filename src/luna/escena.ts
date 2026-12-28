import type { Figura } from "../dominio/cuerpo";

/** Todo se mide en un lienzo de 300 × 650, el mismo de los conceptos. */
export const ANCHO = 300;
export const ALTO = 650;

export type Escena = {
  x: number;
  y: number;
  radio: number;
  /** 0 nueva, 1 llena. */
  fase: number;
  borde: number;
  /** 1 la luna se abre en creciente para sostener la figura. */
  corte: number;
  halo: number;
  arco: number;
  brillo: number;
  alcance: number;
  brilloLejos: number;
  alcanceLejos: number;
  niveles: number;
  nivel: number;
  cuerpo: number;
  pulso: number;
  penumbra: number;
};

export const LUNA: Escena = {
  x: 150,
  y: 410,
  radio: 98,
  fase: 1,
  borde: 5,
  corte: 0,
  halo: 0,
  arco: 0,
  brillo: 0.85,
  alcance: 24,
  brilloLejos: 0.35,
  alcanceLejos: 70,
  niveles: 0,
  nivel: 0,
  cuerpo: 0,
  pulso: 0,
  penumbra: 0,
};

export const CRECIENTE: Partial<Escena> = {
  x: 146,
  y: 322,
  radio: 142,
  fase: 1,
  corte: 1,
  brillo: 0.55,
  alcance: 20,
  brilloLejos: 0,
  cuerpo: 1,
};

export type Cuadro = {
  escena: Partial<Escena>;
  figura?: Figura;
  /** Dónde pisa la figura y a qué escala. */
  suelo?: [number, number, number];
  aire?: number;
  /** Pinta a 60 cuadros mientras algo se mueve rápido. */
  agil?: boolean;
};

// Segundos que tarda cada valor en acercarse a su destino. Lo que sigue al dedo o al aire va casi directo.
const INERCIA: Partial<Record<keyof Escena, number>> = { fase: 0.12, nivel: 0, pulso: 0.25, cuerpo: 0.45 };
const NORMAL = 0.5;

export function acercar(actual: Escena, destino: Escena, dt: number): boolean {
  let moviendo = false;
  for (const k of Object.keys(actual) as (keyof Escena)[]) {
    const inercia = INERCIA[k] ?? NORMAL;
    const falta = destino[k] - actual[k];
    if (Math.abs(falta) > 0.002) moviendo = true;
    actual[k] = inercia === 0 ? destino[k] : actual[k] + falta * (1 - Math.exp(-dt / inercia));
  }
  return moviendo;
}

/** Lugar de cada nivel en el recorrido de la luna. */
export function lugarNivel(i: number): [number, number] {
  const a = Math.PI * (1 - i / 8);
  return [150 + Math.cos(a) * 112, 348 - Math.sin(a) * 206];
}

/** Encaja el lienzo de 300 × 650 en cualquier pantalla sin deformarlo. */
export function encaje(ancho: number, alto: number) {
  const k = Math.min(ancho / ANCHO, alto / (ALTO - 24));
  return { k, dx: (ancho - ANCHO * k) / 2, dy: (alto - ALTO * k) / 2 };
}
