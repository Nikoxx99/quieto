// Chrome sin ventana, controlado por su protocolo de depuración. Lo usan los tonos y las capturas de revisión.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME =
  process.env.CHROME ??
  (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "google-chrome");

export async function abrir({ ancho = 393, alto = 852, escala = 1, url = "about:blank" } = {}) {
  const perfil = mkdtempSync(join(tmpdir(), "quieto-"));
  const proceso = spawn(CHROME, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${perfil}`,
    "--autoplay-policy=no-user-gesture-required",
    "--enable-unsafe-swiftshader",
    "--mute-audio",
    "--no-first-run",
    "about:blank",
  ]);
  const raiz = await new Promise((ok, mal) => {
    let salida = "";
    proceso.stderr.on("data", (d) => {
      salida += d;
      const m = salida.match(/ws:\/\/[^\s]+/);
      if (m) ok(m[0]);
    });
    proceso.on("exit", () => mal(new Error(`Chrome se cerró: ${salida.slice(-400)}`)));
  });
  const puerto = new URL(raiz).port;
  const [pagina] = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json();
  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((ok) => {
    ws.onopen = ok;
  });
  let n = 0;
  const espera = new Map();
  const consola = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) {
      espera.get(d.id)?.(d);
      espera.delete(d.id);
    } else if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type))
      consola.push(d.params.args.map((a) => a.value ?? a.description).join(" "));
    else if (d.method === "Runtime.exceptionThrown") consola.push(d.params.exceptionDetails.exception?.description);
  };
  const enviar = (method, params = {}) =>
    new Promise((ok, mal) => {
      espera.set(++n, (d) => (d.error ? mal(new Error(d.error.message)) : ok(d.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  await enviar("Page.enable");
  await enviar("Runtime.enable");
  await enviar("Emulation.setDeviceMetricsOverride", {
    width: ancho,
    height: alto,
    deviceScaleFactor: escala,
    mobile: true,
  });
  await enviar("Emulation.setTouchEmulationEnabled", { enabled: true });
  if (url !== "about:blank") await enviar("Page.navigate", { url });
  return {
    enviar,
    consola,
    async js(expression) {
      const r = await enviar("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async captura() {
      return Buffer.from((await enviar("Page.captureScreenshot", { format: "png" })).data, "base64");
    },
    async tocar(x, y, hasta = [x, y], pasos = 8) {
      const punto = (a, b) => [{ x: a, y: b }];
      await enviar("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: punto(x, y) });
      if (hasta[0] !== x || hasta[1] !== y)
        for (let i = 1; i <= pasos; i++) {
          await enviar("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: punto(x + ((hasta[0] - x) * i) / pasos, y + ((hasta[1] - y) * i) / pasos),
          });
          await new Promise((ok) => setTimeout(ok, 16));
        }
      await enviar("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    },
    async cerrar() {
      const fin = new Promise((ok) => proceso.on("exit", ok));
      await enviar("Browser.close").catch(() => {});
      ws.close();
      await fin;
      rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}
