// Prints the next free iOS build number (CFBundleVersion): the highest one already sent to App Store Connect,
// rejected uploads included, plus one.

import { appId, listar } from "./asc.mjs";

const [compilaciones, subidas] = await Promise.all([
  listar(`builds?filter[app]=${appId}&fields[builds]=version&limit=200`),
  listar(`apps/${appId}/buildUploads?limit=200`),
]);
const numeros = [
  ...compilaciones.map((c) => Number.parseInt(c.attributes.version, 10)),
  ...subidas.map((s) => Number.parseInt(s.attributes.cfBundleVersion, 10)),
].filter(Number.isFinite);

console.log(Math.max(0, ...numeros) + 1);
