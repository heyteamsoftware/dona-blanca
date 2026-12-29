// Introducción en forma de cómic: viñetas inclinadas que entran de golpe, cartelas, bocadillos y partículas. Las láminas están en img/comic.
// Los textos van en GUION. Las medidas van sobre una página de 160 x 90. Botón de atacar o saltar: página siguiente. Escape, C o B: saltarla entera.
const FRASE = [['Donde un labio pronuncie tu gesta y tu honor,', .28, 2.9], ['que el eco del Cantar', 3.18, 4.36], ['despierte al Campeador.', 4.5, 5.95]]; // [texto, segundo en que empieza y acaba en la voz]
const ORDEN = [['Libera a la dama de Molina,', 7.26, 8.78], ['y yo te daré la victoria en tu tierra.', 9.05, 11.03]];
const TODA = [[0, 0], [160, 0], [160, 90], [0, 90]];

const GUION = [
  async p => { p.son('cartel'); p.cartel('Molina de Aragón', ANNO); await p.ms(3000); },
  // La toma de la villa
  async p => { p.ambiente('guerra'); p.particulas('brasas'); p.vin('toma', TODA, { foco: [50, 45], de: 1.22, a: 1.02 }); await p.ms(700);
    p.cartela('El reino de Castilla y León, al que Doña Blanca creía su aliado…', 5, 6, 70); await p.ms(3300);
    p.vin('asalto', [[72, 0], [160, 0], [160, 90], [48, 90]], { entra: 'der', foco: [52, 50], de: 1.02, a: 1.18 }); p.golpe(); await p.ms(700);
    p.cartela('…ataca por sorpresa e invade la ciudad.', 84, 69, 72); await p.ms(500); p.grito('¡Por Castilla<br>y León!', 135, 14, 60); await p.ms(3300); },
  // Presa en su castillo
  async p => { p.vin('presa', TODA, { foco: [38, 60], de: 1.02, a: 1.2 }); await p.ms(800); p.cartela('Doña Blanca está presa en su propio castillo.', 82, 7, 72); await p.ms(4200); },
  // La invocación
  async p => { p.ambiente('viento'); p.vin('balcon', TODA, { foco: [70, 50], de: 1.16, a: 1.02 }); await p.ms(600);
    p.cartela('Asomada a su balcón, invoca a los héroes de antaño: los que no luchaban por un bando, sino por la libertad.', 5, 6, 66); await p.ms(6200); p.quita('.cartela');
    p.vin('ruego', [[0, 40], [66, 34], [54, 90], [0, 90]], { entra: 'izq', foco: [50, 40], de: 1.02, a: 1.14 }); p.golpe(); await p.ms(450);
    await p.habla('voz_blanca', FRASE, 44, 26, 78, 'invoca', 62); await p.ms(1500); },
  async p => { p.son('luz'); p.fogonazo(500); p.ambiente('luz'); p.particulas('motas'); p.vin('luz', TODA, { foco: [50, 40], de: 1.3, a: 1.02, dura: 6 }); await p.ms(1100); p.cartela('Una luz se abre en el cielo…', 5, 73, 90); await p.ms(3300); await p.blanco(700); },
  // Valencia
  async p => { p.ambiente(null); p.son('cartel'); p.cartel('Valencia', 1094); await p.ms(2800); },
  async p => { p.ambiente('hoguera'); p.particulas('brasas'); p.vin('hoguera', TODA, { foco: [50, 60], de: 1.04, a: 1.2 }); await p.ms(3600);
    p.vin('enpie', [[78, 0], [160, 0], [160, 90], [60, 90]], { entra: 'der', foco: [50, 40], de: 1.02, a: 1.12 }); p.golpe(); await p.ms(500); p.globo('Voy a dar de beber a mi sediento Babieca.', 126, 19, 58, 34); await p.ms(4200); },
  async p => { p.son('vitores'); p.particulas('brasas'); p.vin('vitores', TODA, { entra: 'zoom', foco: [50, 50], de: 1.02, a: 1.16 }); p.golpe(); await p.ms(350);
    p.grito('¡Viva el Campeador!', 40, 17, 70); await p.ms(800); p.son('choque'); p.grito('¡Por mio Cid!', 121, 21, 64); await p.ms(800); p.son('choque'); p.grito('¡Valencia es nuestra!', 80, 78, 70); await p.ms(2600); },
  async p => { p.ambiente('noche'); p.vin('camina', TODA, { foco: [55, 55], de: 1.02, a: 1.18, dura: 7 }); await p.ms(4600); },
  // La voz del cielo
  async p => { p.son('luz'); p.fogonazo(450); p.ambiente('luz'); p.particulas('motas'); p.vin('rayo', TODA, { foco: [50, 55], de: 1.2, a: 1.02 }); await p.ms(1300);
    const fin = p.habla('voz_cielo', [...FRASE, ...ORDEN], 0, 0, 0, 'cielo', null, i => { if (i === 3) { p.vin('asombro', TODA, { entra: 'zoom', foco: [50, 35], de: 1.02, a: 1.14 }); p.golpe(); } }); await fin; await p.ms(1300); p.son('luz'); await p.blanco(900); }
];

const Comic = { turno: null,
  // Empieza la introducción. luego: qué hacer al acabar o al saltarla
  async ver(luego) {
    this.cierra(); const P = this.turno = new Pagina(), acaba = () => { if (this.turno !== P) return; this.cierra(); luego(); };
    const ayuda = Mando.usa ? 'A: seguir · B: saltar la introducción' : clave('X: seguir · Esc: saltar la introducción', 'Toca para seguir');
    UI.mostrar(`<section class="comic"><div class="hojas"></div><canvas width="384" height="216" aria-hidden="true"></canvas><div class="textos" aria-live="polite"></div><i class="flash"></i><span class="ayuda">${ayuda}</span><span class="saltala" role="button">Saltar ▸▸</span></section>`, () => P.sigue(), acaba);
    $('.saltala').onclick = ev => { ev.stopPropagation(); acaba(); }; P.monta();
    for (const pagina of GUION) { P.limpia(); await pagina(P); if (this.turno !== P) return; }
    acaba();
  },
  cierra() { if (this.turno) { this.turno.fin = true; this.turno.calla(); } this.turno = null; },
  carga() { this.lam ||= ['toma', 'asalto', 'presa', 'balcon', 'ruego', 'luz', 'hoguera', 'enpie', 'vitores', 'camina', 'rayo', 'asombro'].map(k => { const i = new Image(); i.src = `img/comic/${k}.png`; return i; }); ['voz_blanca', 'voz_cielo'].forEach(k => Musica.pide(k).catch(() => { })); }
};

// Encoge un cuadrilátero d unidades hacia dentro: así cada viñeta tiene su marco
function encoge(P, d) { const n = P.length, L = P.map((a, i) => { const b = P[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [a[0] - y / l * d, a[1] + x / l * d, x, y]; });
  return L.map((q, i) => { const r = L[(i + n - 1) % n], D = r[2] * q[3] - r[3] * q[2], k = ((q[0] - r[0]) * q[3] - (q[1] - r[1]) * q[2]) / D; return [r[0] + r[2] * k, r[1] + r[3] * k]; }); }

class Pagina {
  constructor() { this.t = 0; this.esperas = []; this.nodos = []; this.granos = []; this.rapido = false; this.fin = false; this.sig = 0; }
  monta() { this.hojas = $('.comic .hojas'); this.textos = $('.comic .textos'); this.g = $('.comic canvas').getContext('2d'); let u = performance.now();
    const paso = t => { if (this.fin) return; const d = Math.min(100, Math.max(0, t - u)); u = t; this.t += d; this.esperas = this.esperas.filter(e => { if (this.t < e.h && !this.rapido) return true; e.ok(); return false; }); this.pinta(d); if (this.compas) this.compas(this.t); requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  // El reloj del cómic se para solo si se cambia de pestaña
  ms(n) { return new Promise(ok => { if (this.fin) return; this.esperas.push({ h: this.t + n, ok }); }); }
  sigue() { this.rapido = true; this.callaVoz(); }
  limpia() { this.rapido = false; [...this.hojas.children].forEach(h => h.classList.add('vieja')); this.textos.innerHTML = ''; this.tipo = null; this.granos = []; this.viejas = true; $('.comic .flash').style.transition = 'none'; $('.comic .flash').style.opacity = 0; }
  son(k) { if (!this.rapido) son(k); }
  golpe() { this.son('vineta'); if (!CALMA) { const c = $('.comic'); c.classList.remove('tiembla'); c.offsetWidth; c.classList.add('tiembla'); } }
  // Viñeta. pts: esquinas en el sentido del reloj; foco: punto de la lámina al que se acerca la cámara; de y a: aumento
  vin(k, pts, { entra = '', foco = [50, 50], de = 1, a = 1.1, dura = 9 } = {}) { if (this.rapido) return; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, toda = pts === TODA;
    const poli = P => 'polygon(' + P.map(([x, y]) => `${((x - x0) / w * 100).toFixed(2)}% ${((y - y0) / h * 100).toFixed(2)}%`).join(',') + ')', v = document.createElement('div'); v.className = 'vin ' + entra; v.style.cssText = `left:${x0 / 1.6}%;top:${y0 / .9}%;width:${w / 1.6}%;height:${h / .9}%;clip-path:${poli(pts)}`;
    v.innerHTML = `<div style="clip-path:${poli(toda ? pts : encoge(pts, 1))}"><img src="img/comic/${k}.png" alt="" style="transform-origin:${foco[0]}% ${foco[1]}%;object-position:${foco[0]}% ${foco[1]}%;--de:${CALMA ? 1 : de};--a:${CALMA ? 1 : a};animation-duration:${dura}s"></div>`;
    if (this.viejas) { const fuera = [...this.hojas.children]; this.viejas = false; const quita = () => fuera.forEach(f => f.remove()); if (toda) setTimeout(quita, 420); else quita(); if (toda && !entra) v.classList.add('funde'); }
    this.hojas.append(v); }
  pon(clase, x, y, ancho, html) { const d = document.createElement('div'); d.className = clase; d.style.cssText = `left:${x / 1.6}%;top:${y / .9}%;${ancho ? `max-width:${ancho / 1.6}%` : ''}`; d.innerHTML = html; if (!this.rapido) this.textos.append(d); return d; }
  cartela(t, x, y, ancho) { return this.pon('cartela', x, y, ancho, t); }
  globo(t, x, y, ancho, cola = 50) { const d = this.pon('bocadillo dicho', x, y, ancho, t); d.style.setProperty('--cola', cola + '%'); return d; }
  grito(t, x, y, ancho) { return this.pon('estallido', x, y, ancho, `<b>${t}</b>`); }
  quita(s) { this.textos.querySelectorAll(s).forEach(n => n.remove()); }
  cartel(lugar, anno) { this.hojas.innerHTML = ''; this.viejas = false; this.textos.innerHTML = cartelHTML(lugar, anno); }
  fogonazo(ms) { if (this.rapido) return; const f = $('.comic .flash'); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; f.style.transition = `opacity ${ms * 2}ms ease-out`; f.style.opacity = 0; }
  async blanco(ms) { if (this.rapido) return; const f = $('.comic .flash'); f.style.transition = `opacity ${ms}ms ease-in`; f.style.opacity = 1; await this.ms(ms + 80); }
  // Frase con voz: se va escribiendo a la vez que suena. alEmpezar(i): aviso al llegar a cada parte
  async habla(voz, partes, x, y, ancho, clase, cola, alEmpezar) { if (this.rapido) return; const b = await Promise.race([Musica.pide(voz).catch(() => null), this.ms(1200)]); if (this.fin || this.rapido) return;
    const d = this.pon((clase === 'cielo' ? '' : 'bocadillo ') + clase, x, y, ancho, partes.map(([t]) => `<span class="parte">${[...t].map(l => `<i>${l}</i>`).join('')}</span>`).join(' ')), P = [...d.querySelectorAll('.parte')]; if (cola) d.style.setProperty('--cola', cola + '%'); if (alEmpezar) P.forEach((p, i) => { if (i >= 3) p.hidden = true; });
    if (b) this.dice(b); const t0 = this.t; let hecho = -1;
    for (;;) { const s = (this.t - t0) / 1000; partes.forEach(([t, a, z], i) => { if (s >= a && hecho < i) { hecho = i; if (alEmpezar) { alEmpezar(i); if (i >= 3) { P.forEach((p, j) => p.hidden = j < 3); d.classList.add('abajo'); } } } const n = Math.ceil(Math.max(0, Math.min(1, (s - a) / (z - a))) * t.length), L = P[i].children; for (let q = 0; q < n; q++) L[q].className = 'v'; }); if (s >= partes[partes.length - 1][2] || this.rapido) return; await this.ms(30); } }
  dice(b) { try { if (!Sonido.ctx) Sonido.arranca(); const c = Sonido.ctx, s = c.createBufferSource(), g = c.createGain(); if (c.state === 'suspended') c.resume(); s.buffer = b; g.gain.value = Sonido.modo === 2 ? 0 : .95; s.connect(g).connect(c.destination); s.start(); this.voz = { s, g }; } catch { } }
  callaVoz() { const v = this.voz; this.voz = null; if (!v) return; try { v.g.gain.setTargetAtTime(0, Sonido.ctx.currentTime, .05); v.s.stop(Sonido.ctx.currentTime + .3); } catch { } }
  calla() { this.callaVoz(); this.ambiente(null); this.esperas = []; }
  // Fondo sonoro de cada escena, hecho al vuelo. Se funde con el anterior
  ambiente(k) { if (this.rapido && k) { this.pendiente = k; } const c = Sonido.ctx, A = this.amb; this.compas = null; if (A) { try { A.g.gain.setTargetAtTime(0, c.currentTime, .25); A.n.forEach(n => n.stop(c.currentTime + 1.4)); } catch { } this.amb = null; } if (!k || !c || Sonido.modo === 2) return;
    const S = Sonido, g = c.createGain(), n = []; g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .3); g.connect(S.sale); g.connect(S.eco); this.amb = { g, n };
    const lecho = (f, v, q = .5, tipo = 'lowpass', onda = 0) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), w = c.createGain(); s.buffer = S.ruido; s.loop = true; b.type = tipo; b.frequency.value = f; b.Q.value = q; w.gain.value = v; if (onda) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = onda; lg.gain.value = v * .5; l.connect(lg).connect(w.gain); l.start(); n.push(l); } s.connect(b).connect(w).connect(g); s.start(0, Math.random()); n.push(s); };
    const nota = (f, v, tipo = 'sine') => { const o = c.createOscillator(), w = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = tipo; o.frequency.value = f; w.gain.value = v; l.frequency.value = .2 + Math.random() * .4; lg.gain.value = v * .35; l.connect(lg).connect(w.gain); o.connect(w).connect(g); o.start(); l.start(); n.push(o, l); };
    const musica = Sonido.modo === 0; let prox = {}; const cada = (id, t, min, azar, f) => { if (t < (prox[id] ?? 0)) return; if (id in prox) f(c.currentTime + .02); prox[id] = t + min + Math.random() * azar; }; const chasca = q => S.soplo(g, q, { v: .03 + Math.random() * .05, f: 1500 + Math.random() * 2200, q: 1.5, a: .001, d: .008 + Math.random() * .02 });
    if (k === 'guerra') { lecho(240, .1, .5, 'lowpass', .5); let i = 0; this.compas = t => { cada('chasca', t, 60, 160, chasca); if (musica) cada('tambor', t, 430, 0, q => { const f = [1, 0, .5, .5, .8, 0, .6, 0][i++ % 8]; if (f) S.tambor(g, q, .34 * f, 62); }); cada('cuerno', t, 3800, 900, q => { if (musica) { S.cuerno(g, q, 98, .1, 1.3); S.cuerno(g, q + .02, 146.8, .06, 1.2); } }); }; }
    if (k === 'viento') { lecho(420, .11, .8, 'bandpass', .23); if (musica) { nota(73.4, .05, 'triangle'); nota(110, .025); } }
    if (k === 'noche') { lecho(620, .035, .7, 'bandpass', .3); lecho(1900, .012, .5, 'bandpass', .7); }
    if (k === 'hoguera') { lecho(330, .07, .5, 'lowpass', 3.1); const M = [293.7, 349.2, 440, 392, 349.2, 329.6, 293.7, 220, 261.6, 293.7, 349.2, 329.6, 293.7, 261.6, 293.7, 0]; let i = 0; this.compas = t => { cada('chasca', t, 40, 170, chasca); if (musica) cada('laud', t, 370, 0, q => { const f = M[i % 16]; if (f) S.laud(g, q, f, .11, .8); if (i % 4 === 0) S.laud(g, q, i % 8 ? 110 : 146.8, .09, 1.2); i++; }); }; }
    if (k === 'luz') { [146.8, 220, 293.7, 370, 440, 587.3, 880].forEach((f, i) => { nota(f, .05 / (1 + i * .45), i < 2 ? 'triangle' : 'sine'); nota(f * 1.004, .035 / (1 + i * .5)); }); this.compas = t => { if (musica) cada('campanilla', t, 260, 420, q => S.tono(g, q, { v: .018, f: [1174.7, 1480, 1760, 2349.3][Math.random() * 4 | 0], d: .9 })); }; } }
  particulas(k) { this.tipo = k; this.granos = []; }
  pinta(d) { const g = this.g; g.clearRect(0, 0, 384, 216); if (!this.tipo || CALMA) return; const bras = this.tipo === 'brasas'; while (this.granos.length < (bras ? 46 : 60)) this.granos.push({ x: Math.random() * 384, y: this.granos.lleno ? (bras ? 218 : -2) : Math.random() * 216, v: 12 + Math.random() * 34, f: Math.random() * 6, s: Math.random() < .3 ? 2 : 1 }); this.granos.lleno = true;
    const s = d / 1000; for (const p of this.granos) { p.y += (bras ? -1.3 : .45) * p.v * s; p.x += Math.sin(this.t / 600 + p.f) * (bras ? 14 : 6) * s; const luz = .5 + .5 * Math.sin(this.t / 170 + p.f * 3); g.fillStyle = bras ? (luz > .6 ? '#ffe08a' : luz > .25 ? '#f58a2c' : '#b5381e') : luz > .5 ? '#fffbe0' : '#f2c14e'; g.globalAlpha = bras ? .9 : .35 + luz * .6; g.fillRect(p.x | 0, p.y | 0, p.s, p.s); } g.globalAlpha = 1; const l = this.granos.lleno; this.granos = this.granos.filter(p => p.y > -4 && p.y < 220); this.granos.lleno = l; }
}
const cartelHTML = (lugar, anno) => `<div class="cartel"><i></i><h2>${lugar}</h2><b>${anno}</b><i></i></div>`;

Object.assign(SONIDOS, {
  vineta: (S, o, t) => { S.soplo(o, t, { v: .2, f: 500, f2: 2600, q: .8, a: .05, d: .07 }); S.tambor(o, t + .1, .36, 58); S.soplo(o, t + .1, { v: .16, f: 900, f2: 200, q: .6, d: .12 }); },
  cartel: (S, o, t) => { S.tambor(o, t, .38, 50); S.tambor(o, t + .42, .3, 50); S.hierro(o, t + .42, .1, 98, 1.6); S.cuerno(o, t + .42, 73.4, .1, 1.5); },
  vitores: (S, o, t) => { S.cuerno(o, t, 146.8, .12, .35); S.cuerno(o, t + .3, 220, .13, .9); S.cuerno(o, t + .32, 293.7, .08, .9); [0, .16, .3].forEach(d => S.tambor(o, t + d, .4, 70)); },
  luz: (S, o, t) => { [293.7, 440, 587.3, 880, 1174.7].forEach((f, i) => S.tono(o, t + i * .07, { v: .07 / (1 + i * .3), f, a: .12, d: 1.6 })); S.soplo(o, t, { v: .1, f: 700, f2: 4200, q: .6, a: .5, d: .5 }); S.tambor(o, t, .35, 48); }
});

// La luz del cielo trae al Cid a Molina. Después, el nivel empieza como siempre, con el grito
Nivel1.prototype.aparece = async function () { const c = this.cid, cartel = $('#cartel'); this.escena = this.gritando = true; c.luz = 0; c.setAlpha(0); c.dir = 1; c.setFlipX(false); this.postura(false); const alto = 230, y = c.y + 4;
  const haz = this.add.image(c.x, y, this.lienzo('hazcielo', 64, alto, g => { for (let x = 0; x < 64; x++) { const k = 1 - Math.abs(x - 31.5) / 32, n = k > .72 ? .95 : k > .5 ? .6 : k > .28 ? .3 : .12; for (let q = 0; q < alto; q++) if (k > .28 || (x + q) % 2) { g.fillStyle = `rgba(255,${k > .5 ? 244 : 214},${k > .72 ? 214 : 130},${n})`; g.fillRect(x, q, 1, 1); } } })).setOrigin(.5, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(c.depth - .05).setScale(.05, 1).setAlpha(0), halo = this.add.image(c.x, y - 22, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(14.1).setScale(.2).setAlpha(0);
  cartel.innerHTML = cartelHTML('Molina de Aragón', ANNO); cartel.className = 'ver'; son('cartel'); await this.espera(1500);
  son('luz'); this.tweens.add({ targets: haz, alpha: 1, scaleX: 1.15, duration: 420, ease: 'Cubic.easeOut' }); this.tweens.add({ targets: halo, alpha: 1, scale: 1.5, duration: 700 }); this.camaraTiembla(); await this.espera(480);
  c.setTintFill(0xe8902c); this.tweens.add({ targets: c, luz: 1, duration: 500 }); for (let i = 0; i < 6; i++) this.time.delayedCall(i * 140, () => this.chispas(c.x + Phaser.Math.Between(-16, 16), c.y - Phaser.Math.Between(4, 50), i % 2 ? 0xf2c14e : 0xfff6d8, 6)); await this.espera(900);
  c.clearTint(); c.luz = undefined; cartel.className = ''; this.tweens.add({ targets: haz, scaleX: .04, alpha: 0, duration: 650, ease: 'Cubic.easeIn', onComplete: () => haz.destroy() }); this.tweens.add({ targets: halo, alpha: 0, duration: 800, onComplete: () => halo.destroy() }); await this.espera(650);
  return this.grito(); };
