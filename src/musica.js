// Música de fondo. Va por su propio canal, por debajo de los efectos, y baja sola cuando se abre una ficha.
// Cuándo se canta cada sílaba: O-Mo-li-na, Ex-sur-ge, Cam-pi-doc-tor. Con esto mueve la boca el Cid
const SILABAS = [[4.6, 4.83], [4.87, 5.17], [5.2, 5.5], [5.53, 5.95], [8.45, 8.84], [8.89, 9.25], [9.3, 9.7], [10.5, 10.84], [10.89, 11.06], [11.1, 11.36], [11.4, 11.95]];
const Musica = { VOL: .26, quiere: null, suena: null, bufer: {}, foco: 1, 
  // de y a: bucle. desde: por dónde entra cuando hay grito. voz: segundos en que se canta cada parte [texto, empieza, acaba], medidos en el espectro
  datos: {
    nivel1: { clave: 'MUSICA_NIVEL1', src: 'src/musica_nivel1.js', tanda: true, desde: 3.3, voz: [['¡Oh, Molina!', 4.6, 5.75], ['¡Levántate,', 8.45, 9.6], ['Campeador!', 10.5, 11.85]], silabas: SILABAS },
    // Grito de victoria: el segundo estribillo, «Gloria Molina, libertas redit!». Usa la misma canción y sigue hasta su último acorde, sin repetir.
    // salto: tras el amén pasa a los últimos compases, 32 pulsos más allá, para acabar con la escena. golpe y calla: cuándo suena el último acorde y cuándo se apaga.
    // acaba: segundo en que enlaza con la cola limpia del final
    victoria: { usa: 'nivel1', salto: [126.8, 139.922], golpe: 129.9, calla: 133, acaba: 143.8, desde: 107.3, pronto: true, vol: 1.25, voz: [['¡Gloria, Molina,', 107.53, 109], ['vuelve la libertad!', 109.08, 110.38]], hasta: 110.6, silabas: [[107.53, 107.77], [107.8, 108.08], [108.2, 108.36], [108.38, 108.74], [108.77, 109.02], [109.08, 109.42], [109.44, 109.64], [109.72, 109.84], [109.93, 110.4]] },
    // Canción del título. La voz dice «La Leyenda de Doña Blanca de Molina» entre 5,98 y 9,8: la entrada del logo (logo.js) va cuadrada con ella
    menu: { clave: 'MUSICA_MENU', src: 'src/musica_menu.js', pronto: true, vol: 1.3, de: 0, a: 111.95 },
    coros: { clave: 'MUSICA_COROS', src: 'src/musica_coros.js', de: .5, a: 67.6, vol: 1.5 }, // «Pax Molina»: los frailes de San Francisco (herramientas/coros.sh)
    batalla: { usa: 'menu', tanda: true, vol: 1.3 }, // en las fases largas, la del título y la del nivel 1 se van turnando
    cola: { clave: 'MUSICA_COLA', src: 'src/musica_cola.js' },
    voz_prologo: { clave: 'VOZ_PROLOGO', src: 'src/voz_prologo.js' }, // narrador del pergamino antiguo: Javier Rojas (ElevenLabs). Ahora no se usa
    intro: { clave: 'MUSICA_INTRO', src: 'src/musica_intro.js', sola: true, pronto: true }, // el cómic: «Música medieval», de Parzibal Music. sola: suena una vez, sin repetir
    gloria: { clave: 'MUSICA_GLORIA', src: 'src/musica_gloria.js' }, // el haz de luz: gran acorde final de la canción del nivel 1 (herramientas/gloria.sh)
    campanas: { clave: 'MUSICA_CAMPANAS', src: 'src/musica_campanas.js' }, // las de San Pedro: herramientas/campanas.sh
    // En la canción de la sierpe solo se canta «Exsurge, Campidoctor!», con la última sílaba muy larga. hasta: cuándo acaba el grito
    sierpe: { vol: 1.35, clave: 'MUSICA_SIERPE', src: 'src/musica_sierpe.js', de: 57.765, a: 110.6, desde: .2, voz: [['¡Levántate,', 2.96, 4.15], ['Campeador!', 5.2, 6.55]], hasta: 8.05, silabas: [[2.96, 3.3], [3.46, 3.88], [3.92, 4.25], [5.2, 5.5], [5.65, 5.82], [5.85, 6], [6.22, 8.05]] }
  },
  // La pista pesa unos megas: se pide aparte para que el título salga enseguida
  pide(k) { k = this.datos[k].usa || k; return this.bufer[k] ||= new Promise((ok, mal) => { const s = document.createElement('script'); s.src = this.datos[k].src; s.onload = ok; s.onerror = mal; document.head.append(s); }).then(() => { const c = this.datos[k].clave, b = atob(window[c]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); window[c] = null; return new OfflineAudioContext(2, 1, 48000).decodeAudioData(u.buffer); }); }, // se descifra ya en el título: al empezar suena al instante
  async toca(k, desde = 0) { if (this.quiere === k) return; this.para(.4); this.quiere = k; // si ya sonaba (al reaparecer), sigue por donde iba
    try { const b = await this.pide(k), fin = this.datos[k].acaba, tanda = this.datos[k].tanda, cola = (fin || tanda) && await this.pide('cola').catch(() => null); if (!Sonido.ctx) Sonido.arranca(); const c = Sonido.ctx; if (c.state === 'suspended') c.resume();
      if (this.quiere !== k || this.suena) return;
      const s = c.createBufferSource(), g = c.createGain(), { de, a } = this.datos[k]; s.buffer = b; if (!fin && !tanda && !this.datos[k].sola) { s.loop = true; s.loopStart = de; s.loopEnd = a; } g.gain.value = 0; const f = c.createBiquadFilter(), z = c.createGain(); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = .4; let q = []; if (fin) { const [a1, b1] = this.datos[k].salto, T1 = c.currentTime + a1 - desde, T2 = T1 + fin - b1, tramo = (buf, t, de, hasta, entra, sale) => { const n = c.createBufferSource(), w = c.createGain(); n.buffer = buf; n.connect(w).connect(g); w.gain.setValueAtTime(entra ? 0 : 1, t); if (entra) w.gain.linearRampToValueAtTime(1, t + entra); if (hasta) { w.gain.setValueAtTime(1, hasta); w.gain.linearRampToValueAtTime(0, hasta + sale); } n.start(t, de); if (hasta) n.stop(hasta + sale + .05); return n; }; /* tres tramos: el estribillo hasta el amén, los últimos compases y la cola del acorde */ q = [tramo(b, c.currentTime, desde, T1, 0, .03), tramo(b, T1, b1, T2, .03, cola ? .12 : .6)]; if (cola) q.push(tramo(cola, T2, 0, 0, .12)); } else if (!tanda) s.connect(g); g.connect(f).connect(z).connect(c.destination); if (!fin && !tanda) s.start(0, desde); this.suena = { s, q, g, f, z, t0: c.currentTime - desde, vol: this.datos[k].vol || 1 }; if (tanda) this.encadena(this.suena, k, desde, b, cola); this.ajusta(k === 'sierpe' ? .12 : this.datos[k].pronto ? .04 : .6);
    } catch (err) { console.warn('Sin música:', err); } },
  // En la partida las canciones no se repiten: la del nivel llega a su acorde final y entra la del título; al acabar esa, vuelve la del nivel, y así
  encadena(q, k, desde, b, cola) { const c = Sonido.ctx, t = c.currentTime, n = c.createBufferSource(), w = c.createGain(); n.buffer = b; n.connect(w).connect(q.g); n.start(t, desde); q.t0 = t - desde; q.k = k; q.q = [n]; let ultimo = n;
    if (k === 'nivel1') { const T = t + 143.8 - desde; /* aquí enlaza con la cola limpia: el fichero lleva pegada otra vez la introducción */ w.gain.setValueAtTime(1, T); w.gain.linearRampToValueAtTime(0, T + (cola ? .12 : .9)); n.stop(T + 1); if (cola) { const m = c.createBufferSource(), v = c.createGain(); m.buffer = cola; m.connect(v).connect(q.g); v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(1, T + .12); m.start(T); q.q.push(m); ultimo = m; } }
    const otra = k === 'nivel1' ? 'menu' : 'nivel1'; ultimo.onended = async () => { try { const [b2, c2] = await Promise.all([this.pide(otra), this.pide('cola').catch(() => null)]); if (this.suena === q) this.encadena(q, otra, 0, b2, c2); } catch { if (this.suena === q) this.encadena(q, k, 0, b, cola); } }; }, // si falla la otra, se repite esta antes que quedarse en silencio
  ajusta(seg = .5) { if (!this.suena) return; const c = Sonido.ctx, g = this.suena.g.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(Sonido.modo ? 0 : this.VOL * this.foco * this.suena.vol, t, seg / 3); },
  // Se apaga como tras una pared al leer o con poca vida, y se aparta un instante en los golpes fuertes
  filtro(hz) { const q = this.suena; if (!q || q.hz === hz) return; q.hz = hz; q.f.frequency.setTargetAtTime(hz, Sonido.ctx.currentTime, .16); },
  aparta() { const q = this.suena; if (!q) return; const t = Sonido.ctx.currentTime, g = q.z.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.5, t, .015); g.setTargetAtTime(1, t + .11, .16); },
  // Acorde glorioso del haz de luz. Los primeros SUBE segundos van creciendo; ahí estalla. desde: para entrar ya en el estallido. La música se aparta un momento
  SUBE: .85, async gloria(desde = 0, dura = 5) { this.callaGloria(); const turno = this.glo = {}; try { const b = await this.pide('gloria'); if (this.glo !== turno || Sonido.modo === 2) return; if (!Sonido.ctx) Sonido.arranca(); const c = Sonido.ctx, t = c.currentTime + .01, s = turno.s = c.createBufferSource(), g = turno.g = c.createGain(); if (c.state === 'suspended') c.resume(); s.buffer = b; g.gain.setValueAtTime(.5, t); g.gain.setTargetAtTime(0, t + dura - .6, .25); s.connect(g).connect(c.destination); s.start(t, desde); s.stop(t + dura + .4);
    const q = this.suena; if (q) { const z = q.z.gain, h = t + Math.max(0, this.SUBE - desde); z.cancelScheduledValues(t); z.setTargetAtTime(.3, h - .1 > t ? h - .1 : t, .06); z.setTargetAtTime(1, h + 1.9, .7); } } catch (err) { console.warn('Sin acorde:', err); } },
  callaGloria() { const q = this.glo; this.glo = null; if (q && q.s) try { q.g.gain.cancelScheduledValues(0); q.g.gain.setTargetAtTime(0, Sonido.ctx.currentTime, .06); q.s.stop(Sonido.ctx.currentTime + .4); } catch { } },
  // Segundo de la canción que está sonando ahora (en la primera vuelta), o null si no suena
  pos() { return this.suena && Sonido.ctx.state === 'running' ? Sonido.ctx.currentTime - this.suena.t0 - Math.min(.35, Sonido.ctx.outputLatency || 0) : null; /* lo que tarda en salir por el altavoz: así el gesto va con lo que se oye */ },
  baja(f, seg) { this.foco = f; this.ajusta(seg); },
  para(seg = 1.2) { this.quiere = null; this.foco = 1; const q = this.suena; if (!q) return; this.suena = null; const t = Sonido.ctx.currentTime; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, seg / 3); (q.q.length ? q.q : [q.s]).forEach(n => { try { n.stop(t + seg * 1.6); } catch { } }); }
};
// Al cambiar de pestaña, silencio
document.addEventListener('visibilitychange', () => { const c = Sonido.ctx; if (c) document.hidden ? c.suspend() : c.resume(); });
