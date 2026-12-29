// Avisos de arriba. Todo lo que se añade (versos del Cantar y lugares del códice) sale en una sola tira fina, de una línea y de una en una:
// así no tapa la partida. Los versos completos, con su castellano de hoy, se leen en el códice.
Object.assign(UI, {
  colaTira: [], verTira: null,
  verso(n, tengo) { this.ponTira('verso', `<em>${VERSOS[n]}</em><span class="trozos" aria-label="${tengo.length} de ${VERSOS.length} versos">${VERSOS.map((_, i) => `<i class="${tengo.includes(i) ? 'si' : ''}"></i>`).join('')}</span>`, 3000);
    if (tengo.length === VERSOS.length) this.ponTira('verso todo', '<b>¡El Cantar, completo!</b> Léelo en el códice', 2600); },
  guardado(id) { const l = LUGARES[id]; Guardado.ver('l:' + id); if (l) this.ponTira('lugar', `<img src="${this.libroMini()}" alt=""><span>Códice: <b>${l.titulo}</b></span>`, 2000, 'pergamino'); },
  ponTira(clase, html, ms, ruido) { this.colaTira.push({ clase, html, ms, ruido }); if (!this.verTira) this.sigueTira(); },
  // ¿Hay alguien hablando arriba, donde va la tira? Entonces la tira espera a que acabe
  arribaHablan() { const m = $('#marco').getBoundingClientRect(), y = m.top + m.height * .13; return [...document.querySelectorAll('#bocadillos .bocadillo')].some(b => { const r = b.getBoundingClientRect(); return r.height && r.top < y && r.right > m.left + m.width * .2 && r.left < m.left + m.width * .82; }); },
  sigueTira() { const q = this.colaTira[0], t = $('#tira'); if (!q) { this.verTira = null; return; } if (this.arribaHablan()) { this.verTira = setTimeout(() => this.sigueTira(), 200); return; }
    this.colaTira.shift(); const e = juego.scene.getScene('nivel1'), extra = e && e.cid && e.cid.extra; if (q.ruido) son(q.ruido); q.ruido = null;
    t.innerHTML = `<div class="${q.clase}">${q.html}</div>`; t.classList.toggle('lado', !!extra); const d = t.firstChild; let k = 1; while (d.scrollWidth > t.clientWidth + 1 && k > .6) { k -= .04; d.style.fontSize = `calc(var(--letra) * ${k})`; } // si la letra del móvil es más ancha, encoge hasta caber
    t.offsetWidth; t.classList.add('ver'); let visto = 0; const mira = () => { visto += 100; const tapa = this.arribaHablan(); if (visto < q.ms && !tapa) { this.verTira = setTimeout(mira, 100); return; }
      if (tapa && visto < q.ms * .6) this.colaTira.unshift(q); t.classList.remove('ver'); this.verTira = setTimeout(() => this.sigueTira(), 320); }; this.verTira = setTimeout(mira, 100); }, // si le hablan encima antes de poder leerla, vuelve a salir después
  sinTira() { clearTimeout(this.verTira); this.verTira = null; this.colaTira = []; const t = $('#tira'); t.classList.remove('ver'); t.innerHTML = ''; },
  libroMini() { if (this.dibujoLibro) return this.dibujoLibro; const c = document.createElement('canvas'); c.width = 34; c.height = 25; const p = lapiz(c.getContext('2d')); p(1, 4, 32, 19, '#5b2417'); p(1, 4, 32, 1, '#8a3d26'); p(2, 22, 30, 2, '#3a140e'); [[1, 4], [30, 4], [1, 20], [30, 20]].forEach(q => p(...q, 3, 3, '#e0b04a')); for (const s of [0, 1]) { const X = s ? 17 : 3; p(X, 3, 14, 17, '#f4e6c6'); p(X, 2, 14, 1, '#fff6de'); p(s ? 17 : 15, 3, 2, 17, '#d3bd92'); p(X, 19, 14, 1, '#c7ae82'); for (let i = 0; i < 5; i++) p(X + (s ? 4 : 2), 6 + i * 3, i % 2 ? 7 : 9, 1, '#a98c68'); } p(4, 5, 4, 4, '#2f5fb3'); p(5, 6, 2, 2, '#f2c14e'); p(16, 2, 2, 22, '#a3231f'); p(16, 23, 2, 2, '#7d1614'); return this.dibujoLibro = c.toDataURL(); },
  // Página del códice con los versos encontrados: a la izquierda como en el Cantar, a la derecha como los diríamos hoy
  cantar(volver) { const T = Partida.frag, fila = L => L.map((v, i) => T.includes(i) ? `<p>${v}</p>` : '<p class="falta">· · ·</p>').join(''); son('pagina');
    this.libro(`<h2>${capital('El Cantar')}</h2><p class="sub">${T.length} de ${VERSOS.length} versos</p><div class="versos">${fila(VERSOS)}</div>`, `<h2>${capital('Hoy diríamos')}</h2><p class="sub">En castellano de hoy</p><div class="versos">${fila(VERSOS_HOY)}</div>`, [['Índice', volver]], volver, 'cantado'); document.querySelectorAll('.pag').forEach(p => this.ajusta(p)); $('.libro nav .b').focus({ focusVisible: false, preventScroll: true }); }
});
