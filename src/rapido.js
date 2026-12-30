// El speedrun va sin paradas: ni diálogos, ni viñetas, ni pantallas entre mapas. Todo lo que solo cuenta la historia se salta; lo que se juega queda igual.
// Se carga el último: envuelve las funciones de siempre, y en los demás modos no cambia nada.
{ const envuelve = (o, k, f) => { const antes = o[k]; o[k] = function (...a) { return Modo.speedrun ? f.call(this, antes, ...a) : antes.apply(this, a); }; }, N = Nivel1.prototype, F = Fase.prototype, ya = () => Promise.resolve();
  // Nadie habla: ni bocadillos, ni fichas nuevas, ni consejos
  envuelve(Bocadillos, 'di', () => document.createElement('div')); envuelve(F, 'di', ya); envuelve(N, 'alCodice', function (_, id) { if (!Partida.guardados.includes(id)) Partida.guardados.push(id); });
  envuelve(UI, 'aviso', function (antes, t, ms) { if (/^(Punto de control|Cargando|No se ha)/.test(t)) antes.call(this, t, ms); });
  envuelve(N, 'grito', async function (_, pista = 'nivel1', cada) { const q = Musica.datos[pista]; Musica.toca(pista, q.hasta || q.desde || 0); if (cada) cada(1); this.escena = this.gritando = false; this.cid.gesto = null; });
  // Las esperas de las escenas que quedan (puertas, escaleras, jefes que entran) duran la cuarta parte. El duelo va con su canción y no se toca
  envuelve(N, 'espera', function (antes, ms, s) { return antes.call(this, this.escena && this.sys.settings.key !== 'duelo' ? ms * .25 : ms, s); });
  F.espera = N.espera; envuelve(F, 'remata', function () { this.tFinal = this.t; }); envuelve(F, 'golpeFinal', ya);
  envuelve(F, 'combate', async function (_, o, nombre, x0, yc) { this.cierra(x0, yc); await this.hasta(() => o.est === 'muerto' || !o.active); UI.jefe(null); this.abre(); });
  // Nivel 1: ni la mujer del camino, ni el monje con el mapa
  envuelve(N, 'llegada', ya); envuelve(N, 'hecho', async function (_, que) { Partida.hechos.push(que); if (que === 'alcaide') this.alcaide = null; });
  // El sitio al que va cada mapa, sin pantallas por medio. La alcoba es toda ella una escena: de la puerta de la torre se pasa a la persecución, ya a caballo
  const sigue = async (e, k, d) => { const c = e.cid; e.saliendo = true; e.escena = true; e.cameras.main.fadeOut(140); await Promise.all([Fases.carga(Fases.escenas[k].paquetes), e.espera(600)]); Bocadillos.limpia(); e.scene.start(k, { extra: c.extra, ...d }); };
  envuelve(F, 'sale', async function (_, k, { nivel, ...d } = {}) { if (this.saliendo) return; if (nivel !== undefined) { this.muertes(); Modo.parcial(nivel); } if (k === 'alcoba') { k = 'persecucion'; d = {}; Partida.hechos.push('tirolina'); this.victoriaFase(5); } return sigue(this, k, d); });
  envuelve(N, 'victoria', async function () { this.amb.escampa(); Musica.para(.8); this.fin = true; Modo.parcial(0); Partida.nueva(); return sigue(this, 'convento', {}); });
  // San Francisco: la iglesia ya no para a nadie, y la bajada a la cripta está abierta
  envuelve(F, 'una', function (antes, k, si, f) { if (['torre', 'habla'].includes(k) && ['convento', 'iglesia'].includes(this.sys.settings.key)) return; return antes.call(this, k, si, f); });
  const I = Fases.escenas.iglesia.K.prototype; envuelve(I, 'empieza', function () { [this.altar, this.cruz, this.retablo].forEach(q => q && (q.x += 92)); this.hueco.setVisible(true); this.enrique.setPosition(47 * TAM, this.enrique.y).setFrame(7); this.rezando = true; });
  envuelve(I, 'zona', function (antes, c, x) { antes.call(this, c, x); if (c.x > this.xEscalera - 12 && !this.saliendo) { this.saliendo = true; this.escena = true; this.mando = 0; this.nuevoCorazon('rezo'); this.saliendo = false; sigue(this, 'cripta', {}); } });
  // Caídos los gemelos, la puerta de la torre se abre de golpe y el Cid entra
  envuelve(Fases.escenas.muralla.K.prototype, 'abrePuerta', async function () { const c = this.cid; son('portazo', this.xPuerta); this.camaraTiembla(); this.fx.polvo(this.xPuerta, 15 * TAM, 14); (this.hojas || []).forEach(h => h.setScale(.12, 1)); const V = c.x; if (Math.abs(this.xPuerta - c.x) > 150) c.x = this.xPuerta - Math.sign(this.xPuerta - V) * 150; await this.camina(this.xPuerta, 2500); this.victoriaFase(4); this.sale('torre', { nivel: 2 }); });
  // Duelo: sin choque, ni combate de aguantar, ni canto. Se empieza pegando, y el rey cae según lo bien que se pelee: la barra es vida de verdad y la canción solo acompaña
  const D = Fases.escenas.duelo.K.prototype, R = ReyFinal.prototype, FURIA = .4; envuelve(D, 'empieza', function (antes) { Partida.hechos.push('introduelo'); this.viene = { ...this.viene, parte: 3 }; return antes.call(this); });
  envuelve(D, 'suena', function (antes, de) { if (Musica.quiere === 'final') Musica.para(.15); return antes.call(this, de === PARTES_DUELO[3] ? TD.rayo + .3 : de); }); envuelve(D, 'rayo', function (antes) { this.cameras.main.flash(260, 255, 244, 200); son('trueno'); return antes.call(this, true); });
  envuelve(D, 'castigo', async function () { const r = this.rey; this.vida = 1; r.vida = r.max = 99; r.body.enable = true; this.modo = r.modo = 'castigo'; r.pose(4); this.dama.setVisible(true); this.escena = false; this.contra = null; this.sigContra = this.t + 4200; this.ultimo = this.t;
    this.esperas.push({ si: () => { if (this.modo === 'remate' || this.fin) return true; UI.jefe('Sancho IV, rey de Castilla', this.vida); if (this.p() >= TD.remate - 5) this.suena(TD.rayo + .3); /* la pelea dura lo que dure: la canción vuelve a empezar */
      if (this.modo === 'lucha') { if (this.vida <= .075 && !this.volando && !this.escena) { this.acabaFuror(r); this.puede = true; this.vida = .02; r.pose(5); r.hinca = true; UI.aviso('¡GOLPE FINAL!', 5000); son('campana', undefined, .6); this.pulsoOro(); } return false; }
      if (this.modo !== 'castigo') return false; const libre = !this.contra && !this.caido && !this.escena; if (!this.furioso && this.vida <= FURIA && libre) { this.seRevuelve(r); return false; } if (!this.puede && libre && this.t > this.sigContra) this.contraataca(r);
      if (!this.contra && this.t - this.ultimo > 850 && !r.hinca) { r.hinca = true; r.setVelocityX(0); r.pose(this.puede ? 5 : 4); this.fx.polvo(r.x, r.y, 5); } return false; }, ok: () => UI.jefe(null) }); });
  envuelve(D, 'contraataca', async function (antes, r) { this.desdeContra = this.t; await antes.call(this, r); this.sigContra = this.t + 3600 + Math.random() * 1800; });
  // Cada golpe quita lo suyo. El cargado, más; el que le corta la embestida, el doble; y si se ha esquivado su patada, durante dos segundos entran todos así
  envuelve(D, 'lanza', function (antes, ...a) { this.tirado = this.t; return antes.apply(this, a); });
  envuelve(D, 'castiga', function (antes, r, fuerte) { const v = this.vida, n = this.golpes, corta = this.contra && this.contra.fase === 'va', si = antes.call(this, r, fuerte); if (corta && !(this.tirado >= this.desdeContra)) this.ventaja = this.t + 2000; if (this.modo === 'castigo' && !this.puede) this.vida = this.golpes === n ? v : Math.max(.03, v - (fuerte ? .06 : .024) * (corta || this.t < this.ventaja ? 2 : 1)); return si; });
  // De pie lo para todo, menos justo después de atacar: ese es el hueco
  envuelve(R, 'fin', function (antes, ms) { this.hueco = ['tajo', 'patada', 'mandoble', 'carga'].includes(this.est); antes.call(this, this.hueco ? ms + 260 : ms); });
  envuelve(R, 'golpeado', function (antes, n, fuerte) { const e = this.scene, abierto = this.hueco && this.est === 'quieto' && e.t < this.sig || ['patada', 'mandoble'].includes(this.est) && this.dt > 170; if (this.modo !== 'lucha' || e.escena || !abierto) return antes.call(this, n, fuerte);
    const d = Math.sign(this.x - e.cid.x) || e.cid.dir, y = this.y - 34 - Math.random() * 14; e.vida = Math.max(.07, e.vida - (fuerte ? .1 : .045) * (this.vendido === this.sig ? 1.7 : 1)); this.destello(BLANCO, 90); e.fx.impacto(this.x - d * 10, y, d, true); e.chispas(this.x - d * 8, y, 0xffe08a, 16); son('golpefuerte', this.x); e.para(36); vibra(60, .8); if (!CALMA) e.cameras.main.shake(90, .004); return true; });
  // Parar su tajo con el escudo lo deja descubierto un momento, y ahí cada golpe quita más
  envuelve(D, 'herir', function (antes, n, ox, rojo) { const r = this.rey, escudo = this.cid.agacha && r.est === 'tajo' && this.modo === 'lucha', q = antes.call(this, n, ox, rojo); if (escudo && q === 'bloqueo' && !this.caido) { r.combo = 0; r.fin(620); r.vendido = r.sig; r.pose(6); r.destello(BLANCO, 160); } return q; });
  envuelve(D, 'remate', function (antes, r) { this.modo = 'remate'; this.suena(TD.golpe - 1.9); return antes.call(this, r); });
  envuelve(D, 'vencido', async function () { this.escena = true; await this.espera(500); this.victoriaFase(5); Musica.toca('menu'); this.scene.pause(); UI.superado(4, () => Top.tras(creditos)); });
}
// Tiempo de paso: sale un momento bajo el cronómetro, sin parar la partida
Modo.parcial = function (i) { const r = cuentasNivel(i); let q = $('#parcial'); if (!q) { q = document.createElement('div'); q.id = 'parcial'; $('#marco').append(q); } q.innerHTML = `<b>${NIVELES[i].titulo}</b>${r.dif || ''}`; q.classList.add('ver'); clearTimeout(this.tParcial); this.tParcial = setTimeout(() => q.classList.remove('ver'), 5200); };
