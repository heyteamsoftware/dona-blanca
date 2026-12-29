// Mando en el ordenador (distribución estándar). Palanca o cruceta: moverse. A: saltar. X o RB: espada. B, LB o LT: escudo. Start: códice. Select: sonido.
const dx0 = v => Object.values(v).some(Boolean); // se está tocando el mando
const Mando = { usa: null, antes: {}, repite: 0,
  lee(ahora) { let m = null; try { m = [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === 'standard') || null; } catch { return; }
    if (!m) { if (this.usa) { this.usa = null; this.antes = {}; Ent.limpiar(); if (!UI.abierto) Ent.pulsado.codice = performance.now(); } return; } // si se desconecta, el juego espera en el códice
    if (!this.usa) UI.aviso('Mando conectado: A saltar, X espada, B escudo', 3200); this.usa = m; const b = i => !!m.buttons[i] && (m.buttons[i].pressed || m.buttons[i].value > .45), [x, y] = m.axes;
    const v = { izq: b(14) || x < -.4, der: b(15) || x > .4, arriba: b(12) || y < -.55, abajo: b(13) || y > .55, a: b(0), x: b(2) || b(5) || b(7), b: b(1) || b(4) || b(6), start: b(9), select: b(8) }, p = this.antes, nuevo = k => v[k] && !p[k]; this.antes = v;
    if (nuevo('select')) cambiaSonido();
    if (dx0(v)) document.body.classList.add('mando');
    if (UI.abierto) { const dx = (v.der ? 1 : 0) - (v.izq ? 1 : 0), dy = (v.abajo ? 1 : 0) - (v.arriba ? 1 : 0); if (!dx && !dy) this.repite = 0; else if (ahora > this.repite) { this.repite = ahora + (nuevo('izq') || nuevo('der') || nuevo('arriba') || nuevo('abajo') ? 380 : 170); UI.mueve(dx, dx ? 0 : dy); }
      if (nuevo('a') || nuevo('x')) UI.acepta(); else if (nuevo('b') || nuevo('start')) { if (UI.alEscape) UI.alEscape(); else if (nuevo('start')) UI.acepta(); } this.menu = true; return; }
    if (this.menu) { this.menu = false; this.sucio = { salto: v.a, ataque: v.x, abajo: v.b }; } // el botón que cerró el menú no salta ni ataca
    const s = this.sucio || {}; if (!v.a) s.salto = false; if (!v.x) s.ataque = false; if (!v.b) s.abajo = false;
    const pone = (k, q) => { if (q !== !!(this.puesto ||= {})[k]) { this.puesto[k] = q; Ent.set(k, q); } }; pone('izq', v.izq); pone('der', v.der); pone('arriba', v.arriba); /* en las escalas, arriba también sube */ pone('abajo', v.abajo || (v.b && !s.abajo)); pone('salto', v.a && !s.salto); pone('ataque', v.x && !s.ataque); if (nuevo('start')) Ent.pulsado.codice = performance.now(); },
  // Marca lo elegido con una clase propia: el resalte del navegador no siempre aparece si no se usa teclado
  marca() { const a = document.activeElement, b = UI.abierto && a && a.closest('#capa') && a.matches('button') ? a : null; if (b === this.elegido) return; if (this.elegido) this.elegido.classList.remove('elegido'); this.elegido = b; if (b) b.classList.add('elegido'); },
  late(t) { Mando.lee(t); Mando.marca(); requestAnimationFrame(Mando.late); } };
requestAnimationFrame(Mando.late);
