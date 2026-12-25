// node docs/conceptos/src/armar.mjs → docs/conceptos/{index,relieve,blanco,luna}.html
import { readFileSync, writeFileSync } from 'node:fs';
const d = new URL('./', import.meta.url), l = f => readFileSync(new URL(f, d), 'utf8');
const base = { CUERPO: 'cuerpo.js', COMUN: 'comun.js', BASE: 'tonos-base.js' };
const relieve = { TITULO: 'Quieto, conceptos en relieve', FUENTES: 'https://fonts.googleapis.com/css2?family=Albert+Sans:wght@300..700&family=Bricolage+Grotesque:wght@400..800&family=Familjen+Grotesk:wght@400..700&family=Lexend:wght@300..700&family=Marcellus&family=Nunito:wght@300..800&family=Outfit:wght@300..600&family=Red+Hat+Display:wght@300..700&family=Urbanist:wght@300..600&family=Young+Serif&display=block' };
const blanco = { TITULO: 'Quieto, conceptos en blanco', FUENTES: 'https://fonts.googleapis.com/css2?family=Bellefair&family=Cormorant:wght@400;500;600&family=Forum&family=Italiana&family=Tenor+Sans&display=block' };
const luna = { TITULO: 'Quieto, tres lunas', FUENTES: 'https://fonts.googleapis.com/css2?family=Forum&display=block' };
for (const [salida, pagina, m, v] of [
  ['index.html', 'pagina.html', { ...base, TONOS: 'tonos.js', CONCEPTOS: 'conceptos.js' }, {}],
  ['relieve.html', 'relieve-pagina.html', { ...base, TONOS: 'relieve-tonos.js', CONCEPTOS: 'relieve-conceptos.js', MOTOR: 'relieve-motor.js' }, relieve],
  ['blanco.html', 'relieve-pagina.html', { ...base, TONOS: ['blanco-instrumentos.js', 'blanco-tonos.js'], CONCEPTOS: ['blanco-comun.js', 'blanco-conceptos.js'], MOTOR: 'relieve-motor.js' }, blanco],
  ['luna.html', 'relieve-pagina.html', { ...base, TONOS: ['blanco-instrumentos.js', 'luna-tonos.js'], CONCEPTOS: ['blanco-comun.js', 'luna-conceptos.js'], MOTOR: 'relieve-motor.js' }, luna],
]) {
  let h = l(pagina);
  for (const [k, x] of Object.entries(v)) h = h.replace(`%${k}%`, () => x);
  for (const [k, f] of Object.entries(m)) h = h.replace(`/*${k}*/`, () => [f].flat().map(l).join('\n'));
  writeFileSync(new URL('../' + salida, d), h);
  console.log(salida, (h.length / 1024).toFixed(0) + ' KB');
}
