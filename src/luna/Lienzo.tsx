import { type ExpoWebGLRenderingContext, GLView } from "expo-gl";
import { type RefObject, useEffect, useRef } from "react";
import { AppState, StyleSheet } from "react-native";
import { armarCuerpo, type Figura } from "../dominio/cuerpo";
import { acercar, type Cuadro, type Escena, encaje, LUNA } from "./escena";
import { COPIA, LUZ, RELIEVE, VERTICES } from "./sombreadores";

/** Ancho máximo al que se calcula el relieve. Las superficies son suaves y el texto va aparte, nítido. */
const ANCHO_MAX = 720;
/** Con un equipo algo lento la luna baja hasta aquí; sin aceleración gráfica, hasta el mínimo. */
const ANCHO_LENTO = 480;
const ANCHO_MIN = 270;
/** Milisegundos que puede tardar un cuadro antes de bajar la resolución. */
const LENTO = 22;

type Programa = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null };

function programa(gl: ExpoWebGLRenderingContext, fragmento: string): Programa {
  const p = gl.createProgram() as WebGLProgram;
  for (const [tipo, fuente] of [
    [gl.VERTEX_SHADER, VERTICES],
    [gl.FRAGMENT_SHADER, fragmento],
  ] as [number, string][]) {
    const s = gl.createShader(tipo) as WebGLShader;
    gl.shaderSource(s, fuente);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error("Lienzo", gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error("Lienzo", gl.getProgramInfoLog(p));
  const lugares = new Map<string, WebGLUniformLocation | null>();
  return {
    p,
    u: (n) => {
      if (!lugares.has(n)) lugares.set(n, gl.getUniformLocation(p, n));
      return lugares.get(n) ?? null;
    },
  };
}

function superficie(gl: ExpoWebGLRenderingContext, w: number, h: number, media: boolean) {
  const textura = gl.createTexture() as WebGLTexture;
  gl.bindTexture(gl.TEXTURE_2D, textura);
  if (media) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const marco = gl.createFramebuffer() as WebGLFramebuffer;
  gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
  const listo = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (!listo) console.error("Lienzo: superficie incompleta", media ? "RGBA16F" : "RGBA8");
  return { textura, marco };
}

function pintor(gl: ExpoWebGLRenderingContext) {
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");
  const v = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, v);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const relieve = programa(gl, RELIEVE);
  const luz = programa(gl, LUZ);
  const copia = programa(gl, COPIA);
  let W = 0;
  let H = 0;
  let w = 0;
  let h = 0;
  let alturas: ReturnType<typeof superficie> | undefined;
  let color: ReturnType<typeof superficie> | undefined;
  const ca = new Float32Array(96);
  const cb = new Float32Array(96);

  return (
    e: Escena,
    figura: Figura | undefined,
    suelo: [number, number, number],
    aire: number,
    t: number,
    anchoMax: number,
  ) => {
    const ideal = Math.min(gl.drawingBufferWidth, anchoMax);
    if (!alturas || !color || W !== gl.drawingBufferWidth || H !== gl.drawingBufferHeight || w !== ideal) {
      W = gl.drawingBufferWidth;
      H = gl.drawingBufferHeight;
      w = ideal;
      h = Math.round((H * w) / W);
      for (const s of [alturas, color]) {
        if (!s) continue;
        gl.deleteFramebuffer(s.marco);
        gl.deleteTexture(s.textura);
      }
      alturas = superficie(gl, w, h, true);
      color = superficie(gl, w, h, false);
    }
    const { k, dx, dy } = encaje(w, h);
    const comun = (p: Programa) => {
      gl.useProgram(p.p);
      gl.uniform2f(p.u("R"), w, h);
      gl.uniform3f(p.u("V"), k, dx, dy);
      gl.uniform1f(p.u("t"), t);
    };
    gl.activeTexture(gl.TEXTURE0);
    gl.viewport(0, 0, w, h);

    gl.bindFramebuffer(gl.FRAMEBUFFER, alturas.marco);
    comun(relieve);
    gl.uniform4f(relieve.u("luna"), e.x, e.y, e.radio, e.fase);
    gl.uniform4f(relieve.u("forma"), e.borde, e.corte, e.halo, e.arco);
    gl.uniform4f(relieve.u("brillo"), e.brillo, e.alcance, e.brilloLejos, e.alcanceLejos);
    const cuerpo = figura ? e.cuerpo : 0;
    gl.uniform4f(relieve.u("nivel"), e.niveles, e.nivel, cuerpo, e.pulso);
    if (figura && cuerpo > 0.005) {
      const { capsulas, ancho } = armarCuerpo(figura, aire);
      capsulas.forEach((c, i) => {
        ca.set([c[0], c[1], c[2], c[6]], i * 4);
        cb.set([c[3], c[4], c[5], 0], i * 4);
      });
      gl.uniform4fv(relieve.u("ca"), ca);
      gl.uniform4fv(relieve.u("cb"), cb);
      gl.uniform1i(relieve.u("bn"), capsulas.length);
      // Las posturas muy anchas se acercan un poco menos para no salirse de la luna.
      const escala = Math.min(suelo[2], (suelo[2] * 186) / ancho);
      gl.uniform3f(relieve.u("bp"), suelo[0], suelo[1], escala);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, color.marco);
    comun(luz);
    gl.uniform1f(luz.u("pen"), e.penumbra);
    gl.bindTexture(gl.TEXTURE_2D, alturas.textura);
    gl.uniform1i(luz.u("hm"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(copia.p);
    gl.uniform2f(copia.u("R"), W, H);
    gl.bindTexture(gl.TEXTURE_2D, color.textura);
    gl.uniform1i(copia.u("hm"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.endFrameEXP();
  };
}

/** Una sola luna para toda la app. Cada pantalla dice cómo la quiere y ella se transforma. */
export function Lienzo({ fuente }: { fuente: RefObject<() => Cuadro> }) {
  const parar = useRef<() => void>(undefined);
  useEffect(() => () => parar.current?.(), []);

  const crear = (gl: ExpoWebGLRenderingContext) => {
    const pintar = pintor(gl);
    const inicio = Date.now();
    const actual: Escena = { ...LUNA, ...fuente.current().escena };
    let antes = inicio;
    let ultimo = 0;
    let figura: Figura | undefined;
    let suelo: [number, number, number] = [158, 440, 1.36];
    let id = 0;
    let moviendo = true;
    let ancho = ANCHO_MAX;
    let costo = 0;
    let libre = 0;

    const cuadro = () => {
      id = requestAnimationFrame(cuadro);
      const ahora = Date.now();
      if (ahora < libre || (!moviendo && ahora - ultimo < 30)) return;
      // Espera a que termine el cuadro anterior: si se acumulan, la imagen se atrasa o no llega a salir.
      gl.getError();
      const espera = Date.now() - ahora;
      libre = ahora + espera * 2;
      // Con el tope, un tirón aislado no baja la nitidez.
      costo += (Math.min(espera, 100) - costo) * 0.12;
      if (costo > LENTO) {
        const [piso, paso] = espera > 120 ? [ANCHO_MIN, 0.5] : [ANCHO_LENTO, 0.8];
        ancho = Math.min(ancho, Math.max(piso, Math.round(ancho * paso)));
        costo = 0;
      }
      const c = fuente.current();
      moviendo = acercar(actual, { ...LUNA, ...c.escena }, Math.min(0.1, (ahora - antes) / 1000)) || !!c.agil;
      antes = ahora;
      ultimo = ahora;
      figura = c.figura ?? figura;
      suelo = c.suelo ?? suelo;
      pintar(actual, figura, suelo, c.aire ?? 0, (ahora - inicio) / 1000, ancho);
    };
    // iOS cierra la app si se dibuja con OpenGL en segundo plano.
    const seguir = (activa: boolean) => {
      cancelAnimationFrame(id);
      antes = Date.now();
      if (activa) id = requestAnimationFrame(cuadro);
    };
    const oyente = AppState.addEventListener("change", (s) => seguir(s === "active"));
    seguir(AppState.currentState !== "background");
    parar.current = () => {
      cancelAnimationFrame(id);
      oyente.remove();
    };
  };

  return <GLView style={StyleSheet.absoluteFill} onContextCreate={crear} msaaSamples={0} />;
}
