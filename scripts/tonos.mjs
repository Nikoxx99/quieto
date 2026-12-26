// Compone los tonos de la app (olas y notas que se deslizan) y los guarda en assets/tonos.
// La alarma necesita un CAF de menos de 30 segundos. Requiere Chrome y FFmpeg.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { abrir } from "./navegador.mjs";

const DESTINO = "assets/tonos";

const componer = async () => {
  const HZ = 44100;
  const azar = (() => {
    let a = 20271;
    return () => {
      a = (a * 48271) % 2147483647;
      return a / 2147483647;
    };
  })();
  const estudio = async (segundos, tocar) => {
    const ac = new OfflineAudioContext(1, Math.round(HZ * segundos), HZ);
    const salida = ac.createGain();
    salida.connect(ac.destination);
    const sala = ac.createConvolver();
    const n = Math.round(HZ * 3.4);
    const eco = ac.createBuffer(1, n, HZ);
    const d = eco.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (azar() * 2 - 1) * (1 - i / n) ** 3;
    sala.buffer = eco;
    const mezcla = ac.createGain();
    mezcla.gain.value = 0.38;
    sala.connect(mezcla).connect(salida);
    const voz = (t, sube, baja, v) => {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + sube);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sube + baja);
      g.connect(salida);
      g.connect(sala);
      return g;
    };
    const ola = (t, v, largo) => {
      const g = voz(t, largo * 0.45, largo * 0.7, v);
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.Q.value = 0.5;
      f.frequency.setValueAtTime(420, t);
      f.frequency.linearRampToValueAtTime(1500, t + largo * 0.45);
      f.frequency.linearRampToValueAtTime(350, t + largo * 1.1);
      f.connect(g);
      const b = ac.createBuffer(1, Math.round(HZ * largo * 1.2), HZ);
      const x = b.getChannelData(0);
      for (let i = 0; i < x.length; i++) x[i] = azar() * 2 - 1;
      const s = ac.createBufferSource();
      s.buffer = b;
      s.connect(f);
      s.start(t);
    };
    const nota = (hz, t, v, largo, desde = 0.89) => {
      const o = ac.createOscillator();
      o.frequency.setValueAtTime(hz * desde, t);
      o.frequency.exponentialRampToValueAtTime(hz, t + 0.9);
      const vibra = ac.createOscillator();
      const cuanto = ac.createGain();
      vibra.frequency.value = 4.2;
      cuanto.gain.setValueAtTime(0, t);
      cuanto.gain.linearRampToValueAtTime(hz * 0.005, t + 1.6);
      vibra.connect(cuanto).connect(o.frequency);
      o.connect(voz(t, 0.7, largo, v));
      const bajo = ac.createOscillator();
      bajo.frequency.value = hz / 2;
      bajo.connect(voz(t, 1, largo, v * 0.5));
      const brillo = ac.createOscillator();
      brillo.frequency.value = hz * 2;
      brillo.connect(voz(t, 0.5, largo * 0.4, v * 0.1));
      for (const q of [o, vibra, bajo, brillo]) {
        q.start(t);
        q.stop(t + largo + 2);
      }
    };
    tocar({ ola, nota });
    return (await ac.startRendering()).getChannelData(0);
  };

  const piezas = {
    // Empieza casi en silencio y crece: olas cada vez más cercanas y una melodía que sube.
    despertar: await estudio(29, ({ ola, nota }) => {
      for (let i = 0; i < 7; i++) ola(i * 3.9, 0.1 + i * 0.045, 4.4);
      const melodia = [
        [294, 2.2],
        [440, 5],
        [370, 8.2],
        [587, 11],
        [440, 13.6],
        [587, 15.8],
        [740, 17.8],
        [587, 19.8],
        [740, 21.4],
        [880, 23],
        [740, 24.6],
        [587, 25.8],
      ];
      melodia.forEach(([hz, t], i) => {
        nota(hz, t, 0.07 + i * 0.02, 2.6);
      });
    }),
    cambio: await estudio(4.6, ({ ola, nota }) => {
      ola(0, 0.16, 1.6);
      nota(587, 0.1, 0.24, 1.7);
    }),
    lado: await estudio(3.6, ({ nota }) => {
      nota(440, 0, 0.18, 1.3);
    }),
    vuelta: await estudio(7, ({ nota }) => {
      nota(294, 0, 0.24, 3.4);
      nota(440, 0.5, 0.1, 2.8);
    }),
    cierre: await estudio(11, ({ ola, nota }) => {
      nota(587, 0, 0.18, 3, 1.1);
      nota(440, 1.7, 0.2, 3.2, 1.1);
      nota(294, 3.6, 0.24, 4.2, 1.1);
      ola(3.8, 0.2, 4.6);
    }),
  };

  const salida = {};
  for (const [nombre, x] of Object.entries(piezas)) {
    let pico = 0;
    for (const v of x) pico = Math.max(pico, Math.abs(v));
    const meta = nombre === "despertar" ? 0.89 : 0.6;
    const fin = Math.round(HZ * 0.4);
    const pcm = new Int16Array(x.length);
    for (let i = 0; i < x.length; i++) {
      const cola = Math.min(1, (x.length - i) / fin);
      pcm[i] = Math.round((x[i] / pico) * meta * cola * 32767);
    }
    let texto = "";
    const bytes = new Uint8Array(pcm.buffer);
    for (let i = 0; i < bytes.length; i += 32768) texto += String.fromCharCode(...bytes.subarray(i, i + 32768));
    salida[nombre] = btoa(texto);
  }
  return salida;
};

mkdirSync(DESTINO, { recursive: true });
const chrome = await abrir();
const piezas = await chrome.js(`(${componer})()`);
await chrome.cerrar();
for (const [nombre, base64] of Object.entries(piezas)) {
  const crudo = `${DESTINO}/${nombre}.pcm`;
  writeFileSync(crudo, Buffer.from(base64, "base64"));
  const entrada = ["-y", "-loglevel", "error", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", crudo];
  const formato =
    nombre === "despertar" ? ["-c:a", "pcm_s16le", `${DESTINO}/${nombre}.caf`] : [`${DESTINO}/${nombre}.wav`];
  execFileSync("ffmpeg", [...entrada, ...formato]);
  rmSync(crudo);
}
