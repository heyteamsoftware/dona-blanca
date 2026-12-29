// Fase 2: el convento de San Francisco, las criptas y la Morería.
/* ---- Muerto de la cripta: pierde la cabeza, un brazo o las piernas según por dónde le dé el golpe ---- */
// Cuadros: 0 quieto, 1-3 anda, 4 alza, 5 se abalanza, 6 sin brazo, 7 sin cabeza, 8-9 se arrastra, 10 se tambalea, 11 sale de la tierra
class Zombi extends Enemigo {
  constructor(e, x, y, tex = 'zombi') { super(e, x, y, tex, 3, 14, 34); this.body.setImmovable(true); this.falta = null; this.vel = 20 + Math.random() * 14; this.alto = 48; this.saludo = true; }
  entierra() { this.est = 'bajo'; this.setVisible(false); this.body.enable = false; return this; }
  mira() { this.dir = this.scene.cid.x < this.x ? -1 : 1; this.setFlipX(this.dir < 0); }
  gime(v = .7) { const e = this.scene; if (e.t < (e.proximoGemido || 0)) return; e.proximoGemido = e.t + 900 + Math.random() * 1400; son('gemido', this.x, v); }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x), cerca = Math.abs(c.y - this.y) < 44, rastra = this.falta === 'piernas';
    if (this.est === 'bajo') { if (dx < 96 && Math.abs(c.y - this.y) < 60) { this.setVisible(true); this.setFrame(11); this.mira(); this.pon('sale'); son('tierra', this.x); this.gime(1); } return; }
    if (this.est === 'sale') { this.setFrame(11); this.setCrop(0, 0, 88, Math.min(60, 26 + this.dt / 14)); if (Math.random() < .3) e.fx.polvo(this.x + (Math.random() - .5) * 26, this.y, 2); if (this.dt > 620) { this.setCrop(); this.body.enable = true; this.pon('quieto'); this.setFrame(0); } return; }
    if (this.est === 'tocado') { this.setVelocityX(this.dt < 110 ? this.empuja : 0); if (this.dt > 430) this.pon('quieto'); return; }
    if (this.est === 'quieto') { const va = dx < 210 && Math.abs(c.y - this.y) < 90; if (va && dx > 5) this.mira(); const v = rastra ? 24 : this.falta === 'cabeza' ? this.vel * 1.5 : this.vel, anda = va && dx > (rastra ? 16 : 22) && e.hayPiso(this.x + this.dir * 12, this.y + 4); this.setVelocityX(anda ? this.dir * v : 0); this.rec = (this.rec || 0) + (anda ? v * e.d / 1000 : 0);
      if (rastra) this.setFrame(anda ? 8 + (this.rec / 6 | 0) % 2 : 8); else if (this.falta) { this.setFrame(this.falta === 'brazo' ? 6 : 7); this.setAngle(anda ? Math.sin(this.rec / 3.4) * 4 : 0); } else this.setFrame(anda ? [1, 2, 3, 2][(this.rec / 5.5 | 0) % 4] : 0);
      if (va && Math.random() < .01) this.gime(.5);
      if (dx < (rastra ? 30 : 34) && cerca && this.dt > 620 && e.turno(this, 900)) { this.setVelocityX(0); this.setAngle(0); this.pon('alza'); if (!this.falta) this.setFrame(4); this.avisa(); this.gime(1); } return; }
    if (this.est === 'alza' && this.dt > (rastra ? 520 : 460)) { this.pon('zarpa'); if (!this.falta) this.setFrame(5); this.dado = false; son('estocada', this.x, .6); if (e.hayPiso(this.x + this.dir * 24, this.y + 4)) this.setVelocityX(this.dir * 120); }
    if (this.est === 'zarpa') { if (this.dt > 120) this.setVelocityX(0); if (!this.dado && this.dt < 180) { const r = new Phaser.Geom.Rectangle(this.dir > 0 ? this.x : this.x - 30, this.y - (rastra ? 14 : 34), 30, rastra ? 12 : 22); if (Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; if (e.herir(1, this.x, false) === 'bloqueo') { this.empuja = -this.dir * 90; this.pon('tocado'); } } } if (this.dt > 560) this.pon('quieto'); } }
  getCuerpo() { const b = this.body; return this.falta === 'piernas' ? new Phaser.Geom.Rectangle(this.x - 18, this.y - 20, 36, 20) : new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height); }
  // Por dónde le entra el golpe: arriba, la cabeza; abajo, las piernas; al medio, un brazo
  golpeado(n, fuerte) { const e = this.scene, c = e.cid, d = c.dir; if (this.est === 'muerto' || this.est === 'bajo') return false; const G = GOLPES[c.golpe] || {}, alto = this.y - (this.falta === 'piernas' ? 10 : 26); this.setCrop(); this.body.enable = true; this.destello(BLANCO, 70); e.fx.impacto(this.x - d * 6, alto, d, true); e.para(fuerte ? 100 : 55); vibra(24, .5); son('huesos', this.x);
    this.vida -= fuerte ? 3 : 1; this.setAngle(0); if (this.vida <= 0) { this.rompe(d, fuerte); return true; }
    const zona = G.baja || c.y > this.y + 10 ? 'piernas' : G.punta ? (G.punta[0] < -25 ? 'cabeza' : 'brazo') : G.arco ? (G.arco[0] < -140 ? 'cabeza' : G.arco[0] > 0 ? 'piernas' : 'brazo') : Math.random() < .5 ? 'brazo' : 'piernas';
    if (!this.falta || (this.falta === 'brazo' && zona !== 'brazo')) { this.falta = zona; this.suelta(zona, d); if (zona === 'piernas') { this.setFrame(8); this.body.setSize(30, 16).setOffset(29, 43); } }
    if (!this.falta) this.setFrame(10); this.empuja = d * 60; this.pon('tocado'); return true; }
  suelta(zona, d) { const e = this.scene, v = () => d * (70 + Math.random() * 110), u = () => -(120 + Math.random() * 130), T = { dura: 9000, ruido: 'huesos' }; const o = { cabeza: [['zcabeza', 40]], brazo: [['zbrazo', 28]], piernas: [['zpierna', 12], ['zpierna', 12]], torso: [['ztorso', 24]] }[zona]; o.forEach(([k, y]) => e.trozo(k, this.x, this.y - y, v(), u(), { ...T, r: k === 'zcabeza' ? 5 : 3, tinte: this.base === 'zombifraile' && k !== 'zcabeza' ? 0x7f92c0 : undefined })); e.polvareda(this.x, this.y - o[0][1], d); }
  rompe(d, fuerte) { const e = this.scene; this.est = 'muerto'; this.body.enable = false; e.camaraTiembla(); son('huesosroto', this.x); this.suelta('torso', d); if (this.falta !== 'cabeza') this.suelta('cabeza', d); if (this.falta !== 'brazo') this.suelta('brazo', d); this.suelta('brazo', -d * .4); if (this.falta !== 'piernas') this.suelta('piernas', d); for (let i = 0; i < (fuerte ? 7 : 4); i++) e.trozo('hueso', this.x, this.y - 10 - Math.random() * 26, d * (40 + Math.random() * 160) * (fuerte ? 1.4 : 1), -(80 + Math.random() * 200), { dura: 7000, ruido: null }); this.destroy(); }
}
// Fraile de la cripta: tira huesos y calaveras desde lejos, en arco. Se paran con el escudo. Sin brazo ya no puede tirar y viene andando como los demás
class ZombiFraile extends Zombi {
  constructor(e, x, y) { super(e, x, y, conHoja(e, 'zombifraile', 'zombi')); this.sigTiro = e.t + 700 + Math.random() * 900; }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x), dy = c.y - this.y;
    if (this.est === 'apunta') { this.setVelocityX(0); this.setFrame(4); if (this.dt > 560) { this.setFrame(5); this.pon('tirado'); this.sigTiro = e.t + 2100 + Math.random() * 900; const cala = this.n = !this.n, x = this.x + this.dir * 14, y = this.y - 40, T = Math.max(.62, Math.min(1.15, .42 + dx / 260)), s = e.piedras.create(x, y, cala ? 'zcabeza' : 'hueso'); s.setDepth(6.7).setCircle(4, 2, 1); if (!cala) s.setScale(1.25); s.body.setGravityY(-300); s.setVelocity((c.x + c.body.velocity.x * .2 - x) / T, (c.y - 18 - y) / T - 600 * T / 2).setAngularVelocity(this.dir * 520); s.t0 = e.t; s.pasa = dy > 20 ? Math.max(this.y, c.y - 26) : -9999; son('honda', this.x); } return; }
    if (this.est === 'tirado') { this.setVelocityX(0); if (this.dt > 380) this.pon('quieto'); return; }
    if (this.est === 'quieto' && !this.falta && dx > 62 && dx < 215 && Math.abs(dy) < 130) { this.mira(); this.setVelocityX(0); this.setFrame(0); if (e.t > this.sigTiro && e.turno(this, 420)) { this.pon('apunta'); this.avisa(); this.gime(.8); } return; }
    super.paso(); }
}
class Murcielago extends Cuervo { constructor(e, x, y) { super(e, x, y); this.setTint(0x6a5a80).setScale(.8); this.saludo = true; } }
Object.assign(SONIDOS, {
  gemido: (S, o, t) => { const f = 70 + Math.random() * 40; S.tono(o, t, { v: .12, f, f2: f * .7, a: .18, d: .7, tipo: 'sawtooth', corte: 420 }); S.soplo(o, t, { v: .05, f: 380, f2: 240, q: 3, a: .2, d: .6 }); },
  tierra: (S, o, t) => { S.soplo(o, t, { v: .22, f: 500, f2: 220, q: .6, a: .03, d: .5 }); [.05, .16, .3].forEach(d => S.tabla(o, t + d, .1, 110)); },
  huesos: (S, o, t) => [0, .03, .07].forEach((d, i) => S.tabla(o, t + d, .16 - i * .04, 520 + Math.random() * 260)),
  huesosroto: (S, o, t) => { [0, .03, .06, .1, .16, .24].forEach((d, i) => S.tabla(o, t + d, .2 - i * .025, 380 + Math.random() * 420)); S.soplo(o, t, { v: .2, f: 900, f2: 300, q: .6, d: .2 }); },
  rueda: (S, o, t) => { S.soplo(o, t, { v: .34, f: 240, f2: 170, q: .5, a: .15, d: 2 }); for (let i = 0; i < 12; i++) S.tabla(o, t + i * .16, .12 + Math.random() * .06, 70 + Math.random() * 30); S.tambor(o, t + 2, .5, 55); },
  goteo: (S, o, t) => S.tono(o, t, { v: .05, f: 900 + Math.random() * 500, f2: 1700, d: .05 })
});
function arteCripta(e) {
  const V = '#9aa58c', S = '#6d7a66', H = '#cfd2b6', R = '#6b4a34';
  hoja(e, 'zcabeza', 13, 13, [p => { p(3, 1, 7, 8, V); p(2, 3, 9, 5, V); p(4, 1, 5, 2, H); p(3, 5, 3, 3, '#20140f'); p(8, 5, 3, 3, '#20140f'); p(4, 6, 1, 1, '#ffe9a0'); p(9, 6, 1, 1, '#ffe9a0'); p(4, 9, 6, 3, S); p(5, 9, 1, 2, H); p(7, 9, 1, 2, H); }]);
  hoja(e, 'zbrazo', 20, 8, [p => { p(2, 3, 9, 3, V); p(10, 2, 6, 3, S); p(15, 1, 3, 2, V); p(15, 4, 3, 1, V); p(1, 3, 2, 3, '#7a2a24'); p(3, 3, 8, 1, H); }]);
  hoja(e, 'zpierna', 20, 9, [p => { p(2, 3, 9, 4, R); p(10, 3, 5, 3, V); p(14, 2, 4, 5, S); p(1, 3, 2, 4, '#7a2a24'); }]);
  hoja(e, 'ztorso', 20, 16, [p => { p(4, 2, 12, 12, R); p(6, 3, 8, 10, S); [4, 6, 8, 10].forEach(y => p(6, y, 8, 1, H)); p(9, 3, 2, 10, H); p(4, 12, 12, 2, '#5a3a28'); }]);
}
const PASEO = { pistas: [] };

/* ---- 2.1 Delante de San Francisco ---- */
class Convento extends Fase {
  // Sin música: solo los pasos y el campo. Mismos fondos y capas que el nivel 1; delante de la iglesia no se pone nada que la tape
  datos() { return { ancho: 66, alto: 30, hojas: true, desvio: 26, musica: null, controles: [[2]],
    suelos: [{ p: [[0, 22.9], [6, 22.4], [12, 21.6], [18, 22.6], [24, 21.9], [27, 22.1], [30, 22], [66, 22]], curva: true, piel: 'campo' }],
    aire: { clave: 'conv', mudo: true, flora: [[1, 30, FLORA[0][2], 3]], matas: [[1.5, 47], [52, 64.5]], grandes: GRANDES.filter(g => g[1] < 30), haces: [], arboles: [[1, 0], null, [20, 0]] }, pistas: [[4, 'Entra en la iglesia de San Francisco →']] }; }
  monta() { const k = 'sanfrancisco', X = 500, y = 22 * TAM + 4; if (!this.textures.exists(k)) this.textures.addImage(k, IMAGENES[k]); this.add.image(X, y, k).setOrigin(0, 1).setDepth(.3).setTint(0xe6d6d6); this.puerta = X + 291;
    [['encina', 90], ['chopo', 250], ['olmo', 400]].forEach(([q, x]) => { if (!this.textures.exists(q)) this.textures.addImage(q, IMAGENES[q]); this.prop(q, x, altura(x) + 6, .1, { tinte: 0xd2c4c4 }); }); this.antorcha(this.puerta + 31, y - 40); this.antorcha(this.puerta - 31, y - 40, true); }
  empieza() { this.rotulo('San Francisco', 'Extramuros de Molina'); }
  // La torre no cabe en pantalla: al llegar, la cámara sube hasta el Giraldo y vuelve. Después se queda algo más alta, para que se vea la iglesia
  propio(d) { const x = this.cid.x, meta = this.alza ?? (x > 560 ? 62 : 26 + Math.max(0, x - 400) / 160 * 36); this.desvio += (meta - this.desvio) * Math.min(1, d / (this.alza ? 520 : 700)); }
  zona(c) { this.una('torre', c.x > 455 && (c.body.blocked.down || c.enCurva), async () => { this.escena = true; c.setVelocityX(0); this.mirar(1); this.mirarLejos = -70; this.alza = 200; await this.espera(2600); this.alza = null; await this.espera(900); await this.di(c, 'San Francisco. Aquí ha de estar el hermano Enrique.', 2800); this.mirarLejos = 0; this.escena = false; });
    this.una('entra', c.x > this.puerta - 14 && (c.body.blocked.down || c.enCurva), async () => { this.escena = true; this.mando = 0; c.setVelocityX(0); son('portazo', c.x, .6); await this.camina(this.puerta); this.tweens.add({ targets: c, alpha: 0, duration: 500 }); this.sale('iglesia'); }); }
}

/* ---- 2.2 La iglesia: el coro, el hermano Enrique y el altar que se abre ---- */
class Iglesia extends Fase {
  datos() { return { ancho: 62, alto: 14, color: '#120d0a', musica: 'coros', controles: [[2]], calle: true, cine: [[.98, .92, .9], [1.08, 1.02, .9], 1.08, 1.1, .7], desvio: 0,
    suelos: [{ p: [[0, 12.1], [62, 12.1]], piel: 'losa', oculto: true }], fondos: [{ k: 'iglesia', fx: 1, y: 0, fy: 1, d: -8 }] }; }
  monta() { const y = 12.1 * TAM + 1, X = this.xAltar = 55 * TAM; this.retablo = this.prop('retablo', X + 6, y - 2, .4); this.cruz = this.prop('cruz', X + 4, y - 26, .6); this.altar = this.prop('altar', X + 4, y, 1.2); [X - 62, X + 66].forEach(x => { this.prop('candelabro', x, y, 1.1); this.faroles.push(this.add.image(x, y - 52, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(1.3)); }); [14, 44, 47].forEach(x => this.prop('banco', x * TAM, y, 1)); this.prop('atril', 31.5 * TAM, y, 1.25);
    // Hueco de la escalera, escondido bajo el altar
    this.hueco = this.add.image(X + 4, y - 3, this.lienzo('huecoaltar', 58, 26, g => { const p = lapiz(g); p(0, 0, 58, 26, '#0a0608'); for (let i = 0; i < 6; i++) { p(4 + i * 8, 3 + i * 4, 54 - i * 8, 4, ['#6e6250', '#5e5344', '#4e4438', '#3e362c', '#2e2822', '#201b18'][i]); p(4 + i * 8, 3 + i * 4, 54 - i * 8, 1, ['#a8967a', '#8d7c64', '#74664f', '#5a4e3e', '#40372d', '#2c2620'][i]); } p(0, 0, 58, 2, '#8a7a62'); })).setOrigin(.5, 0).setDepth(1.05).setVisible(false);
    this.coro = [[21, 0], [23.2, 1], [25.4, 0], [27.6, 1], [29.4, 0], [34, 1], [36.2, 0]].map(([x, f], i) => { const m = this.figura('monje', x * TAM, 4, f ? 1.35 : 1.3, y - (f ? 2 : 8)); m.setTint(f ? 0xd8ccc0 : 0xa89c94).setFlipX(x > 32); m.f = i * 1.7; return m; });
    this.enrique = this.figura('monje', 40 * TAM, 4, 4.6); this.enrique.setFlipX(true); this.enrique.alto = 50; }
  propio() { this.coro.forEach(m => m.setFrame(Math.sin(this.t / 420 + m.f) > -.25 ? 5 : 4)); if (!CALMA && Math.random() < .05) this.fx.ascuas.emitParticleAt(this.cameras.main.scrollX + Math.random() * 384, 90); }
  empieza() { this.rotulo('Iglesia de San Francisco', 'Los frailes cantan por Molina'); Musica.pide('gloria').catch(() => { }); }
  zona(c, x) {
    this.una('habla', x > 36.6, async () => { const m = this.enrique, h = v => m.setFrame(v ? 5 : 4); this.escena = true; await this.camina(37.4 * TAM); this.mirar(1); Musica.baja(.55, .8);
      await this.di(m, 'Rodrigo… Os esperaba. Soy el hermano Enrique.', 2700, h); await this.di(c, 'Busco la muralla, hermano. Doña Blanca está presa en el castillo.', 3300);
      await this.di(m, 'A la muralla solo se sube desde la Morería, y las puertas están tomadas. Tendréis que llegar por debajo de la villa.', 5200, h);
      await this.di(m, 'Hay un paso bajo esta iglesia. Pero solo los verdaderos creyentes podrán continuar su camino.', 4700, h); await this.di(c, '¿Y quién decide si yo lo soy?', 2100); m.setFlipX(false); await this.di(m, 'Id al altar, y preguntádselo a Él.', 2700, v => m.setFrame(v ? 6 : 6)); Musica.baja(1, 1); m.setFrame(4); this.escena = false; });
    if (!this.rezando && x > 50.5 && x < 55.5 && c.agacha) { this.tRezo = (this.tRezo || 0) + this.d; if (this.tRezo > 650) { this.rezando = true; this.milagro(); } } else if (!c.agacha) this.tRezo = 0;
    // Sin pistas: si se queda quieto ante la cruz, acaba arrodillándose solo
    if (!this.rezando && !this.escena && x > 52 && x < 56 && Math.abs(c.body.velocity.x) < 5) { this.tQuieto = (this.tQuieto || 0) + this.d; if (this.tQuieto > 4500) { this.rezando = true; this.milagro(); } } else this.tQuieto = 0; }
  async milagro() { const c = this.cid, y = 12.1 * TAM; this.escena = true; $('#aviso').classList.remove('ver'); this.postura(false); this.mirar(1); this.gestoMas(4); await this.espera(1300); this.sol(true); Musica.baja(.5, .6); Musica.gloria(0, 5); await this.espera(1500); await this.di(c, 'Señor, no pido por mí. Dejadme llegar hasta ella.', 3300); await this.espera(500);
    Musica.baja(1, .3); this.remata(7700); son('rueda'); this.hueco.setVisible(true); const t0 = this.t; this.tweens.add({ targets: [this.altar, this.cruz, this.retablo].filter(Boolean), x: '+=64', duration: 2300, ease: 'Sine.easeInOut' }); while (this.t - t0 < 2300) { if (!CALMA) this.cameras.main.shake(90, .0035); this.fx.polvo(this.xAltar + 20 + (this.t - t0) / 40, y, 3); if (Math.random() < .5) this.trozo('px', this.cameras.main.scrollX + Math.random() * 384, 4, 0, 30, { tinte: 0xa8967a, dura: 900, r: 1, escala: 1.4 }); await this.espera(70); } this.camaraTiembla(); this.sol(false);
    this.enrique.setPosition(47 * TAM, this.enrique.y).setFrame(7); Bocadillos.di(this, this.enrique, '¡Alabado sea! La gruta se os abre, Rodrigo.', 2600, 50); this.gestoMas(null); await this.espera(2500); this.remata(2700); await this.di(c, 'Rezad por mí, hermano.', 1700); await this.camina(this.xAltar - 22); this.mirar(1); await this.golpeFinal(); // con el último acorde de los frailes, el Cid baja a la tierra
    // Baja escalón a escalón: cada paso apoya en su peldaño, y el hueco se lo va tragando. Solo se le ve por encima del suelo y dentro del hueco
    c.setDepth(1.1); c.body.enable = false; const x0 = c.x, y0 = c.y, m = this.add.graphics().setVisible(false).fillStyle(0xffffff); m.fillRect(0, 0, 4000, y + 1); m.fillRect(this.xAltar - 23, y, 54, 21); c.setMask(m.createGeometryMask()); this.tweens.add({ targets: this, desvio: -26, duration: 2600, ease: 'Sine.easeInOut' });
    const N = 10, PASO = 330, t1 = this.t; let n = -1; c.posturaFija = 200; this.esperas.push({ si: () => { const T = (this.t - t1) / PASO, i = Math.min(N, Math.floor(T)), u = Math.min(1, T - i), av = i + u * u * (3 - 2 * u), cae = i + Math.max(0, Math.min(1, (u - .35) / .5)) ** 2; if (i !== n && i < N) { n = i; son('paso_piedra', c.x, 1.2 - i * .07); if (i) this.fx.polvo(c.x + 3, Math.min(y + 14, c.y), 1); } const k = Math.min(N, av), h = Math.min(N, cae); c.setPosition(x0 + 5 + Math.min(6, k) * 7 + Math.max(0, k - 6) * 2.5, y0 + h * 4.6 + Math.max(0, h - 6) * 3.4); if (this.textures.exists('andar')) c.setTexture('andar', (k * 4 | 0) % 16); const o = Math.max(0, Math.min(1, (h - 2) / 7)), q = v => Math.round(255 - v * o); c.setTint((q(190) << 16) | (q(190) << 8) | q(170)); return T >= N; }, ok: () => c.setVisible(false) }); await this.espera(1900); this.sale('cripta'); }
}

/* ---- 2.3 Las criptas ---- */
class Cripta extends Fase {
  datos() { const C = 'cripta'; return { ancho: 152, alto: 34, color: '#070d11', musica: 'cripta', controles: [[1.5, 10], [45, 21], [68, 20], [128, 21]], cine: [[.84, .96, 1.08], [1.06, 1.02, .92], 1.05, 1.12, .6], pistas: [[10, 'Los muertos pierden brazos, piernas o cabeza según el golpe'], [26, 'Los frailes tiran huesos: cúbrete con el escudo. Sin brazo no pueden tirar'], [139, clave('Sube por la escala: mantén el salto', 'Sube por la escala: mantén el botón de saltar')]],
    suelos: [{ p: [[0, 10], [3, 10, 'e'], [11, 18], [22, 18]], piel: C }, { p: [[25, 18], [40, 18, 'e'], [43, 21], [56, 21]], piel: C }, { p: [[66, 20], [84, 20]], piel: C }, { p: [[87, 20], [96, 20, 'e'], [100, 24], [118, 24]], piel: C }, { p: [[127, 21], [152, 21]], piel: C },
      ...[[57.5, 60, 20], [62, 64.7, 18.8], [70, 74, 16.6], [76, 80, 13.6], [102, 106, 20.6], [109, 113, 20.6], [105.5, 109.5, 17.4], [119.4, 122, 22.4], [123.6, 126, 21], [141, 152, 6]].map(([a, b, y]) => ({ p: [[a, y], [b, y]], fino: true, piel: C }))],
    fondos: [{ k: 'cripta', fx: .45, y: 20, fy: .12, d: -8, tinte: 0xb8c8c8 }] }; }
  monta() { arteCripta(this); this.escala(144, 6, 21); this.add.image(146.5 * TAM, 0, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setScale(3.4).setAlpha(.8).setTint(0xffd9a0);
    [[16, 1], [35, 1], [52, 1], [71, 1], [79, 1], [92, 1], [104, 0], [111, 0], [116, 1], [131, 1], [138, 1]].forEach(([x, e]) => this.prop('sarcofago', x * TAM, (MUNDO.ref = 17 * TAM, altura(x * TAM)) + 2, 1.1, { espejo: !e, tinte: 0x9ab0b0 }));
    [[2.4, 10], [13, 18], [21, 18], [32, 18], [48.5, 21], [55, 21], [63.3, 18.8], [67, 20], [79.3, 13.6], [83, 20], [88.5, 20], [101.5, 24], [109.6, 20.6], [117, 24], [130, 21], [141.5, 21], [150.5, 6]].forEach(([x, y]) => this.hachon(x, y));
    for (let i = 0; i < 26; i++) { const x = (9 + i * 5.4) * TAM; MUNDO.ref = -9999; const h = altura(x, 0); if (h !== null) this.add.image(x, h - 1, 'hueso').setDepth(3.7).setAngle(i * 47 % 40 - 20).setTint(0xa8b0a0); }
    this.luzCid = this.add.image(0, 0, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(1.9).setScale(2.1).setAlpha(.3).setTint(0xffd9a0); }
  puebla() { const z = (x, bajo, ty, K = Zombi) => { if (x < this.cid.x / TAM + 3) return; const o = this.pone(K, x, {}, ty); if (o && bajo) o.entierra(); }; [[17, 1], [29, 0], [33, 1], [47, 0], [51, 1], [74, 1], [82, 1], [91, 1], [103, 1], [106, 1], [114, 1], [131, 1], [134, 1]].forEach(([x, b]) => z(x, b, 19.5)); z(107.5, 0, 17.4);
    [[38.5, 18], [72, 16.6], [111.5, 20.6], [139.5, 21]].forEach(([x, y]) => z(x, 0, y, ZombiFraile)); // los que tiran son pocos, en alto o al otro lado de un hueco
    [[60, 15], [86, 14], [122, 17]].forEach(([x, y]) => { if (x > this.cid.x / TAM + 3) { const m = this.pon(Murcielago, x * TAM, y * TAM); m.anda = false; m.body.setAllowGravity(false); } }); if (this.cp < 2) this.suelta('vida', 78 * TAM, 12 * TAM); if (this.cp < 3) this.suelta('vida', 107.5 * TAM, 15 * TAM); (this.sueltos || []).forEach(o => o.t0 = -9999); }
  empieza() { this.rotulo('Las criptas', 'Bajo la Morería'); }
  polvareda(x, y, d) { this.fx.piedra.emitParticleAt(x, y, 6); this.chispas(x + d * 4, y, 0x8a9a70, 5); }
  propio() { this.luzCid.setPosition(this.cid.x, this.cid.y - 22).setAlpha(.26 + .05 * Math.sin(this.t / 130)); if (this.t > (this.sigGota || 0)) { this.sigGota = this.t + 1400 + Math.random() * 2600; son('goteo', this.cameras.main.scrollX + Math.random() * 384); } }
  zona(c, x, y) { this.una('sube', y < 6.4 && x > 140, async () => { this.escena = true; this.mirar(1); this.remata(5400); await this.di(c, 'Luz. Y voces. Eso de ahí arriba es la Morería.', 2500); await this.camina(147.4 * TAM, 2500); this.mirar(1); await this.golpeFinal(300); this.gestoMas(5); await this.golpeFinal();
      // Con la última campanada, la trampilla salta y entra la luz de la calle
      this.gestoMas(6); son('tonelroto', c.x); son('portazo', c.x); this.camaraTiembla(); this.fx.polvo(c.x + 12, c.y - 30, 12); const h = this.add.image(c.x + 16, c.y - 60, 'halo').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe8b8).setDepth(7).setScale(1).setAlpha(.9); this.tweens.add({ targets: h, scale: 9, duration: 1500 }); this.cameras.main.flash(500, 255, 240, 205); this.sale('moreria'); }); }
}

/* ---- 2.4 La Morería, al pie de la muralla ---- */
const CASAS_MOR = [['mor1', 4], ['mor2', 29], ['mor1', 54, 1], ['mor2', 79, 1], ['mor1', 104], ['mor2', 126, 1]];
const BALCONES_MOR = { mor1: [[95, 150, 86], [239, 293, 76]], mor2: [[82, 138, 87], [228, 284, 77]] }, TEJADOS_MOR = { mor1: 246, mor2: 189 };
class Moreria extends Fase {
  datos() { const V = [[[4, 24], [12, 24], [22, 23.6], [36, 23], [50, 22.6], [64, 23], [78, 22], [94, 21.6], [110, 21], [126, 20.6], [140, 20.4], [152, 20.4]]][0]; V.unshift([0, 24]); return { ancho: 176, alto: 32, cielo: 'cielo', calle: true, musica: 'moreria', controles: [[2], [58], [100], [133]],
    suelos: [{ p: V, curva: true, piel: 'calle' }, { p: [[152, 20.4, 'e'], [165, 7.4], [176, 7.4]], piel: 'muro' }], fondos: [{ k: 'castillo', fx: .05, y: 4, fy: .02, d: -9 }], pistas: [[150, 'Sube por la escalera a la muralla →']] }; }
  monta() { const al = IMAGENES.almenas, mu = IMAGENES.muro; const pared = this.lienzo('paredon', 258, al.height + 340, g => { g.drawImage(al, 0, 0); for (let y = al.height; y < al.height + 340; y += y < al.height + 100 ? 126 : 66) g.drawImage(mu, 0, y > al.height + 100 ? 60 : 0, 258, y > al.height + 100 ? 66 : 126, 0, y, 258, y > al.height + 100 ? 66 : 126); });
    for (let x = 0; x < 176 * TAM; x += 258) this.add.image(x, 7.4 * TAM - al.height + 1, pared).setOrigin(0).setDepth(.05).setTint(0xb09a98); [25.5, 50.5, 75.5, 100.5].forEach(x => { const t = this.prop('torreon', x * TAM, 23 * TAM, .1, { tinte: 0xc4acaa }); t.setScale(1.15); });
    this.casasM = CASAS_MOR.map(([k, tx, esp], i) => { const im = IMAGENES[k], x = tx * TAM, y = cimiento(x, im.width), H = im.height; this.add.image(x, y - H, this.lienzo('cm' + i, im.width, H + 20, g => { g.save(); if (esp) { g.translate(im.width, 0); g.scale(-1, 1); } g.drawImage(im, 0, 0); g.drawImage(im, 0, H - 12, im.width, 12, 0, H - 1, im.width, 21); g.restore(); g.globalCompositeOperation = 'source-atop'; const d = g.createLinearGradient(0, H - 40, 0, H + 10); d.addColorStop(0, 'rgba(34,14,24,0)'); d.addColorStop(1, 'rgba(34,14,24,.4)'); g.fillStyle = d; g.fillRect(0, H - 40, im.width, 60); })).setOrigin(0).setDepth(.3).setTint(0xe6d6d4); return { k, x, y, w: im.width, esp }; });
    [[21, 'puestorojo'], [46, 'puestoverde'], [96, 'puestorojo'], [122, 'puestoverde']].forEach(([x, k]) => { const px = x * TAM; this.add.image(px, cimiento(px, 62) - 3, k).setOrigin(0, 1).setDepth(1.2); }); [['tinajas', 13], ['sacos', 40], ['tendal', 51], ['tinajas', 73], ['pozo', 101], ['panes', 119], ['tinajas', 148]].forEach(([k, x]) => { const n = 'o' + k; if (!this.textures.exists(n)) this.textures.addImage(n, IMAGENES[n]); this.prop(n, x * TAM, undefined, 1.25, { tinte: 0xe2d2d4 }); });
    this.casasM.forEach((c, i) => { [40, 250].forEach((dx, j) => { const x = c.x + dx; this.antorcha(x, altura(x) - 52, j === 1); }); });
    // Trampilla por la que sale de las criptas
    this.add.image(2.6 * TAM, altura(40) - 2, this.lienzo('trampilla', 40, 12, g => { const p = lapiz(g); p(0, 3, 40, 9, '#0a0608'); p(0, 2, 40, 2, '#6a5049'); p(2, 0, 3, 5, '#7a4a2a'); p(12, 0, 3, 5, '#7a4a2a'); })).setOrigin(.5, 0).setDepth(3.65); }
  balcon(i, b, K, extra = {}) { const c = this.casasM[i], [a, z, h] = BALCONES_MOR[c.k][b], u = (a + z) / 2, x = c.x + (c.esp ? c.w - u : u); if (x > this.cid.x) this.pon(K, x, c.y - 3 - h, { terraza: true, zona: 'terraza', ...extra }); }
  azotea(i, u, K) { const c = this.casasM[i], x = c.x + c.w * (c.esp ? 1 - u : u); if (x > this.cid.x) this.pon(K, x, c.y - TEJADOS_MOR[c.k], { terraza: true, tejado: true, zona: 'tejado' }); }
  puebla() { const p = (K, x, o) => x > this.cid.x / TAM + 4 && this.pone(K, x, o); p(Caballero, 22, { grupo: 1, frase: '¡Eh! ¿De dónde sale ese?' }); this.balcon(1, 0, Ballestero, { grupo: 2 }); p(Mozo, 38, { grupo: 3 }); p(Caballero, 42, { grupo: 3 }); this.balcon(2, 1, Arquero, { grupo: 4 }); p(Lanza, 54, { grupo: 4 });
    p(Sargento, 68, { grupo: 5 }); p(Arquero2, 74, { grupo: 5 }); p(Bruto, 84, { grupo: 6 }); this.balcon(3, 0, Pavesero, { grupo: 6 }); p(Yelmo, 94, { grupo: 7 }); p(Mozo, 106, { grupo: 8 }); p(Sargento, 109, { grupo: 8 }); this.balcon(4, 1, Ballestero, { grupo: 8 }); p(Lanza, 117, { grupo: 9 }); p(Arquero, 122, { grupo: 9 }); this.balcon(5, 0, Arquero2, { grupo: 9 }); if (this.cp < 3 || !Partida.hechos.includes('campeonmoreria')) this.jefe = this.pone(Campeon, 148, { nombre: 'El Campeón de la escalera', frase: '¡A la muralla no sube nadie!' });
    this.fijos.forEach(o => this.elite(o)); if (this.cp < 2) { this.suelta('vida', 77 * TAM, 19 * TAM); this.sueltos[0].t0 = -9999; } }
  async empieza() { this.rotulo('La Morería', 'Al pie de la muralla'); if (this.cp) return; this.escena = true; await this.espera(900); const m = new Vecino(this, 'hombre', 9 * TAM, 'quieto', -1); m.dicho = true; await this.di(m, '¡Por la Virgen! ¡Un caballero que sale de la tierra!', 2600); await this.di(this.cid, 'Tranquilo, buen hombre. ¿Por dónde se sube a la muralla?', 2900); await this.di(m, 'Al fondo del barrio hay una escalera. Pero la guarda un gigante, señor.', 3300); this.escena = false; m.modo = 'huye'; m.enMarcha = true; m.dir = -1; m.vel = 90; }
  zona(c, x) { this.una('jefe', x > 136 && this.jefe && this.jefe.active && this.jefe.est !== 'muerto', async () => { await this.combate(this.jefe, '', 134 * TAM, 20.4 * TAM - 66); Partida.hechos.push('campeonmoreria'); this.suelta('vida', c.x + 40, 17 * TAM); UI.aviso('La escalera queda libre →', 2600); });
    this.una('fin', x > 170, async () => { this.escena = true; this.mirar(1); this.remata(6200); await this.di(c, 'La muralla. Aguantad, Doña Blanca: ya veo vuestra torre.', 3000); this.remata(2900); await this.golpeFinal(620); for (const n of [1, 2, 3, 4, 5]) { c.gesto = n; await this.espera(100); } await this.golpeFinal(); c.gesto = 7; this.brillo(); this.camaraTiembla(); son('choque'); Bocadillos.di(this, c, '¡Por Molina!', 1500, 82, 'clamor'); this.victoriaFase(3); this.sale('muralla'); }); }
}
Fases.registra('convento', Convento, ['f2']); Fases.registra('iglesia', Iglesia, ['comun', 'f2']); Fases.registra('cripta', Cripta, ['comun', 'f2']); Fases.registra('moreria', Moreria, ['comun', 'f2']);
