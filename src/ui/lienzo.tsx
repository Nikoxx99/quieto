import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { Animated, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { ANCHO, type Cuadro, encaje } from "../luna/escena";

const TINTA = { fuerte: "#454a63", suave: "#5b607b" };
const CLARO = { fuerte: "#f6f3f2", suave: "#dde1ef" };

type Valor = { fuente: RefObject<() => Cuadro>; oscuro: boolean };
const Contexto = createContext<Valor | null>(null);
export const LunaProvider = Contexto.Provider;

function useValor() {
  const v = useContext(Contexto);
  if (!v) throw new Error("Falta LunaProvider");
  return v;
}

/** Le dice a la luna cómo verse mientras esta pantalla está abierta. */
export function useLuna(cuadro: () => Cuadro) {
  const { fuente } = useValor();
  useLayoutEffect(() => {
    fuente.current = cuadro;
  });
}

export function useEncaje() {
  const { width, height } = useWindowDimensions();
  return useMemo(() => encaje(width, height), [width, height]);
}

/** Aparece despacio cada vez que cambia la clave. */
export function Aparece({ clave, children, espera = 0 }: { clave: string; children: ReactNode; espera?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  // biome-ignore lint/correctness/useExhaustiveDependencies: la clave es lo que reinicia la animación.
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 700, delay: espera, useNativeDriver: true }).start();
  }, [clave, espera, v]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: v }]} pointerEvents="box-none">
      {children}
    </Animated.View>
  );
}

type LineaProps = {
  children: ReactNode;
  /** Línea base, en unidades del lienzo. */
  y: number;
  t: number;
  x?: number;
  ancho?: number;
  alinear?: "left" | "center" | "right";
  suave?: boolean;
  alTocar?: () => void;
  etiqueta?: string;
  opacidad?: number;
};

/** Un renglón de texto ubicado en el lienzo. Si se puede tocar, su área crece hasta 44 puntos. */
export function Linea({
  children,
  y,
  t,
  x = 0,
  ancho = ANCHO,
  alinear = "center",
  suave,
  alTocar,
  etiqueta,
  opacidad = 1,
}: LineaProps) {
  const { k, dx, dy } = useEncaje();
  const { oscuro } = useValor();
  const color = (oscuro ? CLARO : TINTA)[suave ? "suave" : "fuerte"];
  const alto = t * 1.2 * k;
  const holgura = alTocar ? Math.max(0, (48 - alto) / 2) : 0;
  const caja = {
    position: "absolute" as const,
    left: dx + x * k,
    top: dy + y * k - t * 0.93 * k - holgura,
    width: ancho * k,
    paddingVertical: holgura,
    opacity: opacidad,
  };
  const texto = (
    <Text
      allowFontScaling={false}
      style={{ fontFamily: "Forum", fontSize: t * k, lineHeight: alto, color, textAlign: alinear }}
    >
      {children}
    </Text>
  );
  return alTocar ? (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={alTocar} style={caja} hitSlop={4}>
      {texto}
    </Pressable>
  ) : (
    <View style={caja} pointerEvents="none">
      {texto}
    </View>
  );
}

/** Cierra la pantalla y vuelve al inicio. */
export function Cerrar({ alTocar }: { alTocar: () => void }) {
  const { k, dx, dy } = useEncaje();
  const { oscuro } = useValor();
  const barra = {
    position: "absolute" as const,
    left: 14,
    top: 23,
    width: 20,
    height: 1.6,
    backgroundColor: (oscuro ? CLARO : TINTA).fuerte,
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Cerrar"
      onPress={alTocar}
      style={{ position: "absolute", left: dx + 12 * k, top: dy + 42 * k, width: 48, height: 48 }}
    >
      <View style={[barra, { transform: [{ rotate: "45deg" }] }]} />
      <View style={[barra, { transform: [{ rotate: "-45deg" }] }]} />
    </Pressable>
  );
}

/** Pasa a la anterior o a la siguiente. */
export function Flecha({ hacia, y, alTocar }: { hacia: "antes" | "despues"; y: number; alTocar: () => void }) {
  const { k, dx, dy } = useEncaje();
  const { oscuro } = useValor();
  const despues = hacia === "despues";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={despues ? "Siguiente" : "Anterior"}
      onPress={alTocar}
      style={{
        position: "absolute",
        left: dx + (despues ? 300 * k - 52 : 4),
        top: dy + y * k - 24,
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: 11,
          height: 11,
          borderLeftWidth: 1.6,
          borderBottomWidth: 1.6,
          borderColor: (oscuro ? CLARO : TINTA).suave,
          transform: [{ rotate: despues ? "225deg" : "45deg" }],
        }}
      />
    </Pressable>
  );
}

export function Pausa({ alTocar }: { alTocar: () => void }) {
  const { k, dx, dy } = useEncaje();
  const { oscuro } = useValor();
  const barra = { width: 2, height: 16, backgroundColor: (oscuro ? CLARO : TINTA).suave };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Pausar"
      onPress={alTocar}
      style={{
        position: "absolute",
        left: dx + 150 * k - 32,
        top: dy + 598 * k,
        width: 64,
        height: 48,
        flexDirection: "row",
        gap: 6,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View style={barra} />
      <View style={barra} />
    </Pressable>
  );
}
