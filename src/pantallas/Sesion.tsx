import { useKeepAwake } from "expo-keep-awake";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { postura } from "../dominio/posturas";
import { ASIENTO, aireEn, figuraEn, indiceEn, penumbraEn, type Tramo, type Sesion as TSesion } from "../dominio/sesion";
import { CRECIENTE, type Escena } from "../luna/escena";
import { Motor } from "../sonido/motor";
import { Luna } from "../ui/Luna";
import { Aparece, Linea, Pausa, useLuna } from "../ui/lienzo";
import { toque } from "../ui/tacto";

export type Resultado = { segundos: number; posturas: string[]; distracciones: number; segundosMente: number };

type Vista = { indice: number; parte: string; pausa: boolean };
const RESPIRAR: Partial<Escena> = { x: 150, y: 325, radio: 108 };

/** Texto que cambia dentro de un mismo tramo. */
function parteDe(x: Tramo, t: number): string {
  const local = t - x.desde;
  if (x.tipo === "postura") {
    if (x.reflejada && local < 7) return "lado";
    if (!x.nueva) return "clave";
    const n = Math.floor(local / Math.min(11, (x.hasta - x.desde) / 4));
    return n < 3 ? `paso${n}` : "clave";
  }
  if (x.tipo === "aire") {
    if (local < ASIENTO) return "sentar";
    const a = aireEn(local - ASIENTO, x.patron);
    return a.ciclo < 3 ? a.momento : "";
  }
  return local < 16 ? "guia" : "";
}
const AIRE: Record<string, string> = { inhala: "Inhala", llena: "Sostén", exhala: "Exhala", vacia: "Espera" };

export function Sesion({
  sesion,
  penumbraFija,
  alOscurecer,
  alTerminar,
}: {
  sesion: TSesion;
  /** De noche la luna no amanece. */
  penumbraFija: boolean;
  alOscurecer: (oscuro: boolean) => void;
  alTerminar: (r: Resultado) => void;
}) {
  useKeepAwake();
  const [vista, setVista] = useState<Vista>({ indice: 0, parte: "", pausa: false });
  const [falla, setFalla] = useState(false);
  const distracciones = useRef(0);
  const saltados = useRef(new Set<number>());
  const pulso = useRef(0);
  const motor = useRef<Motor>(undefined);
  const terminado = useRef(false);
  const fin = useRef(alTerminar);
  fin.current = alTerminar;

  const terminar = useCallback(() => {
    if (terminado.current) return;
    terminado.current = true;
    const t = Math.min(motor.current?.ahora() ?? 0, sesion.duracion);
    const hechos = sesion.tramos.filter((x, i) => !saltados.current.has(i) && t >= x.desde + (x.hasta - x.desde) * 0.6);
    const mente = sesion.tramos[sesion.tramos.length - 1];
    const segundos = sesion.tramos.reduce(
      (s, x, i) => s + (saltados.current.has(i) ? 0 : Math.max(0, Math.min(t, x.hasta) - x.desde)),
      0,
    );
    fin.current({
      segundos,
      posturas: [...new Set(hechos.flatMap((x) => (x.tipo === "postura" ? [x.id] : [])))],
      distracciones: distracciones.current,
      segundosMente: Math.max(0, Math.round(t - mente.desde)),
    });
  }, [sesion]);

  useEffect(() => {
    const m = new Motor(sesion, () => {
      m.pausar();
      setVista((v) => ({ ...v, pausa: true }));
    });
    motor.current = m;
    let vivo = true;
    m.preparar()
      .then(() => (vivo ? m.seguir(0) : undefined))
      .catch((e) => {
        console.error("No se pudo preparar el sonido", e);
        if (vivo) setFalla(true);
      });
    const mirar = () => {
      const t = m.ahora();
      if (t >= sesion.duracion) return terminar();
      const indice = indiceEn(sesion, t);
      const parte = parteDe(sesion.tramos[indice], t);
      setVista((v) => (v.indice === indice && v.parte === parte ? v : { ...v, indice, parte }));
      if (!penumbraFija) alOscurecer(penumbraEn(sesion, t) > 0.5);
    };
    const reloj = setInterval(mirar, 200);
    const oyente = AppState.addEventListener("change", (s) => s === "active" && mirar());
    return () => {
      vivo = false;
      clearInterval(reloj);
      oyente.remove();
      // El tono de cierre alcanza a sonar completo.
      setTimeout(() => m.cerrar(), terminado.current && m.ahora() >= sesion.duracion ? 12_000 : 0);
    };
  }, [sesion, penumbraFija, alOscurecer, terminar]);

  const tramo = sesion.tramos[vista.indice];

  useLuna(() => {
    const t = motor.current?.ahora() ?? 0;
    const x = sesion.tramos[indiceEn(sesion, t)];
    const penumbra = penumbraFija ? 1 : penumbraEn(sesion, t);
    pulso.current *= 0.94;
    if (x.tipo === "postura") {
      const movimiento = t - x.desde < 4.2 || postura(x.id).alInhalar !== undefined;
      return {
        escena: { ...CRECIENTE, penumbra },
        figura: figuraEn(sesion, t),
        suelo: [158, 440, 1.36],
        aire: aireEn(t).nivel,
        agil: movimiento,
      };
    }
    if (x.tipo === "aire" && t - x.desde < ASIENTO)
      return {
        escena: { ...CRECIENTE, penumbra },
        figura: figuraEn(sesion, t),
        suelo: [158, 440, 1.36],
        aire: aireEn(t).nivel,
        agil: t - x.desde < 4.2,
      };
    if (x.tipo === "aire") {
      const { nivel } = aireEn(t - x.desde - ASIENTO, x.patron);
      return {
        escena: {
          ...RESPIRAR,
          fase: 0.05 + 0.97 * nivel,
          borde: 3 + 6 * Math.sin(nivel * Math.PI),
          brillo: 0.5 + 0.4 * nivel,
          alcance: 12 + 22 * nivel,
          brilloLejos: 0.4 * nivel,
          alcanceLejos: 100,
          penumbra,
        },
        agil: true,
      };
    }
    // En la meditación la luna se llena con el tiempo que pasa.
    const avance = (t - x.desde) / (x.hasta - x.desde);
    return {
      escena: {
        ...RESPIRAR,
        fase: 0.04 + 0.96 * avance,
        borde: 5,
        brillo: 0.6 + 0.08 * Math.sin(t / 2.4),
        alcance: 20,
        brilloLejos: 0.3,
        alcanceLejos: 90,
        pulso: pulso.current,
        penumbra,
      },
      agil: pulso.current > 0.02,
    };
  });

  const pausar = () => {
    motor.current?.pausar();
    setVista((v) => ({ ...v, pausa: true }));
  };
  const seguir = (desde?: number) => {
    motor.current?.seguir(desde).catch(() => setFalla(true));
    setVista((v) => ({ ...v, pausa: false }));
  };
  const saltar = () => {
    saltados.current.add(vista.indice);
    seguir(tramo.hasta);
  };
  const distraccion = () => {
    distracciones.current++;
    pulso.current = 1;
    toque();
  };

  if (falla)
    return (
      <>
        <Linea y={96} t={30}>
          No hay sonido
        </Linea>
        <Linea y={130} t={21} suave>
          Cierra otras apps que usen audio
        </Linea>
        <Linea y={596} t={28} alTocar={terminar}>
          Regresar
        </Linea>
      </>
    );

  if (vista.pausa) {
    const quedan = Math.max(1, Math.round((sesion.duracion - (motor.current?.ahora() ?? 0)) / 60));
    return (
      <Aparece clave="pausa">
        <Linea y={96} t={33}>
          En pausa
        </Linea>
        <Linea y={128} t={22} suave>
          {quedan === 1 ? "Queda 1 minuto" : `Quedan ${quedan} minutos`}
        </Linea>
        <Linea y={536} t={30} alTocar={() => seguir()}>
          Seguir
        </Linea>
        {vista.indice < sesion.tramos.length - 1 && (
          <Linea y={600} t={22} x={20} ancho={120} suave alTocar={saltar}>
            Saltar
          </Linea>
        )}
        <Linea
          y={600}
          t={22}
          x={vista.indice < sesion.tramos.length - 1 ? 160 : 0}
          ancho={vista.indice < sesion.tramos.length - 1 ? 120 : 300}
          suave
          alTocar={terminar}
        >
          Terminar
        </Linea>
      </Aparece>
    );
  }

  const { parte } = vista;
  let titulo = "";
  let guia = "";
  if (tramo.tipo === "postura") {
    const p = postura(tramo.id);
    titulo = p.nombre;
    guia = parte === "lado" ? "Ahora el otro lado" : parte.startsWith("paso") ? p.pasos[Number(parte[4])] : p.clave;
  } else if (tramo.tipo === "aire") {
    titulo = parte === "sentar" ? "Siéntate" : parte ? tramo.patron.nombre : "";
    guia = parte === "sentar" ? "Espalda larga, hombros sueltos" : (AIRE[parte] ?? "");
  } else if (parte) {
    titulo = tramo.titulo;
    guia = tramo.guia;
  }

  return (
    <>
      <Aparece clave={`${vista.indice}-${titulo}`}>
        <Linea y={96} t={33}>
          {titulo}
        </Linea>
      </Aparece>
      <Aparece clave={`${vista.indice}-${parte}`}>
        <Linea y={556} t={23} x={14} ancho={272} suave>
          {guia}
        </Linea>
      </Aparece>
      {tramo.tipo === "mente" && <Luna x={150} y={325} radio={230} etiqueta="Me distraje" alTocar={distraccion} />}
      <Pausa alTocar={pausar} />
    </>
  );
}
