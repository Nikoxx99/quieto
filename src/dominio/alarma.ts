import { claveDia, diaSemana } from "./fechas";

export type Alarma = {
  hora: number;
  minuto: number /** 1 = lunes … 7 = domingo. Sin días, está apagada. */;
  dias: number[];
};

const enFecha = (d: Date, a: Alarma) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), a.hora, a.minuto);

/** Próximas veces que suena, en orden. */
export function proximas(a: Alarma, desde: Date, cuantas: number): Date[] {
  const salida: Date[] = [];
  if (!a.dias.length) return salida;
  for (let i = 0; salida.length < cuantas; i++) {
    const dia = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + i);
    const suena = enFecha(dia, a);
    if (a.dias.includes(diaSemana(dia)) && suena > desde) salida.push(suena);
  }
  return salida;
}

/** La app abre en la pantalla de despertar cerca de la hora de la alarma, si hoy no se ha practicado. */
export function esDespertar(a: Alarma, ahora: Date, practicados: string[]): boolean {
  if (!a.dias.includes(diaSemana(ahora)) || practicados.includes(claveDia(ahora))) return false;
  const min = (ahora.getTime() - enFecha(ahora, a).getTime()) / 60_000;
  return min >= -45 && min <= 150;
}

export const esNoche = (d: Date) => d.getHours() >= 19 || d.getHours() < 6;

/** Avisos para los días en que suena la alarma y todavía no hay práctica. */
export function avisosPendientes(a: Alarma, ahora: Date, practicados: string[], retraso = 90): Date[] {
  const inicio = new Date(ahora.getTime() - retraso * 60_000);
  return proximas(a, inicio, 7)
    .filter((d) => !practicados.includes(claveDia(d)))
    .map((d) => new Date(d.getTime() + retraso * 60_000));
}
