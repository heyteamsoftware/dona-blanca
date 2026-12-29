// Muertes de los enemigos, al estilo de las recreativas: graves, cortas y a escalones, como el pixel art. Nada de voces realistas (a petición del autor).
// Se cruzan dos barajas: GRITOS (qué dibujo hace el tono) y GARGANTAS (a qué altura suena según quién muere).
// Cada una: [dibujo, altura al empezar y al acabar (1 = tono propio), fotogramas de 1/60 s, grano de 0 a 1]
// Dibujos: cae (resbala), brinca (sube y cae), sierra (tres caídas seguidas), trino (alterna dos notas), escalera (peldaños)
const GRITOS = [
  ['cae', 3, .5, 20, .3], ['trino', 2.4, .6, 24, .1], ['sierra', 2.6, .6, 27, .2], ['brinca', 1.6, .45, 22, .25], ['escalera', 3, .5, 24, .1],
  ['cae', 2, .4, 15, .6], ['sierra', 3.2, .8, 21, .1], ['trino', 3, .5, 18, .3], ['brinca', 2.2, .5, 27, .1], ['escalera', 2.2, .4, 18, .4],
  ['cae', 3.6, .7, 26, .1], ['trino', 1.8, .4, 28, .4], ['sierra', 2, .4, 24, .5], ['brinca', 2.6, .6, 18, .4], ['escalera', 3.4, .7, 30, .15],
  ['cae', 2.5, .35, 30, .2], ['trino', 3.4, .8, 21, .15], ['sierra', 2.8, .5, 18, .35], ['brinca', 1.4, .35, 26, .5], ['escalera', 2.6, .5, 21, .25]
];
// tono en hercios; onda: anchura del pulso (.5 hueca, .125 nasal); largo: cuánto dura; yelmo: suena más apagado
const GARGANTAS = {
  tropa: [[132, .5], [165, .25], [110, .25], [147, .125], [185, .5], [123, .125], [139, .25], [175, .125], [104, .5], [156, .5]].map(([tono, onda]) => ({ tono, onda, largo: 1 })),
  macero: [{ tono: 70, onda: .25, largo: 1.4, yelmo: true }], lancero: [{ tono: 92, onda: .25, largo: 1.2, yelmo: true }],
  alcaide: [{ tono: 150, onda: .125, largo: 1.9 }], bodeguero: [{ tono: 78, onda: .5, largo: 1.9 }]
};
const DIBUJOS = {
  cae: k => k, brinca: k => k < .25 ? .35 - k * 1.4 : (k - .25) / .75, sierra: k => (k * 3 % 1) * .6 + k * .4,
  trino: (k, i) => k * .75 + (i >> 1) % 2 * .25, escalera: k => Math.floor(k * 6) / 5
};
function muerteRetro(S, o, t, [dibujo, f0, f1, n, grano], G, v) { const c = S.ctx, F = 1 / 60, sale = c.createGain(), b = c.createBiquadFilter(); n = Math.round(n * G.largo); const fin = t + n * F;
  b.type = 'lowpass'; b.frequency.value = G.yelmo ? 1300 : 2400; b.Q.value = .5; sale.gain.value = v; sale.connect(b).connect(o);
  if (!S.pulsos) { S.pulsos = {}; [.5, .25, .125].forEach(a => { const N = 24, re = new Float32Array(N), im = new Float32Array(N); for (let i = 1; i < N; i++) re[i] = 2 * Math.sin(Math.PI * i * a) / (Math.PI * i); S.pulsos[a] = c.createPeriodicWave(re, im); });
    const N = c.sampleRate, z = S.grano = c.createBuffer(1, N, N), d = z.getChannelData(0), paso = Math.round(N / 5500); let q = 1, x = 0; for (let i = 0; i < N; i++) { if (i % paso === 0) { q = (q * 16807) % 2147483647; x = q & 64 ? .7 : -.7; } d[i] = x; } } // ruido de consola: escalones gruesos
  const s = c.createOscillator(), h = c.createOscillator(), r = c.createBufferSource(), e = c.createGain(), hg = c.createGain(), rg = c.createGain(), az = .94 + Math.random() * .12;
  s.setPeriodicWave(S.pulsos[G.onda]); h.type = 'triangle'; hg.gain.value = .8; r.buffer = S.grano; r.loop = true;
  for (let i = 0; i < n; i++) { const k = i / (n - 1), f = G.tono * az * f0 * (f1 / f0) ** DIBUJOS[dibujo](k, i), q = t + i * F, vol = Math.round((k < .35 ? 1 : 1 - (k - .35) / .65) * 12) / 12; // el tono y el volumen cambian a saltos, una vez por fotograma
    s.frequency.setValueAtTime(f, q); h.frequency.setValueAtTime(f / 2, q); r.playbackRate.setValueAtTime(1.3 - k * .9, q); e.gain.setTargetAtTime(vol, q, .0015); rg.gain.setTargetAtTime((i < 3 ? .7 : grano) * vol, q, .0015); }
  s.connect(e); h.connect(hg).connect(e); r.connect(rg).connect(sale); e.connect(sale); e.gain.setTargetAtTime(0, fin, .003); rg.gain.setTargetAtTime(0, fin, .003); e.gain.value = rg.gain.value = 0;
  [s, h, r].forEach(x => { x.start(t); x.stop(fin + .03); });
  S.tono(o, fin - .02, { v: v * .9, f: 120, f2: 42, d: .09, tipo: 'triangle' }); } // y el cuerpo da en el suelo
const Voces = { bolsa: {}, recientes: [],
  // Baraja: no vuelve una carta hasta que salen todas las de su montón
  saca(nombre, n) { let b = this.bolsa[nombre]; if (!b || !b.length) { b = this.bolsa[nombre] = [...Array(n).keys()].sort(() => Math.random() - .5); if (n > 1 && b[n - 1] === this[nombre + '_']) b.reverse(); } return this[nombre + '_'] = b.pop(); },
  garganta(e) { if (e.garganta) return e.garganta; const l = GARGANTAS[e.base] || GARGANTAS.tropa; return e.garganta = l[l.length > 1 ? this.saca('garganta', l.length) : 0]; } }; // dos soldados seguidos nunca tienen la misma voz
Enemigo.prototype.grita = function (muerte) { if (!muerte) return; Sonido.queja_ = [GRITOS[Voces.saca('muerte', GRITOS.length)], Voces.garganta(this)]; son('gritomuerte', this.x); };
SONIDOS.gritomuerte = (S, o, t) => muerteRetro(S, o, t, ...S.queja_, .075);
// Metal contra cuerpo: golpe sordo en la carne, crujido de cota y campanazo corto del hierro. Seis variantes que no se repiten seguidas
const HIERROS = [[610, .13, 1], [840, .1, .85], [470, .18, 1.1], [1040, .08, .8], [720, .15, 1.15], [540, .11, .95]];
SONIDOS.golpe = (S, o, t) => { const [f, d, k] = HIERROS[Voces.saca('hierro', HIERROS.length)], a = .94 + Math.random() * .12; S.tono(o, t, { v: .36, f: 165 * k * a, f2: 48, d: .13 }); S.soplo(o, t, { v: .22, f: 820 * k * a, f2: 300, q: .7, d: .08 }); S.soplo(o, t, { v: .13, f: 4200 * a, q: .8, a: .001, d: .012 }); S.hierro(o, t + .002, .085, f * a, d); S.malla(o, t + .012, .05); };
SONIDOS.golpefuerte = (S, o, t) => { const [f, d, k] = HIERROS[Voces.saca('hierro', HIERROS.length)], a = .94 + Math.random() * .12; S.tono(o, t, { v: .44, f: 145 * k * a, f2: 32, d: .3 }); S.tambor(o, t, .46, 70 * a); S.soplo(o, t, { v: .3, f: 1700 * k, f2: 280, q: .6, d: .13 }); S.soplo(o, t, { v: .18, f: 4600, q: .7, a: .001, d: .018 }); S.hierro(o, t + .002, .13, f * .78 * a, d * 2.1); S.hierro(o, t + .05, .05, f * 1.3, d); S.malla(o, t + .03, .07); };
