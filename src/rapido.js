// El speedrun va sin paradas: ni diálogos, ni viñetas, ni pantallas entre mapas. Todo lo que solo cuenta la historia se salta; lo que se juega queda igual.
// Se carga el último: envuelve las funciones de siempre, y en los demás modos no cambia nada.
{ const envuelve = (o, k, f) => { const antes = o[k]; o[k] = function (...a) { return Modo.speedrun ? f.call(this, antes, ...a) : antes.apply(this, a); }; }, N = Nivel1.prototype, F = Fase.prototype, ya = () => Promise.resolve();
  // Nadie habla: ni bocadillos, ni fichas nuevas, ni consejos
  envuelve(Bocadillos, 'di', () => document.createElement('div')); envuelve(F, 'di', ya); envuelve(N, 'alCodice', function (_, id) { if (!Partida.guardados.includes(id)) Partida.guardados.push(id); });
  envuelve(UI, 'aviso', function (antes, t, ms) { if (/^(Punto de control|Cargando|No se ha)/.test(t)) antes.call(this, t, ms); });
  envuelve(N, 'grito', async function (_, pista = 'nivel1', cada) { const q = Musica.datos[pista]; Musica.toca(pista, q.hasta || q.desde || 0); if (cada) cada(1); this.escena = this.gritando = false; this.cid.gesto = null; });
  // Las esperas de las escenas que quedan (puertas, escaleras, jefes que entran) duran la cuarta parte. El duelo va con su canción y no se toca
  envuelve(N, 'espera', function (antes, ms, s) { return antes.call(this, this.escena && this.sys.settings.key !== 'duelo' ? ms * .25 : ms, s); });
  F.espera = N.espera; envuelve(F, 'remata', function () { this.tFinal = this.t; }); envuelve(F, 'golpeFinal', ya); envuelve(F, 'nuevoCorazon', async function (_, q) { if (Partida.hechos.includes(q)) return; Partida.hechos.push(q); this.ponCorazones(); if (!this.fin) this.cid.vida = Math.min(this.maxVida, q === 'rezo' ? this.maxVida : this.cid.vida + 1); });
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
  // Duelo: se entra ya con el primer choque; el canto de Doña Blanca y el rayo se saltan, y tras el golpe final, el resultado
  const D = Fases.escenas.duelo.K.prototype; envuelve(D, 'empieza', function (antes) { Partida.hechos.push('introduelo'); if (!this.viene.parte) this.viene = { ...this.viene, parte: 1 }; return antes.call(this); });
  envuelve(D, 'agotados', async function () { const c = this.cid, r = this.rey, X = this.X; this.modo = r.modo = 'pausa'; r.setVelocityX(0); await this.hasta(() => !this.volando && !this.caido && (c.body.blocked.down || c.enCurva) && (r.body.blocked.down || r.enCurva), 900); this.caido = null; this.escena = true; this.gestoMas(null); r.setAngle(0).setScale(1); this.cameras.main.flash(260, 255, 244, 200); son('trueno'); Musica.para(.15); this.suena(TD.rayo + .5); this.coloca(X - 40, X + 58); this.tiraCorona(r, 1, true); this.dama.setVisible(true).setPosition(this.x0 + 352, this.suelo(this.x0 + 352)); await this.hasta(() => Musica.quiere === 'final' && Musica.pos() !== null, 2500); });
  envuelve(D, 'rayo', function (antes) { return antes.call(this, true); });
  envuelve(D, 'vencido', async function () { this.escena = true; await this.espera(500); this.victoriaFase(5); Musica.toca('menu'); this.scene.pause(); UI.superado(4, () => Top.tras(creditos)); });
}
// Tiempo de paso: sale un momento bajo el cronómetro, sin parar la partida
Modo.parcial = function (i) { const r = cuentasNivel(i); let q = $('#parcial'); if (!q) { q = document.createElement('div'); q.id = 'parcial'; $('#marco').append(q); } q.innerHTML = `<b>${NIVELES[i].titulo}</b>${r.dif || ''}`; q.classList.add('ver'); clearTimeout(this.tParcial); this.tParcial = setTimeout(() => q.classList.remove('ver'), 5200); };
