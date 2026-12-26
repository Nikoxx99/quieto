import { describe, expect, it } from "vitest";
import { avisosPendientes, esDespertar, proximas } from "../src/dominio/alarma";
import { armarCuerpo, mezclar, reflejar } from "../src/dominio/cuerpo";
import {
  convieneParar,
  convieneSuave,
  DIARIO_INICIAL,
  type Diario,
  leerDiario,
  proponeSubir,
  type Registro,
  rutinasRecientes,
  vecesPorPostura,
} from "../src/dominio/diario";
import { claveDia } from "../src/dominio/fechas";
import { NIVELES } from "../src/dominio/niveles";
import { POSTURAS, postura } from "../src/dominio/posturas";
import { BASE, componerRutina, SUAVES } from "../src/dominio/rutina";
import { aireEn, crearSesion, figuraEn, MAX_MINUTOS, MIN_MINUTOS, PATRONES, penumbraEn } from "../src/dominio/sesion";

const dia = (n: number) => claveDia(new Date(2027, 0, 1 + n));
const registro = (o: Partial<Registro> = {}): Registro => ({
  fecha: dia(0),
  minutos: 28,
  nivel: 0,
  posturas: [],
  distracciones: 0,
  segundosMente: 720,
  animo: "calma",
  ...o,
});

/** Practica todos los días y devuelve lo que propuso la app. */
function practicar(dias: number, o: Partial<{ minutos: number; excluidas: string[] }> = {}) {
  const registros: Registro[] = [];
  const rutinas = [];
  for (let i = 0; i < dias; i++) {
    const veces = vecesPorPostura(registros);
    const pasos = componerRutina({
      fecha: dia(i),
      segundos: (o.minutos ?? 12) * 60,
      veces,
      recientes: rutinasRecientes(registros),
      excluidas: o.excluidas ?? [],
      suave: false,
    });
    rutinas.push({ pasos, veces });
    registros.push(registro({ fecha: dia(i), posturas: [...new Set(pasos.map((p) => p.postura))] }));
  }
  return rutinas;
}

describe("posturas", () => {
  it("solo se apoyan en posturas que existen", () => {
    for (const p of POSTURAS) for (const q of p.previas) expect(postura(q).id).toBe(q);
  });
  it("caben en la luna y tocan el suelo, de los dos lados", () => {
    for (const p of POSTURAS)
      for (const f of [p.figura, reflejar(p.figura), ...(p.alInhalar ? [p.alInhalar] : [])]) {
        const c = armarCuerpo(f, 1);
        expect(c.capsulas.length, p.id).toBeLessThanOrEqual(24);
        expect(c.ancho, p.id).toBeLessThan(210);
        expect(c.alto, p.id).toBeLessThan(200);
        expect(Math.max(...c.capsulas.map((k) => Math.max(k[1] + k[2], k[4] + k[5])))).toBeCloseTo(0, 5);
      }
  });
  it("reflejar dos veces devuelve la misma figura", () => {
    const f = postura("triangulo").figura;
    expect(reflejar(reflejar(f))).toEqual({ ...f, sentada: undefined });
  });
  it("mezclar va de una figura a la otra", () => {
    const a = postura("montana").figura;
    const b = postura("arbol").figura;
    expect(mezclar(a, b, 0)).toBe(a);
    expect(mezclar(a, b, 1)).toBe(b);
  });
});

describe("rutina", () => {
  const rutinas = practicar(120);
  it("es distinta cada día durante una semana", () => {
    for (let i = 1; i < rutinas.length; i++) {
      const hoy = rutinas[i].pasos.map((p) => p.postura).join();
      for (let j = Math.max(0, i - 7); j < i; j++) expect(rutinas[j].pasos.map((p) => p.postura).join()).not.toBe(hoy);
    }
  });
  it("va de calentar a descansar", () => {
    const orden = ["calentar", "pie", "suelo", "contra", "descanso"];
    for (const { pasos } of rutinas) {
      const m = pasos.map((p) => orden.indexOf(postura(p.postura).momento));
      expect(m).toEqual([...m].sort((a, b) => a - b));
      expect(m[0]).toBe(0);
      expect(SUAVES).toContain(pasos[0].postura);
      expect(pasos.at(-1)?.postura).toBe("savasana");
    }
  });
  it("enseña una postura nueva como máximo y solo si ya conoces las previas", () => {
    for (const { pasos, veces } of rutinas) {
      const nuevas = pasos.filter((p) => p.nueva && !BASE.includes(p.postura));
      expect(nuevas.length).toBeLessThanOrEqual(1);
      for (const n of nuevas) for (const q of postura(n.postura).previas) expect(veces[q]).toBeGreaterThanOrEqual(2);
    }
  });
  it("con el tiempo enseña toda la biblioteca", () => {
    expect(new Set(rutinas.flatMap((r) => r.pasos.map((p) => p.postura))).size).toBe(POSTURAS.length);
  });
  it("compensa después de arquear la espalda", () => {
    for (const { pasos } of rutinas) {
      const ids = pasos.map((p) => p.postura);
      if (ids.some((id) => ["esfinge", "cobra", "langosta", "puente"].includes(id)))
        expect(ids.some((id) => postura(id).momento === "contra")).toBe(true);
    }
  });
  it("dura exactamente lo pedido y ninguna postura queda muy corta o eterna", () => {
    for (const minutos of [3, 4, 6, 12, 20, 26])
      for (const { pasos } of practicar(30, { minutos })) {
        expect(pasos.reduce((s, p) => s + p.segundos, 0)).toBe(minutos * 60);
        for (const p of pasos) {
          expect(p.segundos).toBeGreaterThanOrEqual(25);
          expect(p.segundos).toBeLessThanOrEqual(150);
        }
      }
  });
  it("respeta las posturas excluidas", () => {
    for (const { pasos } of practicar(60, { excluidas: ["perro", "nino", "gato"] }))
      for (const p of pasos) expect(["perro", "nino", "gato"]).not.toContain(p.postura);
  });
  it("en suave no enseña nada nuevo ni difícil", () => {
    const veces = Object.fromEntries(POSTURAS.map((p) => [p.id, 5]));
    const pasos = componerRutina({
      fecha: dia(3),
      segundos: 720,
      veces,
      recientes: [["gato"]],
      excluidas: [],
      suave: true,
    });
    for (const p of pasos) expect(postura(p.postura).dificultad).toBe(1);
  });
});

describe("sesión", () => {
  const base = { fecha: dia(4), veces: {}, recientes: [], excluidas: [], suave: false };
  it("cubre todo el tiempo sin huecos, en cualquier nivel y duración", () => {
    for (let nivel = 0; nivel < NIVELES.length; nivel++)
      for (const minutos of [MIN_MINUTOS, 28, MAX_MINUTOS])
        for (const suave of [false, true]) {
          const s = crearSesion({ ...base, minutos, nivel, suave });
          expect(s.duracion).toBe(minutos * 60);
          let t = 0;
          for (const x of s.tramos) {
            expect(x.desde).toBe(t);
            expect(x.hasta).toBeGreaterThan(x.desde);
            t = x.hasta;
          }
          expect(t).toBe(s.duracion);
          expect(s.tonos.at(-1)).toMatchObject({ tono: "cierre", t: s.duracion });
          for (const x of s.tramos) expect(s.tonos.some((k) => k.t >= x.desde && k.t < x.desde + 1)).toBe(true);
        }
  });
  it("la figura no salta entre instantes seguidos", () => {
    const s = crearSesion({ ...base, minutos: 28, nivel: 2 });
    let antes = armarCuerpo(figuraEn(s, 0));
    for (let t = 1 / 30; t < s.tramos[s.tramos.length - 2].desde; t += 1 / 30) {
      const c = armarCuerpo(figuraEn(s, t));
      expect(Math.abs(c.alto - antes.alto), `t=${t}`).toBeLessThan(12);
      antes = c;
    }
  });
  it("la respiración va de vacío a lleno sin saltos", () => {
    for (const p of PATRONES) {
      let antes = aireEn(0, p).nivel;
      for (let t = 0; t < 60; t += 0.05) {
        const { nivel } = aireEn(t, p);
        expect(nivel).toBeGreaterThanOrEqual(0);
        expect(nivel).toBeLessThanOrEqual(1);
        expect(Math.abs(nivel - antes)).toBeLessThan(0.06);
        antes = nivel;
      }
    }
  });
  it("amanece durante la sesión y no vuelve a oscurecer", () => {
    const s = crearSesion({ ...base, minutos: 28, nivel: 0 });
    let antes = 1;
    for (let t = 0; t <= s.duracion; t += 5) {
      const p = penumbraEn(s, t);
      expect(p).toBeLessThanOrEqual(antes + 1e-9);
      antes = p;
    }
    expect(penumbraEn(s, 0)).toBe(1);
    expect(penumbraEn(s, s.duracion)).toBe(0);
  });
});

describe("alarma", () => {
  const a = { hora: 5, minuto: 40, dias: [1, 2, 3, 4, 5] };
  const viernes = new Date(2027, 0, 1, 6, 0);
  it("salta los días sin alarma", () => {
    expect(proximas(a, viernes, 2).map((d) => d.toString())).toEqual([
      new Date(2027, 0, 4, 5, 40).toString(),
      new Date(2027, 0, 5, 5, 40).toString(),
    ]);
    expect(proximas({ ...a, dias: [] }, viernes, 3)).toEqual([]);
  });
  it("abre en despertar solo cerca de la hora y si falta practicar", () => {
    expect(esDespertar(a, viernes, [])).toBe(true);
    expect(esDespertar(a, viernes, ["2027-01-01"])).toBe(false);
    expect(esDespertar(a, new Date(2027, 0, 1, 12, 0), [])).toBe(false);
    expect(esDespertar(a, new Date(2027, 0, 2, 5, 45), [])).toBe(false);
  });
  it("avisa hoy si aún falta practicar y calla si ya practicaste", () => {
    expect(avisosPendientes(a, viernes, [])[0].toString()).toBe(new Date(2027, 0, 1, 7, 10).toString());
    expect(avisosPendientes(a, viernes, ["2027-01-01"])[0].toString()).toBe(new Date(2027, 0, 4, 7, 10).toString());
    for (const d of avisosPendientes(a, viernes, [])) expect(d > viernes).toBe(true);
  });
});

describe("diario", () => {
  const con = (registros: Registro[], o: Partial<Diario> = {}): Diario => ({ ...DIARIO_INICIAL, registros, ...o });
  const seguidos = (n: number, o: Partial<Registro> = {}) =>
    Array.from({ length: n }, (_, i) => registro({ fecha: dia(i), ...o }));
  it("propone subir con constancia y pocas distracciones", () => {
    expect(proponeSubir(con(seguidos(13)), dia(13))).toBe(false);
    expect(proponeSubir(con(seguidos(14)), dia(14))).toBe(true);
    expect(proponeSubir(con(seguidos(14), { aplazado: dia(12) }), dia(14))).toBe(false);
    expect(proponeSubir(con(seguidos(14)), dia(40))).toBe(false);
    const nivel1 = seguidos(21, { nivel: 1, distracciones: 30 });
    expect(proponeSubir(con(nivel1, { nivel: 1 }), dia(21))).toBe(false);
  });
  it("no propone subir después del último nivel", () => {
    expect(proponeSubir(con(seguidos(200, { nivel: 8 }), { nivel: 8 }), dia(200))).toBe(false);
  });
  it("cuida el malestar", () => {
    const mal = registro({ animo: "malestar" });
    expect(convieneSuave([registro(), mal])).toBe(true);
    expect(convieneParar([registro(), mal])).toBe(false);
    expect(convieneParar([mal, registro(), mal])).toBe(true);
    expect(convieneSuave([mal, registro()])).toBe(false);
  });
  it("empieza limpio si lo guardado no se puede leer", () => {
    expect(leerDiario("{roto")).toEqual(DIARIO_INICIAL);
    expect(leerDiario(null)).toEqual(DIARIO_INICIAL);
    expect(leerDiario(JSON.stringify({ ...DIARIO_INICIAL, nivel: 3 })).nivel).toBe(3);
  });
});
