// Controles, sonido y pantallas. El pergamino y el códice están en codice.js
const $ = s => document.querySelector(s);
const Ent = { izq: false, der: false, arriba: false, abajo: false, salto: false, pulsado: {}, tomar(k, ms = 120) { const t = this.pulsado[k]; if (t && performance.now() - t < ms) { this.pulsado[k] = 0; return true; } return false; },
  limpiar() { this.izq = this.der = this.arriba = this.abajo = this.salto = false; this.ataque = false; this.pulsado = {}; }, set(k, v) { if (v && !this[k]) this.pulsado[k] = performance.now(); this[k] = v; } };
const TECLAS = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowDown: 'abajo', KeyS: 'abajo', ArrowUp: 'salto', KeyW: 'salto', Space: 'salto', KeyZ: 'salto', KeyX: 'ataque', KeyJ: 'ataque', KeyC: 'codice', Escape: 'codice' };

const Guardado = { d: { vistos: [], nivel: 1 }, cargar() { try { Object.assign(this.d, JSON.parse(localStorage.getItem('donaBlanca') || '{}')); } catch { } }, ver(id) { if (!this.d.vistos.includes(id)) this.d.vistos.push(id); this.guardar(); }, guardar() { try { localStorage.setItem('donaBlanca', JSON.stringify(this.d)); } catch { } } };
Guardado.cargar(); if (Guardado.d.nivel1 && Guardado.d.nivel < 2) Guardado.d.nivel = 2; /* partidas anteriores al menú */ Sonido.modo = Guardado.d.audio ?? (Guardado.d.mudo ? 2 : 0);

// Lo mejor que se ha hecho en cada nivel, para el menú
function marcaNivel(i) { const m = (Guardado.d.marcas || {})[i] || {}, t = m.t || (i ? 0 : Guardado.d.mejor); if (!m.hecho && !t) return ''; const L = []; if (t) L.push(reloj(t)); if (m.versos) L.push(m.versos + (m.versos === 1 ? ' verso' : ' versos')); if (m.banderas) L.push(m.banderas + (m.banderas === 1 ? ' bandera' : ' banderas')); if (m.muertes) L.push(m.muertes + ' enemigos'); return '✓ ' + (L.join(' · ') || 'Superado'); }
const UI = {
  avanzar: null, alEscape: null, abierto: false,
  mostrar(html, avanzar, alEscape = null) { const c = $('#capa'); c.innerHTML = html; c.hidden = false; this.abierto = true; Tactil.suelta(); document.body.classList.add('leyendo'); Musica.baja(.6); Musica.filtro(650); this.avanzar = avanzar; this.alEscape = alEscape; this.pasa = null; Ent.limpiar(); this.t = performance.now(); },
  cerrar() { Musica.sigue(); $('#capa').hidden = true; $('#capa').innerHTML = ''; this.abierto = false; document.body.classList.remove('leyendo'); Musica.baja(1); Musica.filtro(20000); this.avanzar = this.alEscape = this.pasa = null; Ent.limpiar(); },
  // Elegir nivel. Los bloqueados enseñan un candado; los abiertos que aún no existen lo dicen
  niveles(volver, jugar) { const candado = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="1.5" y="6" width="9" height="7" fill="currentColor"/></svg>';
    this.mostrar(`<section class="codice niveles"><h2>Niveles</h2><div class="rej">${NIVELES.map((n, i) => { const abierto = true; /* de momento, todas abiertas para probarlas */ return `<button class="n" data-n="${i}" ${abierto && n.listo ? '' : 'disabled'}><span class="mini">${abierto && n.dibujo ? `<img src="${imagen('p', n.dibujo)}" alt="">` : candado}</span><b>${i + 1}. ${abierto ? n.titulo : 'Bloqueado'}</b><small>${!abierto ? 'Termina el nivel ' + i : !n.listo ? 'Abierto · Próximamente' : marcaNivel(i) || n.sub}</small></button>`; }).join('')}</div><div class="pie"><span>Cada nivel superado queda abierto para siempre.</span><button class="b volver">Volver</button></div></section>`, null, volver);
    $('.volver').onclick = ev => { ev.stopPropagation(); volver(); }; document.querySelectorAll('[data-n]').forEach(b => b.onclick = ev => { ev.stopPropagation(); this.partes(+b.dataset.n, () => this.niveles(volver, jugar), jugar); }); $('.niveles .n:not(:disabled)').focus(); },
  // Partes del nivel elegido: se puede empezar en cualquiera
  partes(i, volver, jugar) { const n = NIVELES[i]; this.mostrar(`<section class="codice niveles partes"><h2>${i + 1}. ${n.titulo}</h2><div class="rej">${PARTES[i].map(([t], q) => `<button class="n" data-q="${q}"><b><i>${q + 1}</i>${t}</b></button>`).join('')}</div><div class="pie"><span>Elige por dónde empezar.</span><button class="b volver">Volver</button></div></section>`, null, volver);
    $('.volver').onclick = ev => { ev.stopPropagation(); volver(); }; document.querySelectorAll('[data-q]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const [, k, d = {}] = PARTES[i][+b.dataset.q]; if (!k) return jugar(0); if (k === 'nivel1') return jugar(0, d.cp); Partida.nueva(); Partida.atajo = +b.dataset.q > 0; Partida.hechos.push(...(d.hechos || [])); Fases.entra(k, { ...d }); }); $('[data-q]').focus(); },
  // Flechas y cruceta: pasan página o llevan el foco al botón más cercano en esa dirección
  mueve(dx, dy) { document.body.classList.add('mando'); if (this.pasa && dx) return this.pasa(dx); const H = $('#capa .larga'), a = document.activeElement; if (H && dy && $('#capa .lectura')) return H.scrollBy({ top: dy * H.clientHeight * .35, behavior: CALMA ? 'auto' : 'smooth' }); /* leyendo una ficha, arriba y abajo mueven la hoja */ const vis = H && H.getBoundingClientRect(), bs = [...document.querySelectorAll('#capa button:not(:disabled)')].filter(b => { if (!H || !H.contains(b)) return true; if (!b.offsetParent) return false; if (H.contains(a)) return true; const r = b.getBoundingClientRect(); return r.top >= vis.top - 4 && r.bottom <= vis.bottom + 4; }); if (!bs.length) return; if (!bs.includes(a)) return bs[0].focus(); const c = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(a); let mejor, d = 1e9; bs.forEach(b => { if (b === a) return; const [X, Y] = c(b), al = (X - x) * dx + (Y - y) * dy, la = Math.abs((X - x) * dy) + Math.abs((Y - y) * dx); if (al > 4 && al + la * 2 < d) { d = al + la * 2; mejor = b; } }); if (mejor) mejor.focus(); },
  acepta() { if (performance.now() - this.t < 200) return; const a = document.activeElement; if (a && a.closest('#capa') && a.matches('button:not(:disabled)')) a.click(); else if (this.avanzar) this.avanzar(); },
  // Desde la fase 2 no hay tutoriales: solo pasan los avisos del propio juego
  aviso(t, ms = 3200) { if (MUNDO && !/^(Punto de control|Cargando|No se ha)/.test(t)) return; const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(this.ta); this.ta = setTimeout(() => a.classList.remove('ver'), ms); },
  jefe(nombre, f) { const j = $('#jefe'); j.hidden = !nombre; $('#aviso').classList.toggle('sobrejefe', !!nombre); if (nombre) { j.querySelector('span').textContent = nombre; j.querySelector('b').style.width = Math.max(0, f * 100) + '%'; } }
};
// Con mando o flechas se marca bien lo elegido; al tocar o mover el ratón, no hace falta
['pointerdown', 'pointermove'].forEach(v => addEventListener(v, e => { if (e.movementX || e.movementY || v === 'pointerdown') document.body.classList.remove('mando'); }));
$('#capa').addEventListener('click', () => { if (UI.avanzar && performance.now() - UI.t > (TACTIL ? 350 : 200)) UI.avanzar(); });
const cambiaSonido = () => { Sonido.modo = Guardado.d.audio = (Sonido.modo + 1) % 3; Guardado.guardar(); Musica.ajusta(.2); UI.aviso(['Música y efectos', 'Solo efectos', 'Silencio'][Sonido.modo], 1400); son('laud'); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM' && !e.repeat) { cambiaSonido(); return; }
  if (UI.abierto) { if (e.code === 'Escape' || e.code === 'KeyC') { if (UI.alEscape) { e.preventDefault(); UI.alEscape(); return; } }
    const fl = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (fl) { e.preventDefault(); UI.mueve(...fl); return; }
    if (!UI.avanzar && ['KeyX', 'KeyZ', 'KeyJ'].includes(e.code)) { if (!e.repeat) UI.acepta(); return; }
    if (document.activeElement && document.activeElement.matches('#capa .lee') && ['Enter', 'Space'].includes(e.code)) return;
    if (UI.avanzar && ['Enter', 'Space', 'KeyX', 'KeyZ', 'KeyJ', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat && performance.now() - UI.t > 200) UI.avanzar(); } return; }
  const k = TECLAS[e.code]; if (k) { e.preventDefault(); if (!e.repeat) Ent.set(k, true); } });
addEventListener('keyup', e => { const k = TECLAS[e.code]; if (k) Ent.set(k, false); });
addEventListener('blur', () => Ent.limpiar());
