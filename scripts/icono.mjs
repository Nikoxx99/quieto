// Dibuja el icono y la imagen de entrada con los mismos sombreadores de la app.
import { readFileSync, writeFileSync } from "node:fs";
import { abrir } from "./navegador.mjs";

const fuente = readFileSync("src/luna/sombreadores.ts", "utf8").replaceAll("export const", "const");
const dibujar = `(() => { ${fuente}
  const pintar = (lado, enfoque, recorte) => {
    const c = Object.assign(document.createElement("canvas"), { width: lado, height: lado });
    const gl = c.getContext("webgl2", { preserveDrawingBuffer: true });
    gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const hacer = (fs) => { const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
      gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p); return (n) => gl.getUniformLocation(p, n); };
    const { x, y, ancho } = enfoque, k = lado / ancho;
    const comun = (u) => { gl.uniform2f(u("R"), lado, lado); gl.uniform3f(u("V"), k, lado / 2 - x * k, lado / 2 - y * k); gl.uniform1f(u("t"), 3); };
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, lado, lado, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.viewport(0, 0, lado, lado);
    let u = hacer(RELIEVE); comun(u);
    gl.uniform4f(u("luna"), 146, 322, 142, 1); gl.uniform4f(u("forma"), 5, 1, 0, 0);
    gl.uniform4f(u("brillo"), 0.75, 26, 0.25, 90); gl.uniform4f(u("nivel"), 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    u = hacer(LUZ); comun(u); gl.uniform1f(u("pen"), 0); gl.uniform1i(u("hm"), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!recorte) return c.toDataURL("image/png");
    const d = Object.assign(document.createElement("canvas"), { width: lado, height: lado }), g = d.getContext("2d");
    g.drawImage(c, 0, 0); g.globalCompositeOperation = "destination-in";
    const s = g.createRadialGradient(lado / 2, lado / 2, lado * 0.36, lado / 2, lado / 2, lado * 0.5);
    s.addColorStop(0, "#000"); s.addColorStop(1, "#0000"); g.fillStyle = s; g.fillRect(0, 0, lado, lado);
    return d.toDataURL("image/png");
  };
  return [pintar(1024, { x: 146, y: 322, ancho: 392 }, false), pintar(640, { x: 146, y: 322, ancho: 420 }, true)];
})()`;

const chrome = await abrir();
const [icono, entrada] = await chrome.js(dibujar);
await chrome.cerrar();
const guardar = (ruta, url) => writeFileSync(ruta, Buffer.from(url.split(",")[1], "base64"));
guardar("assets/icono.png", icono);
guardar("assets/entrada.png", entrada);
