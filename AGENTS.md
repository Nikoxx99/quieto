# Quieto

App para iPhone de uso personal de Nicolás: al despertar, una rutina corta y distinta cada día que une posturas de yoga, respiración y meditación, con un camino de nueve niveles.

- Lee `docs/producto.md` antes de construir.
- Una sola luna protagoniza toda la app y se transforma entre pantallas. Cada pantalla declara cómo la quiere con `useLuna` (`src/luna/escena.ts`); los colores y la luz viven en `src/luna/sombreadores.ts`. Dirección visual: blanca, onírica y elegante; al despertar abre en penumbra y se aclara durante la práctica.
- La luna se dibuja al ritmo de la GPU (`src/luna/Lienzo.tsx`): cada cuadro espera al anterior y la resolución baja si el equipo no alcanza. No quites esa espera: `expo-gl` encola los cuadros y en un equipo lento la imagen puede no aparecer.
- Una sola acción principal por pantalla. Durante la práctica nada exige mirar ni leer: los tonos llevan la sesión.
- Las posturas son datos (ángulos de articulaciones en `src/dominio/posturas.ts`), no imágenes. Al agregar una, mírala en la app de los dos lados.
- `src/dominio` son funciones puras con pruebas: rutina, sesión, niveles, alarma y diario. No importa nada de React ni de Expo.
- El reloj de la sesión es el del audio (`src/sonido/motor.ts`). No uses temporizadores de JavaScript para marcar tiempos.
- iOS cierra la app si se dibuja con OpenGL en segundo plano: el lienzo se detiene fuera de primer plano.
- Los datos viven en el teléfono. Sin cuentas ni servidor.
- `pnpm check` corre estilo, tipos y pruebas. `pnpm web` abre la app en el navegador para revisarla; la alarma y los avisos solo existen en iPhone.
- `pnpm tonos` recompone los sonidos y `node scripts/icono.mjs` el icono.
- Publicar: `docs/publicar.md`.
