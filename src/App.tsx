import { Forum_400Regular } from "@expo-google-fonts/forum/400Regular";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, StyleSheet, View } from "react-native";
import { atenderAlarma, programarAvisos } from "./alarma/reloj";
import { cambiarDiario, useDiario, verDiario } from "./diario";
import { esDespertar, esNoche } from "./dominio/alarma";
import { type Animo, convieneParar, convieneSuave, rutinasRecientes, vecesPorPostura } from "./dominio/diario";
import { claveDia } from "./dominio/fechas";
import { crearSesion, type Sesion as TSesion } from "./dominio/sesion";
import type { Cuadro } from "./luna/escena";
import { Lienzo } from "./luna/Lienzo";
import { Alarma } from "./pantallas/Alarma";
import { Cierre, Cuidado } from "./pantallas/Cierre";
import { Inicio } from "./pantallas/Inicio";
import { Niveles } from "./pantallas/Niveles";
import { Posturas } from "./pantallas/Posturas";
import { type Resultado, Sesion } from "./pantallas/Sesion";
import { Aparece, LunaProvider } from "./ui/lienzo";

type Pantalla = "inicio" | "alarma" | "posturas" | "niveles" | "sesion" | "cierre" | "cuidado";
/** Menos de esto no cuenta como práctica. */
const MINIMO = 4 * 60;

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export function App() {
  const [listas] = useFonts({ Forum: Forum_400Regular });
  const diario = useDiario();
  const [pantalla, setPantalla] = useState<Pantalla>("inicio");
  const [despertar, setDespertar] = useState(false);
  const [noche, setNoche] = useState(() => esNoche(new Date()));
  const [oscuroSesion, setOscuroSesion] = useState(true);
  const [nocturna, setNocturna] = useState(false);
  const [sesion, setSesion] = useState<TSesion | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const fuente = useRef<() => Cuadro>(() => ({ escena: {} }));
  const enSesion = useRef(false);
  enSesion.current = pantalla === "sesion" || pantalla === "cierre";

  useEffect(() => {
    const mirar = async () => {
      if (enSesion.current) return;
      const ahora = new Date();
      const { alarma, registros } = verDiario();
      const deAlarma = await atenderAlarma().catch(() => false);
      setNoche(esNoche(ahora));
      const toca =
        deAlarma ||
        esDespertar(
          alarma,
          ahora,
          registros.map((r) => r.fecha),
        );
      setDespertar(toca);
      if (toca) setPantalla("inicio");
    };
    mirar();
    const oyente = AppState.addEventListener("change", (s) => s === "active" && mirar());
    return () => oyente.remove();
  }, []);

  useEffect(() => {
    programarAvisos(
      diario.alarma,
      diario.registros.map((r) => r.fecha),
    ).catch((e) => console.warn("Avisos sin programar", e));
  }, [diario.alarma, diario.registros]);

  const ocultar = useCallback(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  const empezar = () => {
    const { registros, minutos, nivel, excluidas } = verDiario();
    setSesion(
      crearSesion({
        fecha: claveDia(new Date()),
        minutos,
        nivel,
        suave: convieneSuave(registros),
        veces: vecesPorPostura(registros),
        recientes: rutinasRecientes(registros),
        excluidas,
      }),
    );
    setNocturna(!despertar && new Date().getHours() >= 19);
    setOscuroSesion(true);
    setPantalla("sesion");
  };

  const terminar = useCallback((r: Resultado) => {
    setDespertar(false);
    setResultado(r);
    setNoche(esNoche(new Date()) && new Date().getHours() >= 19);
    setPantalla(r.segundos >= MINIMO ? "cierre" : "inicio");
  }, []);

  const responder = (animo: Animo) => {
    if (!resultado || !sesion) return;
    const registros = [
      ...verDiario().registros,
      {
        fecha: sesion.fecha,
        minutos: Math.round(resultado.segundos / 60),
        nivel: sesion.nivel,
        posturas: resultado.posturas,
        distracciones: resultado.distracciones,
        segundosMente: resultado.segundosMente,
        animo,
      },
    ];
    cambiarDiario({ registros });
    setPantalla(convieneParar(registros) ? "cuidado" : "niveles");
  };

  const oscuro = pantalla === "sesion" ? oscuroSesion : (pantalla === "inicio" && despertar) || noche;
  const valor = useMemo(() => ({ fuente, oscuro }), [oscuro]);
  if (!listas) return null;
  const inicio = () => setPantalla("inicio");

  return (
    <LunaProvider value={valor}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: oscuro ? "#3d4357" : "#eef1f6" }]} onLayout={ocultar}>
        <StatusBar style={oscuro ? "light" : "dark"} hidden={pantalla === "sesion"} />
        <Lienzo fuente={fuente} />
        <Aparece clave={`${pantalla}-${despertar}`} espera={150}>
          {pantalla === "inicio" && (
            <Inicio despertar={despertar} noche={noche} alEmpezar={empezar} alAbrir={setPantalla} />
          )}
          {pantalla === "alarma" && <Alarma noche={noche} alSalir={inicio} />}
          {pantalla === "posturas" && <Posturas noche={noche} alSalir={inicio} />}
          {pantalla === "niveles" && <Niveles noche={noche} alSalir={inicio} />}
          {pantalla === "sesion" && sesion && (
            <Sesion sesion={sesion} penumbraFija={nocturna} alOscurecer={setOscuroSesion} alTerminar={terminar} />
          )}
          {pantalla === "cierre" && <Cierre noche={noche} alResponder={responder} />}
          {pantalla === "cuidado" && <Cuidado noche={noche} alSeguir={inicio} />}
        </Aparece>
      </View>
    </LunaProvider>
  );
}
