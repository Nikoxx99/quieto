// node docs/conceptos/src/armar.mjs → docs/conceptos/index.html
import { readFileSync, writeFileSync } from 'node:fs';
const d = new URL('./', import.meta.url), l = f => readFileSync(new URL(f, d), 'utf8');
let h = l('pagina.html');
for (const [k, f] of [['CUERPO', 'cuerpo.js'], ['TONOS', 'tonos.js'], ['CONCEPTOS', 'conceptos.js']]) h = h.replace(`/*${k}*/`, () => l(f));
writeFileSync(new URL('../index.html', d), h);
console.log((h.length / 1024).toFixed(0) + ' KB');
