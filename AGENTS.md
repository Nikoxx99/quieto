# Quieto

App móvil de uso personal de Nicolás: al despertar, una rutina corta y distinta cada día que une posturas de yoga, respiración y meditación, con un camino de nueve niveles.

- Lee `docs/producto.md` antes de construir. El concepto visual se elige entre `docs/conceptos/index.html` (1 a 10) y `docs/conceptos/relieve.html` (11 a 20, neumorfismo); hasta que esté elegido no se escribe la app.
- Una sola acción por pantalla. Durante la práctica nada exige mirar ni leer: los tonos llevan la sesión.
- Las posturas son datos (ángulos de articulaciones), no imágenes. El dibujo lo pone el tema.
- Los datos viven en el teléfono. Sin cuentas ni servidor.
- Los conceptos se editan en `docs/conceptos/src` y se arman con `node docs/conceptos/src/armar.mjs`.
