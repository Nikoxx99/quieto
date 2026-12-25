const TAU = Math.PI * 2, W = 300, HH = 650;
const br = t => { const c = (t % 10) / 10; return c < .4 ? .5 - .5 * Math.cos(Math.PI * c / .4) : .5 + .5 * Math.cos(Math.PI * (c - .4) / .6); };
const ease = x => x * x * (3 - 2 * x);
const T = (x, y, s, z, o = {}) => `<text x="${x}" y="${y}" font-size="${z}" fill="${o.f || '#fff'}" ${o.o ? `opacity="${o.o}"` : ''} font-weight="${o.w || 400}" text-anchor="${o.a || 'middle'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''} ${o.x || ''}>${s}</text>`;
const cycle = (names, t, hold = 5, move = 2.2) => { const n = names.length, u = t / (hold + move), i = Math.floor(u) % n, f = (u - Math.floor(u)) * (hold + move); const n1 = names[f < hold + move / 2 ? i : (i + 1) % n]; return { i, n: n1, p: f < hold ? POSES[names[i]] : mixPose(POSES[names[i]], POSES[names[(i + 1) % n]], ease((f - hold) / move)) }; };
const NIVELES = ['Llegar', 'Quedarse', 'Volver', 'Sostener', 'Domar', 'Calmar', 'Aquietar', 'Unificar', 'Ecuanimidad'];
const FALTAS = [5, 11, 12];
const FICHA = { loto: ['Loto', 'Crece desde la base'], montana: ['Montaña', 'Reparte el peso'], saludo: ['Saludo', 'Estira los costados'], arbol: ['Árbol', 'Mira un punto fijo'], guerrero: ['Guerrero dos', 'Hombros sueltos'], guerreroUno: ['Guerrero uno', 'Hunde el talón de atrás'], triangulo: ['Triángulo', 'Alarga antes de bajar'], perro: ['Perro boca abajo', 'Sube la cadera'], cobra: ['Cobra', 'Abre el pecho'], nino: ['Postura del niño', 'Suelta la frente'], barco: ['Barco', 'Pecho arriba'], puente: ['Puente', 'Empuja con los pies'] };
