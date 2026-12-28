import {
  type AudioBuffer,
  AudioContext,
  AudioManager,
  type AudioNode,
  type AudioScheduledSourceNode,
} from "react-native-audio-api";
import { ASIENTO, aireEn, type NombreTono, type Patron, type Sesion } from "../dominio/sesion";

const ARCHIVOS: Record<NombreTono, number> = {
  cambio: require("../../assets/tonos/cambio.wav"),
  lado: require("../../assets/tonos/lado.wav"),
  vuelta: require("../../assets/tonos/vuelta.wav"),
  cierre: require("../../assets/tonos/cierre.wav"),
};

/**
 * Toca la sesión y lleva su reloj. Todos los sonidos quedan programados en el hilo de audio,
 * así suenan a tiempo aunque la pantalla esté bloqueada.
 */
export class Motor {
  private ctx = new AudioContext();
  private tonos = new Map<NombreTono, AudioBuffer>();
  private ruido?: AudioBuffer;
  private fuentes: AudioScheduledSourceNode[] = [];
  private nodos: AudioNode[] = [];
  private cero = 0;
  private detenido = 0;
  private sonando = false;
  private oyente?: { remove: () => void };

  constructor(
    private sesion: Sesion,
    private alInterrumpir: () => void,
  ) {}

  async preparar() {
    AudioManager.setSystemOptions({ ios: { category: "playback", mode: "default" } });
    AudioManager.observeAudioInterruptions(true);
    this.oyente = AudioManager.addSystemEventListener("interruption", (e) => {
      if (e.type === "began") this.alInterrumpir();
    });
    await AudioManager.setAudioSessionActivity(true);
    await Promise.all(
      (Object.keys(ARCHIVOS) as NombreTono[]).map(async (n) => {
        this.tonos.set(n, await this.ctx.decodeAudioData(ARCHIVOS[n]));
      }),
    );
    const hz = this.ctx.sampleRate;
    this.ruido = this.ctx.createBuffer(1, hz * 3, hz);
    const datos = new Float32Array(hz * 3);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    this.ruido.copyToChannel(datos, 0);
  }

  /** Segundos transcurridos de la sesión. */
  ahora(): number {
    return this.sonando ? Math.max(0, this.ctx.currentTime - this.cero) : this.detenido;
  }

  get activo() {
    return this.sonando;
  }

  async seguir(desde = this.detenido) {
    this.callar();
    await this.ctx.resume();
    this.cero = this.ctx.currentTime + 0.05 - desde;
    this.sonando = true;
    this.programar(desde);
  }

  async pausar() {
    if (!this.sonando) return;
    this.detenido = this.ahora();
    this.sonando = false;
    this.callar();
    await this.ctx.suspend();
  }

  async cerrar() {
    this.sonando = false;
    this.callar();
    this.oyente?.remove();
    await this.ctx.close();
    await AudioManager.setAudioSessionActivity(false).catch(() => {});
  }

  private programar(desde: number) {
    for (const { t, tono, volumen } of this.sesion.tonos) {
      const buffer = this.tonos.get(tono);
      if (t < desde || !buffer) continue;
      const volumenNodo = this.ctx.createGain();
      volumenNodo.gain.value = volumen;
      volumenNodo.connect(this.ctx.destination);
      const fuente = this.ctx.createBufferSource();
      fuente.buffer = buffer;
      fuente.connect(volumenNodo);
      fuente.start(this.cero + t);
      this.fuentes.push(fuente);
      this.nodos.push(volumenNodo);
    }
    for (const x of this.sesion.tramos)
      if (x.tipo === "aire" && x.hasta > desde)
        this.mar(Math.max(x.desde + ASIENTO, desde), x.desde + ASIENTO, x.hasta, x.patron);
  }

  /** Una ola que sube al inhalar y se recoge al exhalar. */
  private mar(desde: number, inicio: number, hasta: number, patron: Patron) {
    if (!this.ruido) return;
    const volumen = this.ctx.createGain();
    const filtro = this.ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.connect(volumen);
    volumen.connect(this.ctx.destination);
    const fuente = this.ctx.createBufferSource();
    fuente.buffer = this.ruido;
    fuente.loop = true;
    fuente.connect(filtro);
    const poner = (t: number) => {
      const { nivel } = aireEn(t - inicio, patron);
      return { v: 0.012 + 0.15 * nivel, f: 320 + 1100 * nivel };
    };
    const en = (t: number) => this.cero + t;
    volumen.gain.setValueAtTime(0, en(desde));
    filtro.frequency.setValueAtTime(320, en(desde));
    for (let t = desde + 0.5; t < hasta - 3; t += 0.5) {
      const { v, f } = poner(t);
      volumen.gain.linearRampToValueAtTime(v, en(t));
      filtro.frequency.linearRampToValueAtTime(f, en(t));
    }
    volumen.gain.linearRampToValueAtTime(0, en(hasta));
    fuente.start(en(desde));
    fuente.stop(en(hasta));
    this.fuentes.push(fuente);
    this.nodos.push(volumen, filtro);
  }

  private callar() {
    for (const f of this.fuentes)
      try {
        f.stop();
      } catch {
        // Ya había terminado.
      }
    for (const n of [...this.fuentes, ...this.nodos]) n.disconnect();
    this.fuentes = [];
    this.nodos = [];
  }
}
