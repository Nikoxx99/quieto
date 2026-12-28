// Waits until Apple accepts or rejects an upload. altool reports success before Apple validates the build.
// Usage: node scripts/asc-espera.mjs <build number>

import { appId, listar } from "./asc.mjs";

const numero = process.argv[2];
const limite = Date.now() + 15 * 60_000;

while (Date.now() < limite) {
  const subidas = await listar(`apps/${appId}/buildUploads?limit=200`);
  const estado = subidas.find((s) => s.attributes.cfBundleVersion === numero)?.attributes.state;
  console.log(new Date().toISOString(), estado?.state ?? "not listed yet");
  if (estado?.state === "COMPLETE") process.exit(0);
  if (estado?.state === "FAILED") {
    for (const e of estado.errors) console.log(`::error::${e.code} ${e.description}`);
    process.exit(1);
  }
  await new Promise((listo) => setTimeout(listo, 15_000));
}
console.log("::error::Apple is still processing the build after 15 minutes");
process.exit(1);
