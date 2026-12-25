// node docs/conceptos/src/armar.mjs → docs/conceptos/index.html y docs/conceptos/relieve.html
import { readFileSync, writeFileSync } from 'node:fs';
const d = new URL('./', import.meta.url), l = f => readFileSync(new URL(f, d), 'utf8');
const base = { CUERPO: 'cuerpo.js', COMUN: 'comun.js', BASE: 'tonos-base.js' };
for (const [salida, pagina, m] of [
  ['index.html', 'pagina.html', { ...base, TONOS: 'tonos.js', CONCEPTOS: 'conceptos.js' }],
  ['relieve.html', 'relieve-pagina.html', { ...base, TONOS: 'relieve-tonos.js', CONCEPTOS: 'relieve-conceptos.js', MOTOR: 'relieve-motor.js' }],
]) {
  let h = l(pagina);
  for (const [k, f] of Object.entries(m)) h = h.replace(`/*${k}*/`, () => l(f));
  writeFileSync(new URL('../' + salida, d), h);
  console.log(salida, (h.length / 1024).toFixed(0) + ' KB');
}
