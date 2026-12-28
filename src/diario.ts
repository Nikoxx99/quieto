import { useSyncExternalStore } from "react";
import { almacen } from "./almacen";
import { type Diario, leerDiario } from "./dominio/diario";

const CLAVE = "quieto/diario";
let actual = leerDiario(almacen.getItem(CLAVE));
const oyentes = new Set<() => void>();

export function cambiarDiario(cambio: Partial<Diario>) {
  actual = { ...actual, ...cambio };
  almacen.setItem(CLAVE, JSON.stringify(actual));
  for (const f of oyentes) f();
}

export const verDiario = () => actual;

export function useDiario(): Diario {
  return useSyncExternalStore((f) => {
    oyentes.add(f);
    return () => oyentes.delete(f);
  }, verDiario);
}
