import { useRef } from "react";
import { type GestureResponderEvent, PanResponder, View } from "react-native";
import { useEncaje } from "./lienzo";

type Props = {
  x: number;
  y: number;
  radio: number;
  etiqueta: string;
  valor?: string;
  alTocar?: () => void;
  /** Recibe el punto del dedo y cuánto se ha movido, en unidades del lienzo. */
  alArrastrar?: (punto: [number, number], movido: [number, number]) => void;
  alEmpezar?: () => void;
  alSoltar?: () => void;
  alSumar?: (signo: 1 | -1) => void;
};

/** Zona sensible sobre la luna: un toque actúa, arrastrar ajusta. */
export function Luna(props: Props) {
  const { k, dx, dy } = useEncaje();
  const vivo = useRef({ props, k, dx, dy });
  vivo.current = { props, k, dx, dy };
  const arrastrando = useRef(false);
  const gestos = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        arrastrando.current = false;
      },
      onPanResponderMove: (e: GestureResponderEvent, g) => {
        const { props: p, k: u, dx: ox, dy: oy } = vivo.current;
        if (!p.alArrastrar) return;
        if (!arrastrando.current) {
          if (Math.hypot(g.dx, g.dy) < 7) return;
          arrastrando.current = true;
          p.alEmpezar?.();
        }
        p.alArrastrar([(e.nativeEvent.pageX - ox) / u, (e.nativeEvent.pageY - oy) / u], [g.dx / u, g.dy / u]);
      },
      onPanResponderRelease: () => {
        const { props: p } = vivo.current;
        if (arrastrando.current) p.alSoltar?.();
        else p.alTocar?.();
      },
    }),
  ).current;
  const { x, y, radio, etiqueta, valor, alTocar, alSumar } = props;
  return (
    <View
      {...gestos.panHandlers}
      accessible
      accessibilityRole={alSumar ? "adjustable" : "button"}
      accessibilityLabel={etiqueta}
      accessibilityValue={valor ? { text: valor } : undefined}
      accessibilityActions={[{ name: "activate" }, ...(alSumar ? [{ name: "increment" }, { name: "decrement" }] : [])]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "activate") alTocar?.();
        else alSumar?.(e.nativeEvent.actionName === "increment" ? 1 : -1);
      }}
      style={{
        position: "absolute",
        left: dx + (x - radio) * k,
        top: dy + (y - radio) * k,
        width: radio * 2 * k,
        height: radio * 2 * k,
        borderRadius: radio * k,
      }}
    />
  );
}
