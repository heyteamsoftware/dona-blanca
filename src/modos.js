// Los tres modos. Normal: la aventura. Difícil: cuatro corazones de principio a fin y toda la tropa escogida. Speedrun: contrarreloj, sin viñetas.
// Difícil y speedrun se desbloquean, para siempre, al pasarse el normal una vez.
const Modo = { k: 'normal', partes: [], parado: false, get sinExtra() { return this.k !== 'normal'; }, // sinExtra: en difícil y speedrun se va siempre con cuatro corazones. parado: el rey ya ha caído y el reloj no corre
  get dificil() { return this.k === 'dificil'; }, get speedrun() { return this.k === 'speedrun'; },
  pon(k) { this.k = k; this.partes = []; this.parado = false; const q = $('#crono'); if (q) q.hidden = k !== 'speedrun'; const p = $('#parcial'); if (p) p.classList.remove('ver'); },
  // Cuentan los niveles pasados enteros en normal desde que existen los modos, aunque sea en varios días; las marcas de antes no abren nada
  get abiertos() { const L = Guardado.d.enNormal || []; return [0, 1, 2, 3, 4].every(i => L.includes(i)); },
  // Cada modo guarda sus marcas aparte
  marcas() { return Guardado.d[this.k === 'normal' ? 'marcas' : 'marcas_' + this.k] ||= {}; },
  // El reloj del speedrun se para en las escenas: solo cuenta lo que se juega
  pasa(e, d) { if (!this.speedrun) { Partida.t += d; return; } if (!e.escena && !this.parado) Partida.t += d; this.pinta(); },
  total() { return this.partes.reduce((a, t) => a + (t || 0), 0) + Partida.t - (Partida.tNivel || 0); },
  pinta() { let q = $('#crono'); if (!q) { q = document.createElement('div'); q.id = 'crono'; $('#marco').append(q); } const s = cronometro(this.total()); if (q.hidden) q.hidden = false; if (q.textContent !== s) q.textContent = s; },
  // Tropa escogida en todo el modo difícil
  curte(e, o) { if (!this.dificil || o.curtido || o instanceof Lanzapiedras || Partida.escena === 'torre' && o instanceof Ballestero /* subiendo la torre ya cae bastante */ || !(o instanceof Enemigo) || !o.T && !(o instanceof Arquero) && !(o instanceof Ballestero)) return; Fase.prototype.elite.call(e, o); },
  // Al acabar un nivel: apunta el parcial, lo compara con la mejor carrera y mira si se desbloquea algo
  nivel(i, r) { this.partes[i] = r.t; const entera = [0, 1, 2, 3, 4].every(q => this.partes[q] !== undefined);
    if (this.k === 'normal') { const antes = this.abiertos, L = (Guardado.d.enNormal ||= []); if (r.entero && !L.includes(i)) L.push(i); r.modos = !antes && this.abiertos; return; }
    if (!this.speedrun) return; const m = Guardado.d.carrera, F = Fantasma.rival, R = F || m, suma = L => L.slice(0, i + 1).reduce((a, t) => a + (t || 0), 0); r.dif = `<span class="dif">Paso: ${cronometro(suma(this.partes))}</span>`; if (R && this.partes.slice(0, i + 1).filter(t => t !== undefined).length === i + 1) { const d = suma(this.partes) - suma(R.partes); r.dif += `<span class="dif ${d <= 0 ? 'bien' : 'mal'}">${d <= 0 ? '−' : '+'}${cronometro(Math.abs(d))} que ${F ? 'el fantasma' : 'tu mejor carrera'}</span>`; }
    if (i === 4 && entera) { this.acabada = [...this.partes]; Fantasma.acaba(this.partes); } if (i === 4 && entera && (!m || suma(this.partes) < suma(m.partes))) Guardado.d.carrera = { partes: [...this.partes] }; }
};
const cronometro = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')},${Math.floor(ms / 100) % 10}`; };
Object.assign(UI, {
  modos(volver) { const libre = true, /* de momento, todos abiertos para probarlos; después, Modo.abiertos */ C = Guardado.d.carrera, mejor = C ? 'Tu mejor carrera: ' + cronometro(C.partes.reduce((a, t) => a + t, 0)) : 'Contra el reloj, del puente al último golpe. Sin viñetas.', candado = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="1.5" y="6" width="9" height="7" fill="currentColor"/></svg>';
    const L = [['normal', 'Normal', 'La aventura completa.', imagen('p', NIVELES[0].dibujo)], ['dificil', 'Difícil', 'Cuatro corazones de principio a fin y la tropa más dura.', `img/codice/asedio.png${VERSION_DIBUJOS}`], ['speedrun', 'Speedrun', mejor, `img/codice/babieca.png${VERSION_DIBUJOS}`]];
    this.mostrar(`<section class="codice niveles modos"><h2>Partida nueva</h2><div class="conTop"><div class="rej">${L.map(([k, t, s, im], i) => { const si = !i || libre; return `<button class="n" data-m="${k}" ${si ? '' : 'disabled'}><span class="mini">${si ? `<img src="${im}" alt="">` : candado}</span><b>${t}</b><small>${si ? s : 'Pásate el modo normal'}</small></button>`; }).join('')}</div><aside class="ranking"><h3>Los más rápidos</h3><ol></ol></aside></div><div class="pie"><span></span><button class="b volver">Volver</button></div></section>`, null, volver);
    $('.volver').onclick = ev => { ev.stopPropagation(); volver(); }; document.querySelectorAll('[data-m]').forEach(b => b.onclick = ev => { ev.stopPropagation(); if (b.dataset.m === 'speedrun') return Top.ver(() => UI.modos(volver), mejor => Fantasma.pregunta(mejor, () => UI.modos(volver), () => { Modo.pon('speedrun'); jugar(); Fases.carga(Object.keys(PAQUETES)).then(() => Continuo.calienta()).catch(() => { }); /* todo cargado de antemano: así un mapa sigue al otro sin esperas */ })); Modo.pon(b.dataset.m); jugar(); }); $('[data-m]').focus(); Top.lista($('.ranking ol')); }
});
