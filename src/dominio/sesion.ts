import { azar } from "./azar";
import { type Figura, mezclar, reflejar, suave } from "./cuerpo";
import { NIVELES } from "./niveles";
import { postura, SENTADA } from "./posturas";
import { type ContextoRutina, componerRutina } from "./rutina";

export type Patron = { nombre: string; inhala: number; llena: number; exhala: number; vacia: number };
export const PATRONES: Patron[] = [
  { nombre: "Exhalación larga", inhala: 4, llena: 0, exhala: 6, vacia: 0 },
  { nombre: "Coherente", inhala: 5, llena: 0, exhala: 5, vacia: 0 },
  { nombre: "Ola", inhala: 4, llena: 2, exhala: 6, vacia: 0 },
  { nombre: "Caja", inhala: 4, llena: 4, exhala: 4, vacia: 4 },
];
const NATURAL = PATRONES[0];

export type Tramo =
  | { tipo: "postura"; desde: number; hasta: number; id: string; reflejada: boolean; nueva: boolean }
  | { tipo: "aire"; desde: number; hasta: number; patron: Patron }
  | { tipo: "mente"; desde: number; hasta: number; titulo: string; guia: string };

export type NombreTono = "cambio" | "lado" | "vuelta" | "cierre";
export type Tono = { t: number; tono: NombreTono; volumen: number };
export type Sesion = {
  fecha: string;
  nivel: number;
  minutos: number;
  suave: boolean;
  tramos: Tramo[];
  tonos: Tono[];
  duracion: number;
};

export const MIN_MINUTOS = 10;
export const MAX_MINUTOS = 60;
/** Segundos que la figura tarda en llegar a la postura. */
export const PASO = 3.6;
/** Tiempo para sentarse después del descanso, antes de empezar a respirar. */
export const ASIENTO = 12;

/** Reparte el tiempo. Cada nivel le da un poco más a la meditación. */
export function repartir(minutos: number, nivel: number, intensidadBaja: boolean) {
  const total = minutos * 60;
  const mente = Math.round(total * (3 / 7 + 0.02 * nivel) * (intensidadBaja ? 0.6 : 1));
  const aire = Math.round(total / 7);
  return { cuerpo: total - mente - aire, aire, mente };
}

export function crearSesion(
  datos: Omit<ContextoRutina, "segundos" | "suave"> & { minutos: number; nivel: number; suave: boolean },
): Sesion {
  const { fecha, minutos, nivel } = datos;
  const { cuerpo, aire, mente } = repartir(minutos, nivel, datos.suave);
  const rnd = azar(`${fecha}/mente`);
  const tramos: Tramo[] = [];
  const tonos: Tono[] = [];
  let t = 0;

  for (const p of componerRutina({ ...datos, segundos: cuerpo })) {
    tonos.push({ t: t + 0.4, tono: p.reflejada ? "lado" : "cambio", volumen: 1 });
    tramos.push({
      tipo: "postura",
      desde: t,
      hasta: t + p.segundos,
      id: p.postura,
      reflejada: p.reflejada,
      nueva: p.nueva,
    });
    t += p.segundos;
  }

  const patrones = datos.suave || nivel < 1 ? PATRONES.slice(0, 2) : nivel < 2 ? PATRONES.slice(0, 3) : PATRONES;
  tonos.push({ t: t + 0.4, tono: "cambio", volumen: 1 });
  tramos.push({ tipo: "aire", desde: t, hasta: t + aire, patron: patrones[Math.floor(rnd() * patrones.length)] });
  t += aire;

  const { ejercicios, recordar } = NIVELES[nivel];
  const ejercicio = ejercicios[Math.floor(rnd() * ejercicios.length)];
  tonos.push({ t: t + 0.4, tono: "vuelta", volumen: 1 });
  tramos.push({ tipo: "mente", desde: t, hasta: t + mente, ...ejercicio });
  if (recordar)
    for (let r = t + recordar * 60; r < t + mente - 45; r += recordar * 60)
      tonos.push({ t: r, tono: "vuelta", volumen: 0.45 });
  t += mente;
  tonos.push({ t, tono: "cierre", volumen: 1 });

  return { fecha, nivel, minutos, suave: datos.suave, tramos, tonos, duracion: t };
}

export type MomentoAire = "inhala" | "llena" | "exhala" | "vacia";

/** Cuánto aire hay en el cuerpo, de 0 a 1, y en qué parte del ciclo va. */
export function aireEn(t: number, p: Patron = NATURAL): { nivel: number; momento: MomentoAire; ciclo: number } {
  const largo = p.inhala + p.llena + p.exhala + p.vacia;
  const ciclo = Math.floor(t / largo);
  let c = t - ciclo * largo;
  const curva = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  if (c < p.inhala) return { nivel: curva(c / p.inhala), momento: "inhala", ciclo };
  c -= p.inhala;
  if (c < p.llena) return { nivel: 1, momento: "llena", ciclo };
  c -= p.llena;
  if (c < p.exhala) return { nivel: 1 - curva(c / p.exhala), momento: "exhala", ciclo };
  return { nivel: 0, momento: "vacia", ciclo };
}

export function indiceEn(s: Sesion, t: number): number {
  const i = s.tramos.findIndex((x) => t < x.hasta);
  return i < 0 ? s.tramos.length - 1 : i;
}

export function figuraViva(id: string, reflejada: boolean, aire: number): Figura {
  const p = postura(id);
  const f = p.alInhalar ? mezclar(p.figura, p.alInhalar, aire) : p.figura;
  return reflejada ? reflejar(f) : f;
}

/** Figura en un instante de la sesión, con el paso desde la postura anterior. */
export function figuraEn(s: Sesion, t: number): Figura {
  const i = indiceEn(s, t);
  const actual = s.tramos[i];
  const aire = aireEn(t).nivel;
  const figuraDe = (x: Tramo) => (x.tipo === "postura" ? figuraViva(x.id, x.reflejada, aire) : SENTADA);
  const destino = figuraDe(actual);
  const avance = (t - actual.desde) / PASO;
  if (avance >= 1) return destino;
  const anterior = i > 0 ? s.tramos[i - 1] : undefined;
  const origen = anterior ? figuraDe(anterior) : SENTADA;
  // Al cambiar de lado se pasa por el centro.
  if (actual.tipo === "postura" && actual.reflejada) {
    const centro = postura("montana").figura;
    return avance < 0.5 ? mezclar(origen, centro, suave(avance * 2)) : mezclar(centro, destino, suave(avance * 2 - 1));
  }
  return mezclar(origen, destino, suave(avance));
}

/** 1 en penumbra, 0 en blanco. Pasa rápido por los grises para que el texto siempre se lea. */
export function penumbraEn(s: Sesion, t: number): number {
  const x = Math.min(1, t / s.duracion);
  const ALBA = 0.24;
  const CRUCE = 0.02;
  if (x < ALBA) return 1 - 0.16 * (x / ALBA);
  if (x < ALBA + CRUCE) return 0.84 - 0.7 * suave((x - ALBA) / CRUCE);
  return 0.14 * (1 - suave((x - ALBA - CRUCE) / 0.4));
}
