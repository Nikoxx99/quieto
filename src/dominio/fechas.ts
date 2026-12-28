export function claveDia(d: Date): string {
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

export function diasEntre(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** 1 = lunes … 7 = domingo. */
export const diaSemana = (d: Date) => ((d.getDay() + 6) % 7) + 1;

export const horaCorta = (hora: number, minuto: number) => `${hora}:${String(minuto).padStart(2, "0")}`;
