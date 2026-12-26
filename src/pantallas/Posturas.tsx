import { useRef, useState } from "react";
import { cambiarDiario, useDiario } from "../diario";
import { mezclar, suave } from "../dominio/cuerpo";
import { type Momento, POSTURAS } from "../dominio/posturas";
import { aireEn, figuraViva } from "../dominio/sesion";
import { CRECIENTE } from "../luna/escena";
import { Luna } from "../ui/Luna";
import { Aparece, Cerrar, Flecha, Linea, useLuna } from "../ui/lienzo";
import { paso } from "../ui/tacto";

const ORDEN: Momento[] = ["calentar", "pie", "suelo", "contra", "descanso"];
const LISTA = [...POSTURAS].sort((a, b) => ORDEN.indexOf(a.momento) - ORDEN.indexOf(b.momento));

export function Posturas({ noche, alSalir }: { noche: boolean; alSalir: () => void }) {
  const { excluidas } = useDiario();
  const [i, setI] = useState(0);
  const [detalle, setDetalle] = useState(false);
  const antes = useRef({ i: 0, desde: 0 });
  const corrido = useRef(0);
  const p = LISTA[i];
  const excluida = excluidas.includes(p.id);

  const ir = (n: number) => {
    if (n < 0 || n >= LISTA.length) return;
    paso();
    antes.current = { i, desde: Date.now() };
    setI(n);
  };

  useLuna(() => {
    const aire = aireEn(Date.now() / 1000).nivel;
    const avance = (Date.now() - antes.current.desde) / 1100;
    const origen = LISTA[antes.current.i];
    return {
      escena: detalle
        ? { ...CRECIENTE, x: 147, y: 196, radio: 96, penumbra: noche ? 1 : 0 }
        : { ...CRECIENTE, penumbra: noche ? 1 : 0 },
      figura: mezclar(figuraViva(origen.id, false, aire), figuraViva(p.id, false, aire), suave(avance)),
      suelo: detalle ? [155, 276, 0.92] : [158, 440, 1.36],
      aire,
      agil: avance < 1,
    };
  });

  return (
    <>
      <Cerrar alTocar={detalle ? () => setDetalle(false) : alSalir} />
      <Luna
        x={150}
        y={detalle ? 196 : 322}
        radio={detalle ? 96 : 150}
        etiqueta={p.nombre}
        alTocar={() => setDetalle(!detalle)}
        alEmpezar={() => {
          corrido.current = 0;
        }}
        alArrastrar={(_, [x]) => {
          corrido.current = x;
        }}
        alSoltar={() => {
          if (Math.abs(corrido.current) > 24) ir(i + (corrido.current < 0 ? 1 : -1));
        }}
        alSumar={(s) => ir(i + s)}
      />
      {i > 0 && <Flecha hacia="antes" y={606} alTocar={() => ir(i - 1)} />}
      {i < LISTA.length - 1 && <Flecha hacia="despues" y={606} alTocar={() => ir(i + 1)} />}
      {detalle ? (
        <Aparece clave={`${p.id}-detalle`} espera={250}>
          <Linea y={338} t={30}>
            {p.nombre}
          </Linea>
          {p.pasos.map((x, n) => (
            <Linea key={x} y={376 + n * 27} t={19} x={14} ancho={272}>
              {x}
            </Linea>
          ))}
          <Linea y={478} t={17} x={14} ancho={272} suave>
            Más fácil: {p.facil.charAt(0).toLowerCase() + p.facil.slice(1)}
          </Linea>
          <Linea y={528} t={17} x={14} ancho={272} suave>
            {p.cuidado}
          </Linea>
          <Linea
            y={612}
            t={21}
            x={50}
            ancho={200}
            alTocar={() =>
              cambiarDiario({ excluidas: excluida ? excluidas.filter((x) => x !== p.id) : [...excluidas, p.id] })
            }
          >
            {excluida ? "Incluir en mi rutina" : "Quitar de mi rutina"}
          </Linea>
        </Aparece>
      ) : (
        <Aparece clave={p.id}>
          <Linea y={96} t={33} opacidad={excluida ? 0.5 : 1}>
            {p.nombre}
          </Linea>
          <Linea y={566} t={23} suave>
            {p.clave}
          </Linea>
        </Aparece>
      )}
      {!detalle && (
        <Linea y={612} t={20} x={50} ancho={200} alTocar={() => setDetalle(true)} suave>
          Cómo se hace
        </Linea>
      )}
    </>
  );
}
