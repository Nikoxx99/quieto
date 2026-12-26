import type { Animo } from "../dominio/diario";
import { Aparece, Linea, useLuna } from "../ui/lienzo";
import { paso } from "../ui/tacto";

const OPCIONES: [Animo, string][] = [
  ["calma", "En calma"],
  ["dispersa", "Dispersa"],
  ["sueno", "Con sueño"],
  ["malestar", "Con malestar"],
];

export function Cierre({ noche, alResponder }: { noche: boolean; alResponder: (a: Animo) => void }) {
  useLuna(() => ({
    escena: { x: 150, y: 300, radio: 108, fase: 1, brilloLejos: 0.5, alcanceLejos: 110, penumbra: noche ? 1 : 0 },
  }));
  return (
    <Aparece clave="cierre" espera={600}>
      <Linea y={104} t={27}>
        ¿Cómo quedó tu mente?
      </Linea>
      {OPCIONES.map(([id, texto], i) => (
        <Linea
          key={id}
          x={i % 2 ? 152 : 8}
          ancho={140}
          y={i < 2 ? 520 : 584}
          t={23}
          alTocar={() => {
            paso();
            alResponder(id);
          }}
        >
          {texto}
        </Linea>
      ))}
    </Aparece>
  );
}

/** Dos sesiones con malestar en pocos días. */
export function Cuidado({ noche, alSeguir }: { noche: boolean; alSeguir: () => void }) {
  useLuna(() => ({
    escena: { x: 150, y: 300, radio: 84, fase: 1, brilloLejos: 0.5, alcanceLejos: 110, penumbra: noche ? 1 : 0 },
  }));
  return (
    <Aparece clave="cuidado" espera={400}>
      <Linea y={104} t={31}>
        Descansa unos días
      </Linea>
      <Linea y={452} t={21} x={18} ancho={264}>
        El malestar se repitió y suele irse al parar. Si continúa, habla con un profesional de salud mental.
      </Linea>
      <Linea y={606} t={28} alTocar={alSeguir}>
        Entendido
      </Linea>
    </Aparece>
  );
}
