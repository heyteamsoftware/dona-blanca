// El top del speedrun, guardado en el servidor (servidor/molina/top.php). El nombre se escribe con letras de recreativa: con el dedo, el mando o el teclado.
// La app no tiene salida a internet: pide las marcas por «_/top» y es ella quien habla con el servidor (Juego.java). En la web se habla directamente.
const Top = { URL: 'https://myappsserver.duckdns.org/molina/top.php', LARGO: 12, LETRAS: [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789'],
  // Devuelve la respuesta, o null si no hay conexión. Una marca rechazada trae { error }
  async pide(marca) { const corta = new AbortController(), t = setTimeout(() => corta.abort(), 12000), d = marca && JSON.stringify(marca);
    try { const r = APP ? await fetch('_/top?' + (d ? 'd=' + encodeURIComponent(d) + '&' : '') + 't=' + Date.now(), { signal: corta.signal }) : await fetch(this.URL, { signal: corta.signal, ...(d ? { method: 'POST', body: d } : {}) }); const q = JSON.parse(await r.text()); return q.top || q.error && !['servidor', 'espera'].includes(q.error) ? q : null; } catch { return null; } finally { clearTimeout(t); } },
  // Marcas que no pudieron salir: se envían la próxima vez
  async pendientes() { if (this.enviando) return; this.enviando = true; try { for (const m of [...(Guardado.d.topCola || [])]) { if (!await this.pide(m)) break; Guardado.d.topCola = Guardado.d.topCola.filter(q => q !== m); Guardado.guardar(); } } finally { this.enviando = false; } },
  tabla(L, mio) { return `<table class="marcas"><tr><th></th><th>Nombre</th>${NIVELES.map((n, i) => `<th class="p">${i + 1}</th>`).join('')}<th>Total</th></tr>${Array.from({ length: 10 }, (_, i) => { const q = L[i]; return `<tr class="${q && q.nombre === mio ? 'mio' : ''}${q ? '' : ' libre'}"><td>${i + 1}</td><td>${q ? this.limpio(q.nombre) : '· · ·'}</td>${[0, 1, 2, 3, 4].map(n => `<td class="p">${q && q.partes && q.partes[n] ? reloj(q.partes[n]) : ''}</td>`).join('')}<td>${q ? cronometro(q.ms) : ''}</td></tr>`; }).join('')}</table>`; },
  // Los mejores, en pequeño, en la pantalla de partida nueva
  async lista(ol) { const pinta = L => { if (ol.isConnected) ol.innerHTML = Array.from({ length: 8 }, (_, i) => { const q = L[i]; return `<li class="${q ? q.nombre === Guardado.d.apodo ? 'mio' : '' : 'libre'}"><i>${i + 1}</i><b>${q ? this.limpio(q.nombre) : '· · ·'}</b><span>${q ? reloj(q.ms) : ''}</span></li>`; }).join(''); };
    pinta(this.ultimo || []); await this.pendientes(); const r = await this.pide(); if (r && r.top) pinta(this.ultimo = r.top); },
  limpio: t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`),
  // La pantalla del top. empieza: si viene, es la de antes de correr. pone: respuesta ya recibida al enviar
  ver(volver, empieza, pone) { const C = Guardado.d.carrera, mia = C ? `Tu mejor carrera: <b>${cronometro(C.partes.reduce((a, t) => a + t, 0))}</b>` : 'Las escenas no cuentan.';
    const nota = pone === undefined ? mia : pone === null ? 'Sin conexión: tu marca se enviará sola la próxima vez.' : pone.puesto ? `<b>${this.limpio(pone.nombre)}</b>, estás en el puesto <b>${pone.puesto}</b>` : mia;
    UI.mostrar(`<section class="codice niveles topes"><h2>Top speedrun</h2><div class="hueco">Buscando las marcas…</div><div class="pie"><span>${nota}</span><span class="dos">${empieza ? '<button class="b sec volver">Volver</button><button class="b corre">Empezar speedrun</button>' : '<button class="b volver">Seguir</button>'}</span></div></section>`, null, volver);
    $('.topes .volver').onclick = ev => { ev.stopPropagation(); volver(); }; if (empieza) $('.topes .corre').onclick = ev => { ev.stopPropagation(); empieza(); }; $(empieza ? '.topes .corre' : '.topes .volver').focus();
    const H = $('.topes .hueco'), pinta = r => { if (!H.isConnected) return; if (r && r.top) H.innerHTML = this.tabla(r.top, r.nombre || Guardado.d.apodo); else H.textContent = 'No se ha podido leer el top. Comprueba la conexión.'; };
    if (pone && pone.top) pinta(pone); else this.pendientes().then(() => this.pide()).then(pinta); },
  // Al acabar una carrera entera en la app: nombre, envío y top. Después, lo que tocara
  tras(luego) { const partes = Modo.speedrun && Modo.acabada; Modo.acabada = null; if (!APP || !partes) return luego(); this.nombre(partes, luego); },
  nombre(partes, luego) { let n = Guardado.d.apodo || '', ya = false; const total = partes.reduce((a, t) => a + t, 0);
    UI.mostrar(`<section class="codice niveles nombre"><h2>Tu tiempo: ${cronometro(total)}</h2><p class="escrito" aria-live="polite"></p><div class="letras">${this.LETRAS.map(l => `<button class="l" data-l="${l}">${l}</button>`).join('')}<button class="l" data-l=" ">esp.</button><button class="l" data-l="<">borrar</button></div><div class="pie"><span class="nota">Pon un apodo para el top. Lo verá todo el mundo.</span><span class="dos"><button class="b sec no">No guardar</button><button class="b si">Guardar</button></span></div></section>`, null, () => pon('<'));
    const pinta = () => { $('.nombre .escrito').innerHTML = Array.from({ length: this.LARGO }, (_, i) => `<i class="${i === n.length ? 'cursor' : ''}">${n[i] === ' ' || !n[i] ? '&nbsp;' : n[i]}</i>`).join(''); $('.nombre .si').disabled = !n.trim(); };
    const pon = l => { if (ya) return; if (l === '<') n = n.slice(0, -1); else if (n.length < this.LARGO && (l !== ' ' || n && !n.endsWith(' '))) n += l; son('laud'); pinta(); }; pinta();
    const teclas = e => { if (!$('.nombre')) return removeEventListener('keydown', teclas, true); if (e.ctrlKey || e.metaKey || e.altKey) return; const l = e.key.toUpperCase(); if (this.LETRAS.includes(l) || l === ' ') pon(l); else if (l === 'BACKSPACE') pon('<'); else return; e.preventDefault(); e.stopImmediatePropagation(); }; addEventListener('keydown', teclas, true);
    document.querySelectorAll('.nombre .l').forEach(b => b.onclick = ev => { ev.stopPropagation(); pon(b.dataset.l); }); $('.nombre .no').onclick = ev => { ev.stopPropagation(); luego(); };
    $('.nombre .si').onclick = async ev => { ev.stopPropagation(); if (ya || !n.trim()) return; ya = true; const nota = $('.nombre .nota'), m = { nombre: n.trim(), partes: partes.map(Math.round) }; nota.textContent = 'Enviando…'; const r = await this.pide(m); if (!nota.isConnected) return;
      if (r && r.error) { ya = false; nota.textContent = r.error === 'nombre' ? 'Ese nombre no vale. Prueba con otro.' : 'El servidor no ha aceptado este tiempo.'; return; }
      Guardado.d.apodo = m.nombre; if (!r) (Guardado.d.topCola ||= []).push(m); Guardado.guardar(); this.ver(luego, null, r); };
    $(n ? '.nombre .si' : '.nombre .l').focus(); }
};
