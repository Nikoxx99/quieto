export type Ejercicio = { titulo: string; guia: string };
export type Nivel = {
  nombre: string;
  meta: string;
  /** Sesiones que se practican en el nivel antes de proponer el siguiente. */
  sesiones: number;
  /** Máximo de distracciones registradas cada diez minutos. */
  distracciones: number;
  /** Cada cuántos minutos suena un tono para volver. 0 = silencio. */
  recordar: number;
  ejercicios: Ejercicio[];
};

// Adaptación de las nueve etapas de la atención de Kamalashila.
export const NIVELES: Nivel[] = [
  {
    nombre: "Llegar",
    meta: "Encontrar la respiración",
    sesiones: 14,
    distracciones: 99,
    recordar: 2,
    ejercicios: [
      { titulo: "Contar", guia: "Cuenta diez exhalaciones y vuelve a empezar" },
      { titulo: "Sentir", guia: "Siente el aire entrar y salir" },
      { titulo: "Recorrer", guia: "Recorre el cuerpo desde los pies hasta la cabeza" },
    ],
  },
  {
    nombre: "Quedarse",
    meta: "Sostener la atención cerca de un minuto",
    sesiones: 21,
    distracciones: 12,
    recordar: 3,
    ejercicios: [
      { titulo: "De principio a fin", guia: "Sigue cada inhalación completa" },
      { titulo: "Abdomen", guia: "Siente cómo sube y baja" },
      { titulo: "Pausa", guia: "Descansa en el silencio entre dos respiraciones" },
    ],
  },
  {
    nombre: "Volver",
    meta: "Notar pronto que te fuiste",
    sesiones: 30,
    distracciones: 9,
    recordar: 4,
    ejercicios: [
      { titulo: "Nombrar", guia: "Di en silencio qué te distrajo y vuelve" },
      { titulo: "Nariz", guia: "Siente el aire donde entra" },
      { titulo: "Soltar", guia: "Cada exhalación suelta un pensamiento" },
    ],
  },
  {
    nombre: "Sostener",
    meta: "No olvidar la respiración",
    sesiones: 40,
    distracciones: 6,
    recordar: 5,
    ejercicios: [
      { titulo: "Hilo", guia: "Une una respiración con la siguiente" },
      { titulo: "Detalle", guia: "Busca lo que cambia en cada inhalación" },
      { titulo: "Cuerpo entero", guia: "Siente todo el cuerpo respirar" },
    ],
  },
  {
    nombre: "Domar",
    meta: "Mantener la mente despierta",
    sesiones: 50,
    distracciones: 5,
    recordar: 0,
    ejercicios: [
      { titulo: "Nitidez", guia: "Haz más clara cada sensación del aire" },
      { titulo: "Luz", guia: "Si llega el sueño, endereza la espalda" },
      { titulo: "Punto", guia: "Reduce la atención a un solo punto" },
    ],
  },
  {
    nombre: "Calmar",
    meta: "Dejar pasar los pensamientos",
    sesiones: 60,
    distracciones: 4,
    recordar: 0,
    ejercicios: [
      { titulo: "Cielo", guia: "Los pensamientos pasan, tú te quedas" },
      { titulo: "Orilla", guia: "Escucha sin seguir ningún sonido" },
      { titulo: "Quietud", guia: "Descansa en el aire sin controlarlo" },
    ],
  },
  {
    nombre: "Aquietar",
    meta: "Corregir apenas aparece",
    sesiones: 70,
    distracciones: 3,
    recordar: 0,
    ejercicios: [
      { titulo: "Afinar", guia: "Ni tenso ni dormido" },
      { titulo: "Vigía", guia: "Nota el movimiento antes del pensamiento" },
      { titulo: "Fondo", guia: "Mira el espacio donde aparece el aire" },
    ],
  },
  {
    nombre: "Unificar",
    meta: "Atender con muy poco esfuerzo",
    sesiones: 90,
    distracciones: 2,
    recordar: 0,
    ejercicios: [
      { titulo: "Impulso", guia: "Empieza y deja que siga sola" },
      { titulo: "Uno", guia: "El aire y la atención son lo mismo" },
      { titulo: "Suave", guia: "Usa la mitad del esfuerzo" },
    ],
  },
  {
    nombre: "Ecuanimidad",
    meta: "La atención se sostiene sola",
    sesiones: 0,
    distracciones: 0,
    recordar: 0,
    ejercicios: [
      { titulo: "Reposo", guia: "Quédate" },
      { titulo: "Abierto", guia: "Deja todo como está" },
      { titulo: "Silencio", guia: "Descansa en lo que no se mueve" },
    ],
  },
];
