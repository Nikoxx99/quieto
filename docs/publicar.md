# Publicar en el iPhone

La app se compila en GitHub Actions, en un equipo macOS, y llega por TestFlight.

1. Sube `version` en `app.config.ts` si cambia lo que ve la persona. El número de compilación se calcula solo.
2. Actions → **iOS TestFlight** → Run workflow, o una etiqueta `app-v*`.
3. TestFlight avisa en el teléfono cuando está lista. Cada compilación vence a los 90 días.

**iOS simulador** (a mano o con una etiqueta `sim-*`) recorre la app y guarda capturas como artefacto. El simulador no permite probar AlarmKit: la alarma se prueba en el teléfono con «Probar alarma».

Secretos del repositorio: `IOS_DIST_P12_BASE64`, `IOS_DIST_P12_PASSWORD`, `IOS_PROFILE_BASE64`, `ASC_API_KEY_P8_BASE64`, `ASC_API_KEY_ID` y `ASC_API_ISSUER_ID`. Variable: `ASC_APP_ID`.

El repositorio es público, así que los equipos de GitHub, incluido macOS, no gastan cupo. También son públicos los registros y artefactos: nunca publiques ahí el IPA firmado ni una clave, y no conectes un runner propio, porque una PR ajena podría ejecutar código en ese equipo.
