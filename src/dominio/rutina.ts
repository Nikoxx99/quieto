import { azar } from "./azar";
import { type Momento, POSTURAS, type Postura, postura, type Zona } from "./posturas";

/** Posturas con las que se empieza. Las demás entran de a una. */
export const BASE = [
  "gato",
  "nino",
  "mediaPinza",
  "perro",
  "montana",
  "saludo",
  "diosa",
  "guerrero",
  "arbol",
  "estocada",
  "pinza",
  "esfinge",
  "puente",
  "mariposa",
  "rodillas",
  "savasana",
];
const VECES_PARA_CONOCER = 3;
/** Con lo que siempre se empieza: el cuerpo acaba de levantarse. */
export const SUAVES = ["gato", "mediaPinza"];
/** Una rutina más corta que esto no alcanza para aprender algo nuevo. */
const MINIMO_PARA_ENSENAR = 5 * 60;
const EXTENSIONES = ["esfinge", "cobra", "langosta", "puente"];

const ORDEN: Record<Momento, string[]> = {
  calentar: ["gato", "mediaPinza", "perro", "plancha", "delfin"],
  pie: [
    "montana",
    "saludo",
    "mediaLuna",
    "silla",
    "diosa",
    "guerrero",
    "angulo",
    "triangulo",
    "arbol",
    "estocada",
    "guerreroUno",
    "guerreroTres",
    "pinza",
  ],
  suelo: ["esfinge", "cobra", "langosta", "barco", "mariposa", "puente"],
  contra: ["nino", "pinzaSentada", "rodillas"],
  descanso: ["savasana"],
};

export type Paso = { postura: string; reflejada: boolean; segundos: number; nueva: boolean };

export type ContextoRutina = {
  fecha: string;
  segundos: number;
  /** Cuántas veces se ha practicado cada postura. */
  veces: Record<string, number>;
  /** Posturas de las sesiones anteriores, la más reciente primero. */
  recientes: string[][];
  excluidas: string[];
  /** Baja la intensidad: solo posturas fáciles y ninguna nueva. */
  suave: boolean;
};

const duracion = (p: Postura) => (p.lados ? 90 : 70);

function disponibles(ctx: ContextoRutina): { conocidas: Postura[]; siguiente: Postura | undefined } {
  const veces = (id: string) => ctx.veces[id] ?? 0;
  const permitida = (p: Postura) => !ctx.excluidas.includes(p.id) && (!ctx.suave || p.dificultad === 1);
  const conocidas = POSTURAS.filter((p) => permitida(p) && (BASE.includes(p.id) || veces(p.id) > 0));
  const aprendiendo = conocidas.filter((p) => !BASE.includes(p.id) && veces(p.id) < VECES_PARA_CONOCER).length;
  const hayPractica = ctx.recientes.length > 0;
  const siguiente =
    ctx.suave || !hayPractica || ctx.segundos < MINIMO_PARA_ENSENAR || aprendiendo >= 2
      ? undefined
      : POSTURAS.filter((p) => permitida(p) && !conocidas.includes(p) && p.previas.every((q) => veces(q) >= 2)).sort(
          (a, b) => a.dificultad - b.dificultad,
        )[0];
  return { conocidas, siguiente };
}

function intentar(ctx: ContextoRutina, semilla: string): Postura[] {
  const rnd = azar(semilla);
  const { conocidas, siguiente } = disponibles(ctx);
  const elegidas: Postura[] = siguiente ? [siguiente] : [];
  const zonas = new Set<Zona>(siguiente?.zonas);

  const puntaje = (p: Postura) => {
    const hace = ctx.recientes.findIndex((r) => r.includes(p.id));
    const repetida = hace === 0 ? 0.8 : hace === 1 ? 0.4 : hace === 2 ? 0.2 : 0;
    const v = ctx.veces[p.id] ?? 0;
    const aprendiendo = v > 0 && v < VECES_PARA_CONOCER && !BASE.includes(p.id) ? 0.9 : 0;
    const aporta = p.zonas.filter((z) => !zonas.has(z)).length / p.zonas.length;
    return rnd() + aprendiendo + aporta * 0.5 - repetida;
  };
  const tomar = (momento: Momento, filtro: (p: Postura) => boolean = () => true): boolean => {
    const opciones = conocidas.filter((p) => p.momento === momento && !elegidas.includes(p) && filtro(p));
    if (!opciones.length) return false;
    const mejor = opciones.map((p) => ({ p, s: puntaje(p) })).sort((a, b) => b.s - a.s)[0].p;
    elegidas.push(mejor);
    for (const z of mejor.zonas) zonas.add(z);
    return true;
  };
  const total = () => elegidas.reduce((s, p) => s + duracion(p), 0);

  tomar("descanso");
  if (!tomar("calentar", (p) => SUAVES.includes(p.id)) && !elegidas.some((p) => p.momento === "calentar"))
    tomar("calentar");
  const reserva = duracion(postura("nino"));
  const turnos: Momento[] = ["pie", "suelo", "pie", "calentar", "pie", "suelo", "pie"];
  let sinOpciones = 0;
  for (let i = 0; total() + reserva < ctx.segundos - 25 && sinOpciones < turnos.length; i++)
    sinOpciones = tomar(turnos[i % turnos.length]) ? 0 : sinOpciones + 1;

  // Después de arquear la espalda se compensa: boca abajo con el niño, boca arriba con las rodillas al pecho.
  const suelo = ORDEN.suelo.filter((id) => elegidas.some((p) => p.id === id));
  const ultima = suelo.at(-1);
  const compensa = ultima === "puente" ? "rodillas" : ultima && EXTENSIONES.includes(ultima) ? "nino" : undefined;
  if (!tomar("contra", (p) => p.id === compensa)) tomar("contra");

  const momentos: Momento[] = ["calentar", "pie", "suelo", "contra", "descanso"];
  return elegidas.sort(
    (a, b) =>
      momentos.indexOf(a.momento) - momentos.indexOf(b.momento) ||
      ORDEN[a.momento].indexOf(a.id) - ORDEN[b.momento].indexOf(b.id),
  );
}

export function componerRutina(ctx: ContextoRutina): Paso[] {
  const recientes = new Set(ctx.recientes.slice(0, 7).map((r) => r.join()));
  let elegidas = intentar(ctx, ctx.fecha);
  for (let i = 1; i < 24 && recientes.has(elegidas.map((p) => p.id).join()); i++)
    elegidas = intentar(ctx, `${ctx.fecha}/${i}`);

  const escala = ctx.segundos / elegidas.reduce((s, p) => s + duracion(p), 0);
  const pasos = elegidas.flatMap((p): Paso[] => {
    const nueva = !ctx.veces[p.id];
    const segundos = Math.round((duracion(p) * escala) / (p.lados ? 2 : 1));
    const uno = { postura: p.id, reflejada: false, segundos, nueva };
    return p.lados ? [uno, { ...uno, reflejada: true, nueva: false }] : [uno];
  });
  pasos[pasos.length - 1].segundos += Math.round(ctx.segundos) - pasos.reduce((s, p) => s + p.segundos, 0);
  return pasos;
}
