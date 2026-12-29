// Introducción en forma de cómic: viñetas inclinadas que entran de golpe, cartelas, bocadillos y partículas. Las láminas están en img/comic.
// Sin voces ni ruidos sueltos (a petición del autor): texto, fondos continuos (fuego, viento, arroyo) y la música de Parzibal Music, cuya última nota cae con la luz blanca del final. Los textos van en GUION. Las medidas van sobre una página de 160 x 90. Botón de atacar o saltar: página siguiente. Escape, C o B: saltarla entera.
const FRASE = [['Donde un labio pronuncie tu gesta y tu honor,', .28, 2.9], ['que el eco del Cantar', 3.18, 4.36], ['despierte al Campeador.', 4.5, 5.95]]; // [texto, segundo en que empieza y acaba de escribirse]
const ORDEN = [['Libera a la dama de Molina,', 7.26, 8.78], ['y yo te daré la victoria en tu tierra.', 9.05, 11.03]];
const TODA = [[0, 0], [160, 0], [160, 90], [0, 90]];

// Páginas de dos viñetas: cada escena ocupa media página y la siguiente entra a su lado
const IZQ = [[0, 0], [88, 0], [73, 90], [0, 90]], DER = [[89, 0], [160, 0], [160, 90], [74, 90]], IZQ2 = [[0, 0], [73, 0], [88, 90], [0, 90]], DER2 = [[74, 0], [160, 0], [160, 90], [89, 90]], deprisa = (L, k) => L.map(([t, a, z]) => [t, a * k, z * k]);
const GUION = [
  async p => { p.cartel('Molina de los Caballeros', ANNO, 'Actualmente, Molina de Aragón'); await p.ms(2600); },
  // La toma de la villa
  async p => { p.ambiente('guerra'); p.particulas('brasas'); p.vin('toma', IZQ, { foco: [50, 45], de: 1.02, a: 1.1 }); await p.ms(300); p.cartela('Castilla, a la que Doña Blanca creía su aliada…', 4, 6, 62); await p.ms(1900);
    p.vin('asalto', DER, { entra: 'der', foco: [52, 50], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(350); p.grito('¡Por Castilla!', 124, 15, 60); await p.ms(350); p.cartela('…invade la villa por sorpresa.', 88, 74, 66); await p.ms(2700); },
  // Presa, invoca a los héroes de antaño
  async p => { p.ambiente('viento'); p.vin('presa', IZQ2, { foco: [38, 60], de: 1.02, a: 1.1 }); await p.ms(300); p.cartela('Presa en su propio castillo…', 4, 6, 60); await p.ms(2200);
    p.vin('balcon', DER2, { entra: 'der', foco: [70, 50], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(350); p.cartela('…invoca a los héroes que no luchaban por un bando, sino por la libertad.', 92, 61, 64); await p.ms(4100); },
  async p => { p.vin('ruego', IZQ, { foco: [50, 40], de: 1.02, a: 1.1 }); await p.ms(250); await p.habla(deprisa(FRASE, .74), 42, 19, 70, 'invoca', 50); await p.ms(150); p.sube(); await p.ms(850);
    p.estalla(); p.ambiente('luz'); p.particulas('motas'); p.vin('luz', DER, { entra: 'der', foco: [50, 40], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(350); p.cartela('Una luz se abre en el cielo…', 88, 75, 66); await p.ms(1900); await p.blanco(500); },
  // Valencia
  async p => { p.ambiente(null); p.cartel('Valencia', 1094, 'Casi doscientos años antes'); await p.ms(2100); },
  async p => { p.ambiente('hoguera'); p.particulas('brasas'); p.vin('hoguera', IZQ2, { foco: [50, 60], de: 1.02, a: 1.1 }); await p.ms(1300);
    p.vin('enpie', DER2, { entra: 'der', foco: [50, 40], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(350); p.globo('Voy a dar de beber a mi sediento Babieca.', 137, 16, 40, 8); await p.ms(2500); },
  async p => { p.particulas('brasas'); p.vin('vitores', IZQ, { foco: [50, 50], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(250); p.grito('¡Viva el Campeador!', 42, 15, 70); await p.ms(650); p.grito('¡Por mio Cid!', 38, 76, 60); await p.ms(1100);
    p.ambiente('noche'); p.vin('camina', DER, { entra: 'der', foco: [55, 55], de: 1.02, a: 1.1 }); await p.ms(1300); p.sube(); await p.ms(850); },
  // La voz del cielo
  async p => { p.estalla(); p.fogonazo(350); p.ambiente('luz'); p.particulas('motas'); p.vin('rayo', IZQ2, { foco: [50, 55], de: 1.02, a: 1.1 }); await p.ms(500);
    await p.habla(deprisa([...FRASE, ...ORDEN], .78), 0, 0, 0, 'cielo', null, i => { if (i === 3) { p.vin('asombro', DER2, { entra: 'der', foco: [50, 35], de: 1.02, a: 1.1 }); p.golpe(); } }); await p.ms(900); await p.blanco(500); },
  // El viaje: la luz lo arranca de su mundo y lo lleva casi dos siglos adelante
  async p => { p.fogonazo(350); p.ambiente('luz'); p.particulas('motas'); p.vin('partida', IZQ, { foco: [45, 45], de: 1.02, a: 1.1 }); await p.ms(300); p.cartela('Una misión sagrada lo arranca de su mundo…', 4, 72, 62); await p.ms(2000);
    p.vin('viaje', DER, { entra: 'der', foco: [50, 50], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(250); p.cartela('…a través del tiempo y del espacio…', 94, 6, 60); await p.annos(1094, ANNO, 2700); p.golpe(); await p.ms(500); },
  // La última nota de la canción cae con la luz blanca del final (herramientas/musica_intro.sh)
  async p => { p.particulas('brasas'); p.vin('umbral', IZQ2, { foco: [50, 40], de: 1.02, a: 1.1 }); await p.ms(1700);
    p.vin('llegada', DER2, { entra: 'der', foco: [70, 55], de: 1.02, a: 1.1 }); p.golpe(); await p.ms(300); p.cartela('…hasta una época que no es la suya.', 92, 72, 62); await p.ms(2760); await p.blanco(900); }
];

const Comic = { turno: null,
  // Empieza la introducción. luego: qué hacer al acabar o al saltarla
  async ver(luego) {
    this.cierra(); const P = this.turno = new Pagina(), acaba = salta => { if (this.turno !== P) return; this.cierra(); if (salta) Musica.callaGloria(); if (salta || (Musica.pos() ?? 99) < 70) Musica.para(.9); luego(); }; // si se ha visto entera, el último acorde se apaga solo mientras aparece el Cid
    const ayuda = Mando.usa ? 'A: seguir · B: saltar la introducción' : clave('X: seguir · Esc: saltar la introducción', 'Toca para seguir');
    UI.mostrar(`<section class="comic"><i class="lados"></i><div class="hojas"></div><canvas width="384" height="216" aria-hidden="true"></canvas><div class="textos" aria-live="polite"></div><i class="flash"></i><span class="ayuda">${ayuda}</span><span class="saltala" role="button">Saltar ▸▸</span></section>`, () => P.sigue(), () => acaba(true)); Musica.toca('intro');
    $('.saltala').onclick = ev => { ev.stopPropagation(); acaba(true); }; P.monta();
    for (const pagina of GUION) { P.limpia(); await pagina(P); if (this.turno !== P) return; }
    acaba();
  },
  cierra() { if (this.turno) { this.turno.fin = true; this.turno.calla(); } this.turno = null; },
  carga() { this.lam ||= ['toma', 'asalto', 'presa', 'balcon', 'ruego', 'luz', 'hoguera', 'enpie', 'vitores', 'camina', 'rayo', 'asombro', 'partida', 'viaje', 'umbral', 'llegada'].map(k => { const i = new Image(); i.src = `img/comic/${k}.png`; return i; }); ['intro', 'gloria'].forEach(k => Musica.pide(k).catch(() => { })); }
};

// Encoge un cuadrilátero d unidades hacia dentro: así cada viñeta tiene su marco
function encoge(P, d) { const n = P.length, L = P.map((a, i) => { const b = P[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [a[0] - y / l * d, a[1] + x / l * d, x, y]; });
  return L.map((q, i) => { const r = L[(i + n - 1) % n], D = r[2] * q[3] - r[3] * q[2], k = ((q[0] - r[0]) * q[3] - (q[1] - r[1]) * q[2]) / D; return [r[0] + r[2] * k, r[1] + r[3] * k]; }); }

class Pagina {
  constructor() { this.t = 0; this.vivas = []; this.esperas = []; this.nodos = []; this.granos = []; this.rapido = false; this.fin = false; this.sig = 0; this.subio = -9e9; }
  monta() { this.hojas = $('.comic .hojas'); this.textos = $('.comic .textos'); this.g = $('.comic canvas').getContext('2d'); if (ladoVisto()) { const l = document.createElement('canvas'); l.width = 128; l.height = 72; l.className = 'lados'; $('.comic .lados').replaceWith(l); this.gl = l.getContext('2d'); } let u = performance.now();
    const paso = t => { if (this.fin) return; const d = Math.min(100, Math.max(0, t - u)); u = t; this.t += d; this.esperas = this.esperas.filter(e => { if (this.t < e.h && !this.rapido) return true; e.ok(); return false; }); this.pinta(d); requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  // El reloj del cómic se para solo si se cambia de pestaña
  ms(n) { return new Promise(ok => { if (this.fin) return; this.esperas.push({ h: this.t + n, ok }); }); }
  sigue() { this.rapido = true; }
  limpia() { this.rapido = false; [...this.hojas.children].forEach(h => h.classList.add('vieja')); this.textos.innerHTML = ''; this.tipo = null; this.granos = []; this.viejas = true; $('.comic .flash').style.transition = 'none'; $('.comic .flash').style.opacity = 0; }
  // El acorde del haz de luz empieza a crecer al final de una página y estalla al pasar a la siguiente. Si se pasa página a mano, entra ya en el estallido
  sube() { if (this.rapido) return; this.subio = this.t; Musica.gloria(); }
  estalla() { if (!(this.t - this.subio < 1100 && this.t - this.subio > 700)) Musica.gloria(Musica.SUBE); this.subio = -9e9; }
  golpe() { if (!CALMA) { const c = $('.comic'); c.classList.remove('tiembla'); c.offsetWidth; c.classList.add('tiembla'); } }
  // Viñeta. pts: esquinas en el sentido del reloj; foco: punto de la lámina al que se acerca la cámara; de y a: aumento
  vin(k, pts, { entra = '', foco = [50, 50], de = 1, a = 1.1, dura = 9 } = {}) { if (this.rapido) return; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, toda = pts === TODA;
    const poli = P => 'polygon(' + P.map(([x, y]) => `${((x - x0) / w * 100).toFixed(2)}% ${((y - y0) / h * 100).toFixed(2)}%`).join(',') + ')', v = document.createElement('div'); v.className = 'vin ' + entra; v.style.cssText = `left:${x0 / 1.6}%;top:${y0 / .9}%;width:${w / 1.6}%;height:${h / .9}%;clip-path:${poli(pts)}`;
    v.innerHTML = `<div style="clip-path:${poli(toda ? pts : encoge(pts, 1))}"><canvas style="transform-origin:${foco[0]}% ${foco[1]}%;object-position:${foco[0]}% ${foco[1]}%;--de:${CALMA ? 1 : de};--a:${CALMA ? 1 : a};animation-duration:${dura}s"></canvas></div>`; { const im = (Comic.lam || []).find(q => q.src.includes('/' + k + '.png')) || Object.assign(new Image(), { src: `img/comic/${k}.png` }), L = new Lamina(k, im), q = v.querySelector('canvas'); L.c.style.cssText = q.style.cssText; q.replaceWith(L.c); this.vivas.push({ L, v, t0: this.t, toda }); }
    if (this.viejas) { const fuera = [...this.hojas.children]; this.viejas = false; const quita = () => fuera.forEach(f => f.remove()); if (toda) setTimeout(quita, 420); else quita(); if (toda && !entra) v.classList.add('funde'); }
    this.hojas.append(v); }
  pon(clase, x, y, ancho, html) { const d = document.createElement('div'); d.className = clase; d.style.cssText = `left:${x / 1.6}%;top:${y / .9}%;${ancho ? `max-width:${ancho / 1.6}%` : ''}`; d.innerHTML = html; if (!this.rapido) this.textos.append(d); return d; }
  cartela(t, x, y, ancho) { return this.pon('cartela', x, y, ancho, t); }
  globo(t, x, y, ancho, cola = 50) { const d = this.pon('bocadillo dicho', x, y, ancho, t); d.style.setProperty('--cola', cola + '%'); return d; }
  grito(t, x, y, ancho) { return this.pon('estallido', x, y, ancho, `<b>${t}</b>`); }
  quita(s) { this.textos.querySelectorAll(s).forEach(n => n.remove()); }
  // Los años pasan volando: arrancan despacio, corren y se frenan al llegar
  async annos(de, a, ms) { if (this.rapido) return; const d = this.pon('annos', 80, 61, 0, `<b>${de}</b>`), b = d.firstElementChild, t0 = this.t; for (;;) { const k = Math.min(1, (this.t - t0) / ms), q = k * k * (3 - 2 * k); b.textContent = Math.round(de + (a - de) * q); d.style.setProperty('--v', (1 - Math.abs(2 * k - 1)).toFixed(2)); if (k === 1 || this.rapido) { b.textContent = a; d.classList.add('para'); return; } await this.ms(30); } }
  cartel(lugar, anno, sub) { this.hojas.innerHTML = ''; this.viejas = false; this.textos.innerHTML = cartelHTML(lugar, anno, sub); }
  fogonazo(ms) { if (this.rapido) return; const f = $('.comic .flash'); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; f.style.transition = `opacity ${ms * 2}ms ease-out`; f.style.opacity = 0; }
  async blanco(ms) { if (this.rapido) return; const f = $('.comic .flash'); f.style.transition = `opacity ${ms}ms ease-in`; f.style.opacity = 1; await this.ms(ms + 80); }
  // Frase que se va escribiendo. alEmpezar(i): aviso al llegar a cada parte
  async habla(partes, x, y, ancho, clase, cola, alEmpezar) { if (this.rapido) return;
    const d = this.pon((clase === 'cielo' ? '' : 'bocadillo ') + clase, x, y, ancho, partes.map(([t]) => `<span class="parte">${[...t].map(l => `<i>${l}</i>`).join('')}</span>`).join(' ')), P = [...d.querySelectorAll('.parte')]; if (cola) d.style.setProperty('--cola', cola + '%'); if (alEmpezar) P.forEach((p, i) => { if (i >= 3) p.hidden = true; });
    const t0 = this.t; let hecho = -1;
    for (;;) { const s = (this.t - t0) / 1000; partes.forEach(([t, a, z], i) => { if (s >= a && hecho < i) { hecho = i; if (alEmpezar) { alEmpezar(i); if (i >= 3) { P.forEach((p, j) => p.hidden = j < 3); d.classList.add('abajo'); } } } const n = Math.ceil(Math.max(0, Math.min(1, (s - a) / (z - a))) * t.length), L = P[i].children; for (let q = 0; q < n; q++) L[q].className = 'v'; }); if (s >= partes[partes.length - 1][2] || this.rapido) return; await this.ms(30); } }
  calla() { this.ambiente(null); this.esperas = []; }
  // Fondo sonoro de cada escena, hecho al vuelo. Se funde con el anterior
  ambiente(k) { const c = Sonido.ctx, A = this.amb; if (A) { try { A.g.gain.setTargetAtTime(0, c.currentTime, .25); A.n.forEach(n => n.stop(c.currentTime + 1.4)); } catch { } this.amb = null; } if (!k || !c || Sonido.modo === 2) return;
    const S = Sonido, g = c.createGain(), n = []; g.gain.value = 0; g.gain.setTargetAtTime(.5, c.currentTime, .3); g.connect(S.sale); g.connect(S.eco); this.amb = { g, n };
    // Cada capa es ruido largo filtrado cuyo volumen y color cambian al azar, sin compás: con un vaivén regular sonaba como un tren. calma: segundos entre cambios
    if (!S.aire) { const N = c.sampleRate * 14, b = S.aire = c.createBuffer(1, N, c.sampleRate), d = b.getChannelData(0), F = c.sampleRate * 1.5 | 0; let a = 0, e = 0, m = 0; for (let i = 0; i < N; i++) { const w = Math.random() * 2 - 1; a = .997 * a + .03 * w; e = .96 * e + .12 * w; m = .7 * m + .2 * w; d[i] = (a * 1.6 + e + m) * .55; } for (let i = 0; i < F; i++) { const q = i / F; d[i] = d[i] * Math.sqrt(q) + d[N - F + i] * Math.sqrt(1 - q); } S.aireFin = (N - F) / c.sampleRate; } // ruido rosado, con el final fundido en el principio
    const azar = (p, v, dv, calma) => { let t = c.currentTime; p.setValueAtTime(v, t); for (let i = 0; i < 70; i++) { t += calma * (.4 + Math.random() * 1.3); p.linearRampToValueAtTime(v * (1 + (Math.random() * 2 - 1) * dv), t); } };
    const lecho = (f, v, q, tipo, calma, dv = .4) => { const s = c.createBufferSource(), h = c.createBiquadFilter(), b = c.createBiquadFilter(), w = c.createGain(); s.buffer = S.aire; s.loop = true; s.loopEnd = S.aireFin; s.playbackRate.value = .85 + Math.random() * .3; h.type = 'highpass'; h.frequency.value = 110; b.type = tipo; b.Q.value = q; azar(b.frequency, f, dv * .6, calma * 1.4); azar(w.gain, v, dv, calma); s.connect(h).connect(b).connect(w).connect(g); s.start(0, Math.random() * S.aireFin); n.push(s); };
    if (k === 'guerra') { lecho(520, .11, .3, 'lowpass', 1.6, .3); lecho(1100, .03, .4, 'bandpass', .9, .5); } // el incendio, a lo lejos
    if (k === 'viento') { lecho(430, .25, 1.1, 'bandpass', 2.4, .55); lecho(1000, .05, .8, 'bandpass', 3.1, .6); }
    if (k === 'noche') { lecho(480, .07, .8, 'bandpass', 3, .4); lecho(1700, .05, .4, 'bandpass', 1.8, .25); } // brisa y arroyo
    if (k === 'hoguera') { lecho(600, .1, .3, 'lowpass', 1.1, .3); lecho(1400, .035, .4, 'bandpass', .7, .5); }
    if (k === 'luz') { lecho(700, .16, .6, 'bandpass', 2.6, .4); lecho(2600, .03, .5, 'bandpass', 2.2, .5); } }
  particulas(k) { this.tipo = k; this.granos = []; }
  pinta(d) { this.par = !this.par; if (this.par) { this.vivas = this.vivas.filter(q => q.v.isConnected); this.vivas.forEach(q => q.L.pinta((this.t - q.t0) / 1000)); if (this.gl) { const q = this.vivas.at(-1); /* a los lados, la misma escena en penumbra */ if (q) { this.gl.globalAlpha = .25; this.gl.drawImage(q.L.c, 0, 0, 128, 72); } else this.gl.clearRect(0, 0, 128, 72); } } /* a la mitad de cuadros: sobra, y cuesta menos en el móvil */ const g = this.g; g.clearRect(0, 0, 384, 216); if (!this.tipo || CALMA) return; const bras = this.tipo === 'brasas'; while (this.granos.length < (bras ? 46 : 60)) this.granos.push({ x: Math.random() * 384, y: this.granos.lleno ? (bras ? 218 : -2) : Math.random() * 216, v: 12 + Math.random() * 34, f: Math.random() * 6, s: Math.random() < .3 ? 2 : 1 }); this.granos.lleno = true;
    const s = d / 1000; for (const p of this.granos) { p.y += (bras ? -1.3 : .45) * p.v * s; p.x += Math.sin(this.t / 600 + p.f) * (bras ? 14 : 6) * s; const luz = .5 + .5 * Math.sin(this.t / 170 + p.f * 3); g.fillStyle = bras ? (luz > .6 ? '#ffe08a' : luz > .25 ? '#f58a2c' : '#b5381e') : luz > .5 ? '#fffbe0' : '#f2c14e'; g.globalAlpha = bras ? .9 : .35 + luz * .6; g.fillRect(p.x | 0, p.y | 0, p.s, p.s); } g.globalAlpha = 1; const l = this.granos.lleno; this.granos = this.granos.filter(p => p.y > -4 && p.y < 220); this.granos.lleno = l; }
}
const cartelHTML = (lugar, anno, sub) => `<div class="cartel"><i></i><h2>${lugar}</h2><b>${anno}</b>${sub ? `<small>${sub}</small>` : ''}<i></i></div>`;

Object.assign(SONIDOS, {
  cartel: (S, o, t) => { [0, .42].forEach((d, i) => { S.tambor(o, t + d, .38 - i * .06, 50); S.soplo(o, t + d, { v: .14, f: 600, f2: 120, q: .6, d: .2, tipo: 'lowpass' }); }); }, // dos golpes secos
});

// La luz del cielo trae al Cid a Molina. Después, el nivel empieza como siempre, con el grito
Nivel1.prototype.aparece = async function () { const c = this.cid, cartel = $('#cartel'); this.escena = this.gritando = true; c.luz = 0; c.setAlpha(0); c.dir = 1; c.setFlipX(false); this.postura(false); const alto = 230, y = c.y + 4;
  const haz = this.add.image(c.x, y, this.lienzo('hazcielo', 64, alto, g => { for (let x = 0; x < 64; x++) { const k = 1 - Math.abs(x - 31.5) / 32, n = k > .72 ? .95 : k > .5 ? .6 : k > .28 ? .3 : .12; for (let q = 0; q < alto; q++) if (k > .28 || (x + q) % 2) { g.fillStyle = `rgba(255,${k > .5 ? 244 : 214},${k > .72 ? 214 : 130},${n})`; g.fillRect(x, q, 1, 1); } } })).setOrigin(.5, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(c.depth - .05).setScale(.05, 1).setAlpha(0), halo = this.add.image(c.x, y - 22, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(14.1).setScale(.2).setAlpha(0);
  cartel.innerHTML = cartelHTML('Molina de los Caballeros', ANNO, 'Actualmente, Molina de Aragón'); cartel.className = 'ver'; son('cartel'); await this.espera(650); Musica.gloria(0, 3.9); await this.espera(850);
  this.tweens.add({ targets: haz, alpha: 1, scaleX: 1.15, duration: 420, ease: 'Cubic.easeOut' }); this.tweens.add({ targets: halo, alpha: 1, scale: 1.5, duration: 700 }); this.camaraTiembla(); await this.espera(480);
  c.setTintFill(0xe8902c); this.tweens.add({ targets: c, luz: 1, duration: 500 }); for (let i = 0; i < 6; i++) this.time.delayedCall(i * 140, () => this.chispas(c.x + Phaser.Math.Between(-16, 16), c.y - Phaser.Math.Between(4, 50), i % 2 ? 0xf2c14e : 0xfff6d8, 6)); await this.espera(900);
  c.clearTint(); c.luz = undefined; cartel.className = ''; this.tweens.add({ targets: haz, scaleX: .04, alpha: 0, duration: 650, ease: 'Cubic.easeIn', onComplete: () => haz.destroy() }); this.tweens.add({ targets: halo, alpha: 0, duration: 800, onComplete: () => halo.destroy() }); await this.espera(650);
  return this.grito(); };
