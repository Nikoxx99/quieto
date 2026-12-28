import { useEffect, useRef, useState } from "react";
import { abrirAjustes, pedirPermiso, probarAlarma, programarAlarma, SEGUNDOS_PRUEBA } from "../alarma/reloj";
import { cambiarDiario, useDiario } from "../diario";
import type { Alarma as TAlarma } from "../dominio/alarma";
import { horaCorta } from "../dominio/fechas";
import { Luna } from "../ui/Luna";
import { Cerrar, Linea, useLuna } from "../ui/lienzo";
import { paso, toque } from "../ui/tacto";

const DIAS = ["L", "M", "X", "J", "V", "S", "D"];
const NOMBRES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
/** El arco va de 3:30 a 9:30, de cinco en cinco minutos. */
const DESDE = 3 * 60 + 30;
const LARGO = 6 * 60;
const PASO = 5;

export function Alarma({ noche, alSalir }: { noche: boolean; alSalir: () => void }) {
  const { alarma } = useDiario();
  const [mueve, setMueve] = useState<number | null>(null);
  const [estado, setEstado] = useState<"" | "negado" | "error" | "prueba">("");
  const minutos = mueve ?? alarma.hora * 60 + alarma.minuto;
  const parte = Math.max(0, Math.min(1, (minutos - DESDE) / LARGO));
  const angulo = Math.PI * (1 - parte);
  const x = 150 + Math.cos(angulo) * 112;
  const y = 430 - Math.sin(angulo) * 112;
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);

  useLuna(() => ({
    escena: {
      x,
      y,
      radio: 27,
      fase: 1,
      arco: 1,
      brillo: 0.8,
      alcance: 14,
      brilloLejos: 0.3,
      alcanceLejos: 40,
      penumbra: noche ? 1 : 0,
    },
    agil: mueve !== null,
  }));

  const guardar = async (a: TAlarma) => {
    cambiarDiario({ alarma: a });
    try {
      await programarAlarma(a);
      setEstado("");
    } catch (e) {
      console.error("No se pudo programar la alarma", e);
      setEstado("error");
    }
  };
  const alternar = async (dia: number) => {
    const dias = alarma.dias.includes(dia) ? alarma.dias.filter((d) => d !== dia) : [...alarma.dias, dia].sort();
    paso();
    if (dias.length && !(await pedirPermiso())) return setEstado("negado");
    await guardar({ ...alarma, dias });
  };
  const enMinutos = (m: number): TAlarma => ({ ...alarma, hora: Math.floor(m / 60), minuto: m % 60 });
  const mover = (m: number) => {
    const redondo = DESDE + Math.round(Math.max(0, Math.min(LARGO, m - DESDE)) / PASO) * PASO;
    if (redondo !== minutos) paso();
    setMueve(redondo);
    return redondo;
  };
  const probar = async () => {
    toque();
    if (!(await pedirPermiso())) return setEstado("negado");
    try {
      await probarAlarma();
      setEstado("prueba");
      reloj.current = setTimeout(() => setEstado(""), (SEGUNDOS_PRUEBA + 5) * 1000);
    } catch (e) {
      console.error("No se pudo probar la alarma", e);
      setEstado("error");
    }
  };

  return (
    <>
      <Cerrar alTocar={alSalir} />
      <Linea y={166} t={88}>
        {horaCorta(Math.floor(minutos / 60), minutos % 60)}
      </Linea>
      <Luna
        x={x}
        y={y}
        radio={44}
        etiqueta="Hora de la alarma"
        valor={horaCorta(Math.floor(minutos / 60), minutos % 60)}
        alArrastrar={([px, py]) => {
          const a = Math.atan2(430 - py, px - 150);
          const limpio = a < -Math.PI / 2 ? Math.PI : Math.max(0, a);
          mover(DESDE + (1 - limpio / Math.PI) * LARGO);
        }}
        alSoltar={() => {
          setMueve(null);
          guardar(enMinutos(minutos));
        }}
        alSumar={(s) => guardar(enMinutos(Math.max(DESDE, Math.min(DESDE + LARGO, minutos + s * PASO))))}
      />
      {DIAS.map((d, i) => {
        const activo = alarma.dias.includes(i + 1);
        return (
          <Linea
            key={NOMBRES[i]}
            x={24 + i * 36}
            ancho={36}
            y={506}
            t={26}
            opacidad={activo ? 1 : 0.5}
            alTocar={() => alternar(i + 1)}
            etiqueta={`${NOMBRES[i]}, ${activo ? "suena" : "no suena"}`}
          >
            {d}
          </Linea>
        );
      })}
      {estado === "negado" ? (
        <Linea y={574} t={22} alTocar={abrirAjustes}>
          Permite las alarmas en Ajustes
        </Linea>
      ) : (
        <Linea y={574} t={22} suave alTocar={estado === "prueba" ? undefined : probar}>
          {estado === "prueba"
            ? `Bloquea el iPhone, suena en ${SEGUNDOS_PRUEBA} segundos`
            : estado === "error"
              ? "No quedó programada, intenta de nuevo"
              : "Probar alarma"}
        </Linea>
      )}
    </>
  );
}
