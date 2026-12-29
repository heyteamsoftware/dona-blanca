// Sonidos del juego, hechos al vuelo: sin ficheros. Timbres de madera, hierro, barro y laúd; nada de pitidos.
// son(tipo) suena centrado; son(tipo, x) suena donde ocurre: más flojo y hacia un lado según la distancia a la cámara.
const Sonido = { ctx: null, sale: null, eco: null, modo: 0, /* 0 todo, 1 sin música, 2 silencio */ ultimo: {},
  arranca(ctx) { // ctx se puede pasar desde fuera para medir los sonidos sin altavoces
    this.ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const c = this.ctx, comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.sale = c.createGain(); this.sale.gain.value = 1.6; this.sale.connect(comp).connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } this.ruido = n;
    const L = c.sampleRate * .7 | 0, r = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; q[i] = (s / 1073741823.5 - 1) * (1 - i / L) ** 3.2; } } // eco corto de calle de piedra
    const v = c.createConvolver(); v.buffer = r; this.eco = c.createGain(); this.eco.gain.value = .16; this.eco.connect(v).connect(this.sale); },
  // Piezas básicas. o = nodo de salida, t = segundo en que empieza
  env(o, t, v, ataque, cae) { const g = this.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + ataque + cae); g.connect(o); return g; },
  soplo(o, t, { v = .2, f = 1000, f2 = f, q = 1, a = .003, d = .08, tipo = 'bandpass' }) { d *= 1.5; v *= 2.6; /* el filtro se come mucha energía */ const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = this.ruido; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + a + d); s.connect(b).connect(this.env(o, t, v, a, d)); s.start(t, Math.random() * .8); s.stop(t + a + d + .02); },
  tono(o, t, { v = .2, f = 220, f2 = f, a = .003, d = .15, tipo = 'sine', corte }) { const c = this.ctx, s = c.createOscillator(); s.type = tipo; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f2, t + a + d); let e = this.env(o, t, v, a, d); if (corte) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = corte; b.connect(e); e = b; } s.connect(e); s.start(t); s.stop(t + a + d + .02); },
  hierro(o, t, v = .12, f = 520, d = .35) { [1, 2.17, 3.41, 4.93, 6.7].forEach((k, i) => this.tono(o, t, { v: v / (1 + i * .8), f: f * k, d: d / (1 + i * .35) })); this.soplo(o, t, { v: v * .9, f: 4200, q: .8, d: .03 }); },
  malla(o, t, v = .03) { for (let i = 0; i < 3; i++) this.soplo(o, t + i * .018 + Math.random() * .01, { v, f: 5200 + Math.random() * 1800, q: 5, d: .025 }); }, // tintineo de la cota
  laud(o, t, f, v = .14, d = .7) { v *= .6; [[1, 1, 'triangle'], [2, .4, 'sine'], [3, .22, 'sine'], [4.02, .1, 'sine']].forEach(([k, g, tipo]) => this.tono(o, t, { v: v * g, f: f * k, d: d / k ** .6, tipo })); this.soplo(o, t, { v: v * .25, f: 2600, d: .012 }); },
  cuerno(o, t, f, v = .12, d = .7) { v *= .7; [1, 1.006].forEach(k => this.tono(o, t, { v: v * .6, f: f * k * .97, f2: f * k, a: .09, d, tipo: 'sawtooth', corte: f * 4 })); },
  tambor(o, t, v = .4, f = 95) { v *= .85; this.tono(o, t, { v, f: f * 1.5, f2: f * .6, d: .24 }); this.soplo(o, t, { v: v * .25, f: 420, d: .05 }); },
  barro(o, t, v = .12, n = 5) { for (let i = 0; i < n; i++) this.tono(o, t + i * .022 + Math.random() * .012, { v: v / (1 + i * .3), f: 1300 + Math.random() * 1700, d: .05 + Math.random() * .05 }); this.soplo(o, t, { v: v * 1.3, f: 2400, q: .7, d: .09 }); },
  tabla(o, t, v = .2, f = 190) { v *= 1.5; this.tono(o, t, { v, f: f * 1.25, f2: f, d: .07, tipo: 'triangle' }); this.tono(o, t, { v: v * .5, f: f * 2.7, d: .035 }); this.soplo(o, t, { v: v * .35, f: 900, d: .025 }); },
  garganta(o, t, v, f, f2, d) { this.tono(o, t, { v, f, f2, a: .012, d, tipo: 'sawtooth', corte: 820 }); this.soplo(o, t, { v: v * .35, f: 1100, q: 2, d: d * .8 }); }
};
// Voz: cuerda (sierra) por tres resonancias de vocal. g = [consonante, vocal inicial, vocal final, tono inicial, cima, final, segundos, aspereza]
const VOCALES = { a: [740, 1150, 2500], e: [520, 1800, 2500], i: [310, 2150, 2900], o: [540, 860, 2400], u: [340, 800, 2250] };
function voz(S, o, t, [con, v0, v1, f0, f1, f2, d, asp], v, k) { const c = S.ctx, m = c.createGain(), s = c.createOscillator(), n = c.createBufferSource(), ng = c.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f0 * k, t); s.frequency.linearRampToValueAtTime(f1 * k, t + d * .25); s.frequency.exponentialRampToValueAtTime(f2 * k, t + d);
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 34 + asp * 38; lg.gain.value = f1 * k * .12 * asp; lfo.connect(lg).connect(s.frequency); n.buffer = S.ruido; n.loop = true; ng.gain.value = .12 + asp * .22; n.connect(ng); // la aspereza raja la voz
  const A = VOCALES[v0], B = VOCALES[v1], r = .92 + k * .08; [1, .62, .28].forEach((g, i) => { const b = c.createBiquadFilter(), q = c.createGain(); b.type = 'bandpass'; b.Q.value = [5, 8, 9][i]; b.frequency.setValueAtTime(A[i] * r, t); b.frequency.linearRampToValueAtTime(B[i] * r, t + d * .8); q.gain.value = g * 3.1; s.connect(b); ng.connect(b); b.connect(q).connect(m); });
  m.gain.setValueAtTime(.0001, t); m.gain.linearRampToValueAtTime(v, t + (con === 'g' ? .008 : con === 'h' ? .05 : .022)); m.gain.setValueAtTime(v, t + d * .45); m.gain.exponentialRampToValueAtTime(.0001, t + d + .05); m.connect(o); if (con === 'g') S.soplo(o, t, { v: v * .4, f: 1500, q: 1.2, d: .02 }); if (con === 'h') S.soplo(o, t - .004, { v: v * .22, f: 1300, q: .8, a: .02, d: .06 });
  [s, n, lfo].forEach(x => { x.start(t); x.stop(t + d + .08); }); }
// Pisadas: bota de cuero, apagada y sin notas ni chasquidos. Cada paso son dos roces blandos, talón y punta, y varía de grano, tiempo y fuerza.
// k: tono de este paso; r: azar entre 0 y 1; pie: 0 o 1, porque los dos pies no suenan igual
const bota = (S, o, t, k, r, pie, v, f, punta = .4) => { const h = .05 + r * .02; S.soplo(o, t, { v: v * (pie ? .82 : 1), f: f * k * (pie ? .9 : 1), f2: f * .45, q: .5, a: .009, d: .045, tipo: 'lowpass' }); S.soplo(o, t + h, { v: v * punta * (.6 + r * .6), f: f * 1.7 * k, f2: f * .8, q: .5, a: .014, d: .04, tipo: 'lowpass' }); };
const PISADAS = {
  hierba: (S, o, t, k, r, pie) => { bota(S, o, t, k, r, pie, .075, 300, .3); S.soplo(o, t + .012, { v: .016 + r * .012, f: 1500 * k, f2: 800, q: .6, a: .03, d: .07 }); },
  piedra: (S, o, t, k, r, pie) => { bota(S, o, t, k, r, pie, .1, 420); if (r > .55) S.soplo(o, t + .03, { v: .012 + r * .01, f: 1900 * k, f2: 1200, q: .7, a: .012, d: .04 }); }, // arenilla, solo a veces
  puente: (S, o, t, k, r, pie) => { bota(S, o, t, k, r, pie, .1, 340); S.soplo(o, t + .006, { v: .06, f: 150 * k, f2: 95, q: 1.6, a: .012, d: .1 }); }, // hueco por los arcos
  madera: (S, o, t, k, r, pie) => { bota(S, o, t, k, r, pie, .08, 380); S.soplo(o, t, { v: .09, f: (pie ? 205 : 240) * k, f2: 170, q: 3, a: .006, d: .05 }); },
  tela: (S, o, t, k, r, pie) => bota(S, o, t, k, r, pie, .08, 260, .5),
  teja: (S, o, t, k, r, pie) => { bota(S, o, t, k, r, pie, .075, 480); S.soplo(o, t + .01, { v: .026, f: (820 + r * 260) * k, q: 3.5, a: .005, d: .035 }); }
};
const SONIDOS = {
  salto: (S, o, t) => { S.soplo(o, t, { v: .11, f: 480, f2: 1300, q: .9, a: .03, d: .12 }); S.malla(o, t + .02); },
  tajo: (S, o, t) => S.soplo(o, t, { v: .24, f: 580 + Math.random() * 260, f2: 2500 + Math.random() * 1100, q: 1.6, a: .035, d: .11 }),
  estocada: (S, o, t) => { S.soplo(o, t, { v: .2, f: 1800, f2: 4200, q: 1.8, a: .03, d: .07 }); S.hierro(o, t + .01, .018, 1500, .12); },
  empuje: (S, o, t) => S.soplo(o, t, { v: .22, f: 380, f2: 900, q: .8, a: .04, d: .1 }),
  golpe: (S, o, t) => { S.tono(o, t, { v: .3, f: 170, f2: 60, d: .11 }); S.soplo(o, t, { v: .22, f: 1300, f2: 500, q: .8, d: .07 }); S.hierro(o, t, .05, 760, .12); },
  bloqueo: (S, o, t) => { S.hierro(o, t, .17, 430 + Math.random() * 60, .42); S.tabla(o, t, .16, 150); },
  dano: (S, o, t) => { S.garganta(o, t, .2, 175, 105, .2); S.tono(o, t, { v: .22, f: 130, f2: 55, d: .12 }); S.malla(o, t + .03, .04); },
  aviso: (S, o, t) => { S.tono(o, t, { v: .05, f: 2350, d: .16 }); S.tono(o, t, { v: .035, f: 3720, d: .11 }); }, // brillo de acero
  rojo: (S, o, t) => S.cuerno(o, t, 146, .13, .28),
  arenga: (S, o, t) => { const k = S.tono_voz || 1; voz(S, o, t, ['', 'i', 'a', 190, 235, 200, .17, .3], .1, k); voz(S, o, t + .2, ['g', 'a', 'i', 215, 265, 220, .2, .35], .11, k); voz(S, o, t + .43, ['', 'i', 'a', 240, 275, 150, .34, .45], .12, k); },
  esfuerzo: (S, o, t) => voz(S, o, t, ['h', 'a', 'a', 165, 235, 130, .34, .45], .15, .92),
  golpefuerte: (S, o, t) => { S.tambor(o, t, .5, 74); S.tono(o, t, { v: .34, f: 190, f2: 48, d: .18 }); S.soplo(o, t, { v: .3, f: 1700, f2: 380, q: .7, d: .12 }); S.hierro(o, t + .008, .08, 610, .22); },
  choque: (S, o, t) => { S.hierro(o, t, .2, 640, .5); S.hierro(o, t + .012, .15, 905, .65); S.soplo(o, t, { v: .16, f: 6200, q: .7, d: .05 }); S.soplo(o, t + .06, { v: .06, f: 3800, f2: 6800, q: 4, a: .04, d: .16 }); }, // las hojas resbalan
  caida: (S, o, t) => { S.tambor(o, t, .34, 70); S.tabla(o, t + .02, .12, 120); [.03, .1, .16].forEach(d => S.malla(o, t + d, .055)); },
  carga: (S, o, t) => { S.tono(o, t, { v: .05, f: 180, f2: 260, a: .08, d: .16, tipo: 'triangle' }); S.soplo(o, t, { v: .045, f: 1400, f2: 2600, q: 2.5, a: .08, d: .14 }); },
  cargada: (S, o, t) => { [880, 1318.5, 1760].forEach((f, i) => S.tono(o, t + i * .02, { v: .05, f, d: .4 })); S.hierro(o, t, .05, 1200, .3); },
  tajofuerte: (S, o, t) => { S.soplo(o, t, { v: .34, f: 420, f2: 3600, q: 1.1, a: .05, d: .2 }); S.soplo(o, t + .05, { v: .18, f: 2400, f2: 700, q: .9, a: .02, d: .24 }); S.tono(o, t + .03, { v: .12, f: 330, f2: 90, d: .22, tipo: 'triangle' }); },
  muerte: (S, o, t) => { S.garganta(o, t, .17, 160, 80, .34); S.tambor(o, t + .16, .24, 80); S.malla(o, t + .18, .06); S.malla(o, t + .25, .045); },
  caido: (S, o, t) => { S.garganta(o, t, .2, 190, 70, .55); [[0, 220], [.32, 174.6], [.66, 146.8]].forEach(([d, f]) => S.laud(o, t + .35 + d, f, .14, 1)); S.tambor(o, t + .3, .32, 62); },
  vencejefe: (S, o, t) => { S.garganta(o, t, .2, 140, 60, .5); S.tambor(o, t, .4, 70); [[.35, 146.8], [.5, 220], [.65, 293.7], [.85, 440]].forEach(([d, f]) => S.laud(o, t + d, f, .15, .9)); S.cuerno(o, t + .85, 293.7, .08, .8); },
  ballesta: (S, o, t) => { S.tono(o, t, { v: .2, f: 210, f2: 120, d: .09, tipo: 'triangle' }); S.tabla(o, t, .15, 260); S.soplo(o, t + .015, { v: .1, f: 2600, f2: 1200, q: 2, d: .13 }); },
  honda: (S, o, t) => [0, .11, .2].forEach((d, i) => S.soplo(o, t + d, { v: .08 + i * .04, f: 420, f2: 950 + i * 250, q: 2, a: .03, d: .07 })),
  piedra: (S, o, t) => { S.tono(o, t, { v: .16, f: 330, f2: 170, d: .04 }); S.soplo(o, t, { v: .13, f: 1500, d: .03 }); },
  jarra: (S, o, t) => { S.barro(o, t, .15, 8); S.tono(o, t, { v: .12, f: 420, f2: 230, d: .05 }); S.soplo(o, t + .04, { v: .08, f: 800, d: .14 }); },
  maza: (S, o, t) => { S.tambor(o, t, .5, 62); S.soplo(o, t, { v: .22, f: 700, f2: 250, d: .2 }); S.hierro(o, t, .06, 260, .2); },
  tonel: (S, o, t) => S.tabla(o, t, .24, 105), tonelroto: (S, o, t) => { [0, .025, .06].forEach((d, i) => S.tabla(o, t + d, .22, 230 - i * 45)); S.soplo(o, t + .05, { v: .16, f: 900, f2: 380, q: .7, a: .02, d: .3 }); },
  corazon: (S, o, t) => [[0, 293.7], [.1, 440]].forEach(([d, f]) => S.laud(o, t + d, f, .15, .55)),
  verso: (S, o, t) => { S.soplo(o, t, { v: .08, f: 3000, f2: 5200, q: .8, a: .05, d: .12 }); [293.7, 349.2, 440, 587.3].forEach((f, i) => S.laud(o, t + .06 + i * .085, f, .13, .8)); }, // pergamino y arpegio
  pergamino: (S, o, t) => { [0, .07, .16, .24, .33].forEach((d, i) => S.soplo(o, t + d, { v: .07 + (i % 2) * .03, f: 2600 + i * 380, f2: 3900, q: .9, a: .03, d: .05 })); S.tabla(o, t + .5, .1, 210); },
  pagina: (S, o, t) => { S.soplo(o, t, { v: .09, f: 1500, f2: 4200, q: .8, a: .07, d: .1 }); S.soplo(o, t + .16, { v: .06, f: 3200, f2: 1400, q: .9, a: .02, d: .06 }); },
  pluma: (S, o, t) => { for (let i = 0; i < 11; i++) S.soplo(o, t + .35 + i * .13 + Math.random() * .04, { v: .045, f: 3600 + Math.random() * 1600, f2: 2600, q: 3, a: .02, d: .045 }); },
  trago: (S, o, t) => { S.tono(o, t, { v: .16, f: 210, f2: 390, a: .02, d: .07 }); S.soplo(o, t, { v: .05, f: 700, f2: 1200, q: 3, d: .07 }); },
  agua: (S, o, t) => { S.soplo(o, t, { v: .28, f: 1100, f2: 420, q: .6, a: .01, d: .42 }); [.06, .13, .21].forEach(d => S.tono(o, t + d, { v: .05, f: 500 + Math.random() * 500, f2: 1100, d: .05 })); },
  oleada: (S, o, t) => { S.tambor(o, t, .36, 85); S.tambor(o, t + .2, .3, 85); S.cuerno(o, t + .05, 196, .11, .55); },
  mirada: (S, o, t) => { [622, 659, 932].forEach(f => S.tono(o, t, { v: .05, f, f2: f * 1.03, a: .08, d: .5, tipo: 'triangle' })); S.soplo(o, t, { v: .07, f: 5200, q: 2, a: .1, d: .45 }); },
  barrera: (S, o, t) => { S.tono(o, t, { v: .06, f: 180, f2: 300, a: .1, d: .5, tipo: 'sawtooth', corte: 700 }); [.55, .7, .8].forEach((d, i) => S.tabla(o, t + d, .22 / (i + 1), 130)); for (let i = 0; i < 6; i++) S.malla(o, t + i * .08, .05); },
  laud: (S, o, t) => S.laud(o, t, 220, .12, .5),
  cancion: (S, o, t) => [[0, 293.7], [.22, 349.2], [.44, 440], [.66, 392], [.88, 349.2], [1.1, 329.6], [1.32, 293.7], [1.32, 146.8]].forEach(([d, f]) => S.laud(o, t + d, f, .12, 1)) // frase breve, de aire antiguo, para el cierre
};
const escenaViva = () => juego.scene.getScene(Partida.escena || 'nivel1'); // la fase que se está jugando
function son(tipo, x, v = 1) {
  try { if (Musica.pausada || Sonido.modo === 2) return; if (!Sonido.ctx) Sonido.arranca(); const S = Sonido, c = S.ctx; if (c.state === 'suspended') c.resume(); const t = c.currentTime + .005; if (t - (S.ultimo[tipo] ?? -9) < .035) return; if ((tipo === 'grito' || tipo === 'arenga') && S.vozViva && S.vozViva.muerte && t < S.vozViva.fin - .35) return;
    let pan = 0; if (x !== undefined) { const e = escenaViva(), d = (x - e.cameras.main.scrollX - 192) / 192; if (Math.abs(d) > 1.7) return; pan = Math.max(-.7, Math.min(.7, d * .6)); v *= 1 - Math.max(0, Math.abs(d) - .35) * .6; }
    S.ultimo[tipo] = t; const o = c.createGain(), p = c.createStereoPanner(); o.gain.value = v; p.pan.value = pan; o.connect(p); p.connect(S.sale); p.connect(S.eco); setTimeout(() => { o.disconnect(); p.disconnect(); }, 3200);
    // Una sola voz a la vez: el grito nuevo apaga el anterior, y nada tapa al de muerte
    if (tipo === 'grito' || tipo === 'gritomuerte' || tipo === 'arenga') { const a = S.vozViva; if (a && t < a.fin) { a.o.gain.cancelScheduledValues(t); a.o.gain.setValueAtTime(a.v, t); a.o.gain.linearRampToValueAtTime(0, t + .05); } S.vozViva = { o, v, fin: t + (tipo === 'grito' ? .4 : tipo === 'arenga' ? .85 : 1.2), muerte: tipo === 'gritomuerte' }; p.disconnect(S.eco); }
    if (tipo.startsWith('paso_')) { p.disconnect(S.eco); S.pie = S.pie ? 0 : 1; o.gain.value = v * (1.6 + Math.random() * .7); PISADAS[tipo.slice(5)](S, o, t, .86 + Math.random() * .28, Math.random(), S.pie); } else SONIDOS[tipo](S, o, t);
  } catch (err) { if (!Sonido.queja) { Sonido.queja = true; console.warn('Sin sonido:', err); } } }
