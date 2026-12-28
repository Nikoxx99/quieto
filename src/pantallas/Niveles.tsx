import { useState } from "react";
import { cambiarDiario, useDiario } from "../diario";
import { faltanEnNivel, proponeSubir } from "../dominio/diario";
import { claveDia } from "../dominio/fechas";
import { NIVELES } from "../dominio/niveles";
import { lugarNivel } from "../luna/escena";
import { Luna } from "../ui/Luna";
import { Aparece, Cerrar, Linea, useLuna } from "../ui/lienzo";
import { paso } from "../ui/tacto";

export function Niveles({ noche, alSalir }: { noche: boolean; alSalir: () => void }) {
  const diario = useDiario();
  const hoy = claveDia(new Date());
  const propone = proponeSubir(diario, hoy);
  const [mirado, setMirado] = useState(diario.nivel);
  const actual = diario.nivel;
  const faltan = faltanEnNivel(diario);

  useLuna(() => {
    const [x, y] = lugarNivel(actual);
    return {
      escena: {
        x,
        y,
        radio: 25,
        fase: (actual + 1) / 9,
        borde: 2.2,
        niveles: 1,
        nivel: actual,
        brillo: propone ? 0.9 + 0.3 * Math.sin(Date.now() / 600) : 0.75,
        alcance: 12,
        brilloLejos: 0.2,
        alcanceLejos: 30,
        penumbra: noche ? 1 : 0,
      },
    };
  });

  const elegir = (nivel: number) => {
    paso();
    cambiarDiario({ nivel, aplazado: null });
    setMirado(nivel);
  };

  return (
    <>
      <Cerrar alTocar={alSalir} />
      {NIVELES.map((n, i) => {
        const [x, y] = lugarNivel(i);
        return (
          <Luna
            key={n.nombre}
            x={x}
            y={y}
            radio={24}
            etiqueta={`Nivel ${i + 1}, ${n.nombre}`}
            alTocar={() => {
              paso();
              setMirado(i);
            }}
          />
        );
      })}
      <Aparece clave={`${mirado}`}>
        <Linea y={330} t={38}>
          {NIVELES[mirado].nombre}
        </Linea>
        <Linea y={362} t={22} suave>
          Nivel {mirado + 1} de 9
        </Linea>
        <Linea y={452} t={23} x={48} ancho={204}>
          {NIVELES[mirado].meta}
        </Linea>
      </Aparece>
      {mirado !== actual ? (
        <Linea y={574} t={25} alTocar={() => elegir(mirado)}>
          Practicar este nivel
        </Linea>
      ) : propone ? (
        <>
          <Linea y={562} t={27} alTocar={() => elegir(actual + 1)}>
            Pasar a {NIVELES[actual + 1].nombre}
          </Linea>
          <Linea y={614} t={21} suave alTocar={() => cambiarDiario({ aplazado: hoy })}>
            Aún no
          </Linea>
        </>
      ) : actual < NIVELES.length - 1 ? (
        <>
          <Linea y={556} t={23} suave>
            {faltan > 1 ? `${faltan} sesiones` : faltan === 1 ? "Una sesión" : "Practica unos días seguidos"}
          </Linea>
          <Linea y={586} t={23} suave>
            para la próxima luna
          </Linea>
        </>
      ) : null}
    </>
  );
}
