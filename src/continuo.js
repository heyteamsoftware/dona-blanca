// En el speedrun los mapas van uno pegado al otro. Al salir de uno se guarda su última imagen; el siguiente se monta detrás (lleva unas centésimas) y entra empujándola, con el jugador ya al mando.
const Continuo = { MS: 380,
  // Por dónde se entra. der: se sigue corriendo hacia la derecha. baja: por la escalera de la iglesia. puerta: la vista cruza el umbral
  MODOS: { iglesia: 'puerta', torre: 'puerta', cripta: 'baja' },
  // Copia de lo que se ve, tomada justo después de pintarlo (antes de que el navegador lo borre)
  foto() { return new Promise(ok => juego.events.once('postrender', () => { const o = juego.canvas, q = document.createElement('canvas'); q.width = o.width; q.height = o.height; q.className = 'mapaviejo'; q.getContext('2d').drawImage(o, 0, 0); ok(q); })); },
  async pasa(e, k, d) { const modo = this.MODOS[k] || 'der', c = e.cid, v = e.cameras.main.worldView, ox = (c.x - v.x + LADO) / (384 + 2 * LADO) * 100, oy = (c.y - 24 - v.y) / 216 * 100; const q = await Promise.race([this.foto(), e.espera(400).then(() => null)]); this.quita(); if (q) { this.viejo = q; $('#lienzo').append(q); }
    const n = juego.scene.keys[k]; n.sys.events.once('create', () => { n.cameras.main.fadeEffect.reset(); juego.events.once('postrender', () => this.mueve(q, modo, ox, oy)); }); e.scene.start(k, d); },
  mueve(q, modo, ox, oy) { if (!q || !q.isConnected) return; const L = juego.canvas, o = { duration: this.MS, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }, fin = () => { this.quita(); };
    if (modo === 'puerta' || CALMA) { q.style.transformOrigin = `${ox}% ${oy}%`; q.animate([{ transform: 'none', opacity: 1 }, { transform: CALMA ? 'none' : 'scale(3.4)', opacity: 0 }], { ...o, easing: 'ease-in' }).onfinish = fin; return; }
    const [x, y] = modo === 'baja' ? [0, 1] : [1, 0], T = n => `translate(${x * n}%,${y * n}%)`; this.nuevo = L.animate([{ transform: T(100) }, { transform: T(0) }], { ...o, fill: 'none' }); q.animate([{ transform: T(0) }, { transform: T(-100) }], o).onfinish = fin; },
  quita() { if (this.viejo) this.viejo.remove(); this.viejo = null; if (this.nuevo) this.nuevo.cancel(); this.nuevo = null; }
};
