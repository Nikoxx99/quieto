# Producto

## La mañana

1. **Despertar.** Un tono propio que crece poco a poco. Un gesto lo apaga y empieza la rutina.
2. **Cuerpo.** Entre cinco y ocho posturas encadenadas. La figura se mueve de una a otra y un tono avisa cada cambio.
3. **Aire.** Un ejercicio de respiración que prepara la mente.
4. **Mente.** Meditación con el ejercicio del nivel actual. Si la mente se va, un toque en cualquier parte lo registra.
5. **Cierre.** Un tono y el avance del día.

Duración inicial: 28 minutos (12, 4 y 12), ajustable antes de empezar.

## Rutina nueva cada día

Se compone en el teléfono, sin conexión:

- Orden seguro: calentar, de pie, suelo, contrapostura y descanso.
- No repite la secuencia reciente y vuelve sobre las posturas que aún se están aprendiendo.
- Empieza con dieciséis posturas básicas. Las demás entran de a una por sesión como máximo, con sus posturas de preparación ya conocidas.
- Empieza siempre con un movimiento suave y compensa después de arquear la espalda.
- Cada postura guarda preparación, ajuste principal, respiraciones, errores comunes, contraindicaciones y una versión fácil.

## Nueve niveles

Se basan en las nueve etapas de la atención de Kamalashila, que Alan Wallace explica en *The Attention Revolution*. Los nombres y las señales para avanzar son una adaptación para esta app.

| Nivel | Nombre | Señal para avanzar |
|---|---|---|
| 1 | Llegar | Encuentra la respiración y se sienta casi todos los días |
| 2 | Quedarse | Sostiene la atención cerca de un minuto |
| 3 | Volver | Nota las distracciones pronto y regresa sin esfuerzo |
| 4 | Sostener | Ya no olvida la respiración durante la sesión |
| 5 | Domar | Mantiene la mente despierta, sin sopor |
| 6 | Calmar | Los pensamientos pasan sin arrastrar |
| 7 | Aquietar | Corrige agitación y sopor apenas aparecen |
| 8 | Unificar | La atención se mantiene con muy poco esfuerzo |
| 9 | Ecuanimidad | La atención se sostiene sola |

El avance combina constancia, distracciones registradas y una pregunta breve al cerrar. La app propone subir de nivel; la persona decide.

**Alcance real.** Una sesión diaria corta desarrolla bien los primeros niveles. Los últimos suelen requerir práctica larga y retiros, así que la app alarga las sesiones de forma gradual y lo dice con claridad.

**Cuidado.** Una parte de quienes meditan vive experiencias desagradables, casi siempre pasajeras. Si el cierre registra malestar, la siguiente sesión baja la intensidad; si continúa, sugiere parar y buscar apoyo profesional.

## Tonos

Olas y notas que se deslizan, compuestas en `scripts/tonos.mjs`:

- **Despertar**, 29 segundos: empieza casi en silencio y crece. Es el de la alarma.
- **Cambio** de postura y **lado**, más corto, para repetirla hacia el otro lado.
- **Vuelta**: abre la meditación, recuerda volver en los primeros niveles y acompaña los avisos.
- **Cierre**.

En la respiración, una ola sube al inhalar y se recoge al exhalar.

## Base técnica

- iPhone, con Expo y TypeScript y compilación propia porque la alarma necesita código nativo.
- Datos y audio en el teléfono.
- Alarma con AlarmKit (iOS 26 o posterior) mediante `react-native-alarm-scheduler`. La pantalla que suena es la del sistema, con título, tono propio y dos botones que abren la app en la pantalla de despertar. Si se abre sin tocar esos botones cerca de la hora de la alarma, también empieza ahí.
- Sesión con `react-native-audio-api`: todos los sonidos se programan al empezar y su reloj marca el avance, también con la pantalla bloqueada.
- Figuras y luna con `expo-gl`: una pasada calcula el relieve y otra lo ilumina.

## Orden de construcción

Construido: alarma, posturas, sesión, rutina diaria, niveles y cuidado del malestar.

Sigue:

1. Confirmar en el iPhone la alarma con tono propio, la sesión con pantalla bloqueada y la fluidez de la luna.
2. Ajustar posturas, tonos y duración con las primeras semanas de uso.
3. Ampliar la biblioteca de posturas.

## Fuentes

- Nueve etapas: https://media.sbinstitute.com/_dl/files/290/Nine_stages_to_shamatha_(chart).pdf
- Efectos adversos, revisión sistemática: https://pubmed.ncbi.nlm.nih.gov/32820538/
- Experiencias desagradables en meditadores: https://pmc.ncbi.nlm.nih.gov/articles/PMC6508707
- Pantalla de alarma del sistema: https://developer.apple.com/documentation/alarmkit/alarmpresentation
- AlarmKit y sonidos propios: https://developer.apple.com/forums/thread/802620
