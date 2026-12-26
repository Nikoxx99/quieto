import { useRef, useState } from "react";
import { cambiarDiario, useDiario } from "../diario";
import { horaCorta } from "../dominio/fechas";
import { MAX_MINUTOS, MIN_MINUTOS } from "../dominio/sesion";
import { Luna } from "../ui/Luna";
import { Linea, useLuna } from "../ui/lienzo";
import { paso } from "../ui/tacto";

type Props = {
  despertar: boolean;
  noche: boolean;
  alEmpezar: () => void;
  alAbrir: (p: "alarma" | "posturas" | "niveles") => void;
};

const R = 98;

export function Inicio({ despertar, noche, alEmpezar, alAbrir }: Props) {
  const { alarma, minutos, nivel } = useDiario();
  const [ajuste, setAjuste] = useState<number | null>(null);
  const desde = useRef(minutos);
  const valor = ajuste ?? minutos;
  const limitar = (m: number) => Math.round(Math.max(MIN_MINUTOS, Math.min(MAX_MINUTOS, m)));

  useLuna(() => ({
    escena: despertar
      ? {
          x: 150,
          y: 404,
          radio: 60,
          fase: 1,
          halo: 1,
          brillo: 0.69 + 0.07 * Math.sin(Date.now() / 1900),
          alcance: 22,
          alcanceLejos: 85,
          penumbra: 1,
        }
      : { x: 150, y: 410, radio: R, fase: valor / MAX_MINUTOS, penumbra: noche ? 1 : 0 },
    agil: ajuste !== null,
  }));

  const arrastrar = (_: [number, number], [x, y]: [number, number]) => {
    const m = limitar(desde.current - ((x + y) / (2 * R)) * MAX_MINUTOS);
    if (m !== valor) paso();
    setAjuste(m);
  };
  const guardar = (m: number) => {
    cambiarDiario({ minutos: m });
    setAjuste(null);
  };

  if (despertar) {
    const ahora = new Date();
    return (
      <>
        <Linea y={166} t={88}>
          {horaCorta(ahora.getHours(), ahora.getMinutes())}
        </Linea>
        <Linea y={205} t={24} suave>
          {minutos} minutos
        </Linea>
        <Luna x={150} y={404} radio={120} etiqueta="Empezar la práctica" alTocar={alEmpezar} />
        <Linea y={604} t={30} alTocar={alEmpezar}>
          Empezar
        </Linea>
      </>
    );
  }

  return (
    <>
      <Linea
        y={166}
        t={alarma.dias.length ? 88 : 44}
        alTocar={() => alAbrir("alarma")}
        etiqueta={alarma.dias.length ? "Cambiar la alarma" : "Poner la alarma"}
      >
        {alarma.dias.length ? horaCorta(alarma.hora, alarma.minuto) : "Pon tu alarma"}
      </Linea>
      <Linea y={205} t={24} suave>
        {valor} minutos
      </Linea>
      <Luna
        x={150}
        y={410}
        radio={R + 10}
        etiqueta="Empezar la práctica"
        valor={`${valor} minutos`}
        alTocar={alEmpezar}
        alEmpezar={() => {
          desde.current = minutos;
        }}
        alArrastrar={arrastrar}
        alSoltar={() => guardar(valor)}
        alSumar={(s) => guardar(limitar(minutos + s))}
      />
      <Linea y={558} t={30} alTocar={alEmpezar}>
        Empezar
      </Linea>
      <Linea y={614} t={20} x={26} ancho={110} alinear="left" suave alTocar={() => alAbrir("posturas")}>
        Posturas
      </Linea>
      <Linea y={614} t={20} x={164} ancho={110} alinear="right" suave alTocar={() => alAbrir("niveles")}>
        Nivel {nivel + 1}
      </Linea>
    </>
  );
}
