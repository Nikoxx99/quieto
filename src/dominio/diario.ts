import type { Alarma } from "./alarma";
import { diasEntre } from "./fechas";
import { NIVELES } from "./niveles";

export type Animo = "calma" | "dispersa" | "sueno" | "malestar";
export type Registro = {
  fecha: string;
  minutos: number;
  nivel: number;
  posturas: string[];
  distracciones: number;
  segundosMente: number;
  animo: Animo | null;
};
export type Diario = {
  version: 1;
  nivel: number;
  minutos: number;
  alarma: Alarma;
  excluidas: string[];
  registros: Registro[];
  /** Fecha en la que se respondió «Aún no» a la última propuesta. */
  aplazado: string | null;
};

export const DIARIO_INICIAL: Diario = {
  version: 1,
  nivel: 0,
  minutos: 28,
  alarma: { hora: 5, minuto: 40, dias: [] },
  excluidas: [],
  registros: [],
  aplazado: null,
};

export function leerDiario(texto: string | null): Diario {
  if (!texto) return DIARIO_INICIAL;
  try {
    const d = JSON.parse(texto) as Partial<Diario>;
    if (d.version !== 1 || !Array.isArray(d.registros)) return DIARIO_INICIAL;
    return { ...DIARIO_INICIAL, ...d } as Diario;
  } catch {
    return DIARIO_INICIAL;
  }
}

export function vecesPorPostura(registros: Registro[]): Record<string, number> {
  const v: Record<string, number> = {};
  for (const r of registros) for (const id of new Set(r.posturas)) v[id] = (v[id] ?? 0) + 1;
  return v;
}

export const rutinasRecientes = (registros: Registro[]) =>
  registros
    .slice(-7)
    .reverse()
    .map((r) => r.posturas);

/** Una sesión con malestar baja la intensidad de la siguiente. */
export const convieneSuave = (registros: Registro[]) => registros.at(-1)?.animo === "malestar";

/** Dos malestares en las últimas tres sesiones: conviene parar y buscar apoyo. */
export const convieneParar = (registros: Registro[]) =>
  registros.at(-1)?.animo === "malestar" && registros.slice(-3).filter((r) => r.animo === "malestar").length >= 2;

export function sesionesEnNivel(d: Diario): number {
  let n = 0;
  for (let i = d.registros.length - 1; i >= 0 && d.registros[i].nivel === d.nivel; i--) n++;
  return n;
}

export const faltanEnNivel = (d: Diario) => Math.max(0, NIVELES[d.nivel].sesiones - sesionesEnNivel(d));

/** Propone subir cuando hay constancia, pocas distracciones y ningún malestar reciente. */
export function proponeSubir(d: Diario, hoy: string): boolean {
  if (d.nivel >= NIVELES.length - 1 || faltanEnNivel(d) > 0) return false;
  if (d.aplazado && diasEntre(d.aplazado, hoy) < 7) return false;
  const ultimas = d.registros.slice(-7);
  const constante = ultimas.length === 7 && diasEntre(ultimas[0].fecha, hoy) <= 10;
  if (!constante || ultimas.some((r) => r.animo === "malestar")) return false;
  const minutos = ultimas.reduce((s, r) => s + r.segundosMente, 0) / 60;
  const porDiez = (ultimas.reduce((s, r) => s + r.distracciones, 0) / Math.max(1, minutos)) * 10;
  return porDiez <= NIVELES[d.nivel].distracciones;
}
