// Ambiente sonoro continuo: viento, río, lluvia, brasas, pájaros, campanas y truenos. Cada zona tiene su mezcla y su eco.
const Ambiental = { capas: null, sig: {},
  arranca() { const S = Sonido, c = S.ctx, sale = c.createGain(); sale.gain.value = 0; sale.connect(S.sale); const capa = (tipo, f, q, ciclo, hondo) => { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); n.buffer = S.ruido; n.loop = true; n.playbackRate.value = .7 + Math.random() * .3; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; l.frequency.value = ciclo; lg.gain.value = hondo; l.connect(lg).connect(b.frequency); n.connect(b).connect(g).connect(sale); n.start(0, Math.random()); l.start(); return g; };
    this.capas = { viento: capa('bandpass', 420, .7, .11, 210), hojas: capa('bandpass', 2600, .6, .17, 700), rio: capa('lowpass', 620, .4, .23, 130), espuma: capa('bandpass', 1500, .5, .31, 350), lluvia: capa('highpass', 2300, .3, .07, 260) }; this.sale = sale; },
  paso(e, tile, amb) { const S = Sonido; if (S.modo === 2 || !S.ctx || S.ctx.state !== 'running') { if (this.sale) this.sale.gain.value = 0; return; } if (!this.capas) this.arranca(); const c = S.ctx, t = c.currentTime; if (t < (this.prox || 0)) return; this.prox = t + .12;
    const w = (a, b, m) => Math.max(0, Math.min(1, (tile - a) / m + 1, (b - tile) / m + 1)), campo = w(0, 70, 12), calle = w(84, 358, 12), rio = Math.max(w(60, 74, 14), w(392, 456, 16)), fin = Math.max(w(456, 482, 10), w(368, 386, 8) * .8), torm = amb.lloviendo ? 1 : 0, pone = (k, v) => this.capas[k].gain.setTargetAtTime(v, t, .7);
    this.sale.gain.setTargetAtTime(e.gritando ? .08 : torm ? .2 : .34, t, .3); // la música manda: el ambiente solo se adivina
    pone('viento', .05 * campo + .016 * calle + .055 * rio + .05 * fin + .07 * torm); pone('hojas', .013 * campo + .003 * calle + .011 * fin); pone('rio', .085 * rio + .03 * torm); pone('espuma', .02 * rio + .012 * torm); pone('lluvia', .045 * torm);
    S.eco.gain.setTargetAtTime(tile < 78 ? .05 : tile > 160 && tile < 184 || tile > 248 && tile < 274 ? .27 : tile < 364 ? .19 : .11, t, .5); // campo abierto, calle estrecha, plazas y puente
    const cada = (k, a, b, f) => { if (t > (this.sig[k] ?? (this.sig[k] = t + a * Math.random()))) { this.sig[k] = t + a + Math.random() * b; f(); } }, lado = r => e.cameras.main.scrollX + 192 + (Math.random() - .5) * r;
    if (!torm && !e.arena) cada('pajaro', campo > .5 || fin > .5 ? 1.6 : 6, campo > .5 ? 4 : 11, () => son('pajaro', lado(420), campo > .5 ? .9 : .5));
    if (amb.fragua && Math.abs(amb.fragua.x - e.cid.x) < 210) cada('brasa', .12, .5, () => son('brasa', amb.fragua.x, .8)); if (amb.fuente && Math.abs(amb.fuente.x - e.cid.x) < 190) cada('fuente', .16, .25, () => son('gorgoteo', amb.fuente.x, .8));
    if (torm && !e.gritando) cada('trueno', 9, 9, () => son('trueno', undefined, .5 + Math.random() * .5));
    const mal = e.cid.vida === 1 && !e.cid.extra && !e.fin; if (mal) cada('latido', .92, 0, () => son('latido')); Musica.filtro(UI.abierto ? 650 : mal ? 2100 : 20000); }
};
// Campana: badajazo y parciales de bronce, con la tercera menor que le da su color. Los dos hilos casi iguales la hacen vibrar
const bronce = (S, o, t, f) => { [[.5, 1, 1.9], [1, .85, 1.5], [1.004, .4, 1.5], [1.19, .55, 1.1], [1.5, .35, .8], [2, .6, .75], [2.52, .22, .45], [3.01, .2, .32], [4.1, .14, .2]].forEach(([k, g, d]) => S.tono(o, t, { v: .11 * g, f: f * k, a: .003, d })); S.soplo(o, t, { v: .07, f: 3100, q: .9, a: .001, d: .02 }); };
// Toque de rebato al entrar en la plaza de San Pedro: las dos campanas a vuelo. Siguen, más flojas, mientras dura la batalla y callan al ganarla
Nivel1.prototype.rebato = function () { if (this.tocando || Partida.hechos.includes('plaza')) return; this.tocando = true; let n = 0; const da = () => { if (Partida.hechos.includes('plaza') || this.fin || this.cid.x < 146 * TAM) { this.tocando = false; return; } if (!this.gritando) son(n % 2 ? 'campanagrande' : 'campana', 2760, n < 14 ? 1 : .42); n++; this.time.delayedCall(n < 14 ? (n % 2 ? 420 : 620) : n % 2 ? 480 : 2600, da); }; Musica.aparta(); da(); };
Object.assign(SONIDOS, {
  pajaro: (S, o, t) => { const b = 2500 + Math.random() * 1700, n = 2 + Math.random() * 4 | 0, tipo = Math.random(); for (let i = 0; i < n; i++) S.tono(o, t + i * (.09 + tipo * .07), { v: .013, f: b * (1 + (i % 2) * .16), f2: b * (tipo > .5 ? 1.35 : .8), a: .012, d: .045 + tipo * .04 }); },
  // Las dos campanas de la espadaña de San Pedro
  campana: (S, o, t) => bronce(S, o, t, 392), campanagrande: (S, o, t) => bronce(S, o, t, 293.7),
  brasa: (S, o, t) => S.soplo(o, t, { v: .02 + Math.random() * .025, f: 1800 + Math.random() * 2600, q: 2, a: .001, d: .012 }),
  gorgoteo: (S, o, t) => { const f = 500 + Math.random() * 700; S.tono(o, t, { v: .012, f, f2: f * 1.6, a: .008, d: .05 }); S.soplo(o, t, { v: .008, f: 2200, q: .6, a: .04, d: .12 }); },
  trueno: (S, o, t) => { S.soplo(o, t, { v: .16, f: 900, f2: 120, q: .5, a: .02, d: .5, tipo: 'lowpass' }); for (let i = 0; i < 5; i++) S.soplo(o, t + .25 + i * .3 + Math.random() * .16, { v: .12 / (1 + i * .5), f: 200, f2: 55, q: .7, a: .1, d: .5, tipo: 'lowpass' }); },
  latido: (S, o, t) => [[0, 1], [.17, .7]].forEach(([d, g]) => S.tono(o, t + d, { v: .17 * g, f: 72, f2: 40, a: .01, d: .11 })),
  // Golpes con tres capas: cuerpo grave, chasquido y metal
  golpe: (S, o, t) => { S.tono(o, t, { v: .34, f: 175, f2: 52, d: .13 }); S.soplo(o, t, { v: .2, f: 950 + Math.random() * 500, f2: 380, q: .7, d: .07 }); S.soplo(o, t, { v: .1, f: 3600, q: .9, a: .001, d: .014 }); S.hierro(o, t + .004, .035, 690 + Math.random() * 180, .12); },
  golpefuerte: (S, o, t) => { S.tono(o, t, { v: .42, f: 150, f2: 34, d: .3 }); S.tambor(o, t, .46, 72); S.soplo(o, t, { v: .3, f: 1900, f2: 300, q: .6, d: .13 }); S.soplo(o, t, { v: .16, f: 4200, q: .7, a: .001, d: .02 }); S.hierro(o, t + .008, .07, 580, .28); },
  ventana: (S, o, t) => { S.tabla(o, t, .13, 230); S.tabla(o, t + .07, .09, 300); S.hierro(o, t + .02, .025, 820, .1); },
  rasga: (S, o, t) => { for (let i = 0; i < 7; i++) S.soplo(o, t + i * .022, { v: .13 + Math.random() * .08, f: 2200 + i * 260, f2: 1500, q: 1.1, a: .002, d: .025 }); S.soplo(o, t + .16, { v: .1, f: 700, f2: 300, q: .6, a: .02, d: .12 }); },
  bandera: (S, o, t) => { [0, .09, .2].forEach((d, i) => S.soplo(o, t + d, { v: .16 - i * .04, f: 700, f2: 1500, q: .6, a: .02, d: .09 })); S.laud(o, t + .1, 293.7, .12, .7); S.laud(o, t + .2, 440, .12, .8); }
});
