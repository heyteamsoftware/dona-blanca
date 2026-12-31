// La tropa: cinco soldados de espada, un lancero de calle, dos ballesteros y dos arqueros. Cada uno con su dibujo y su manera de pelear.
// Cuadros de los de espada: 0 en guardia, 1-3 andar, 4 alza, 5 golpe, 6 para, 7 tocado, 8 sin armas, 9 por los aires, 10 tendido, 11 se levanta
// Cuadros de los tiradores: 0 quieto, 1 apunta, 2 ha disparado, 3 sin armas, 4 tendido, 5 se levanta
// arriba: hasta dónde llega el tajo hacia arriba (solo en speedrun). vel: paso. cerca: a qué distancia ataca. largo: alcance del golpe. alza: aviso antes de pegar. tras: lo que tarda en reponerse. para: probabilidad de parar un golpe
const TROPA = {
  bruto: { vida: 6, vel: 30, cerca: 46, largo: 54, alza: 780, tras: 820, para: .16, rojo: true, alto: 60, paso: 6.5, arriba: 78 }, // mandoble: no se bloquea, hay que apartarse
  mozo: { vida: 3, vel: 64, cerca: 58, largo: 46, alza: 400, tras: 460, para: .22, salta: 210, paso: 7 }, // rápido: se tira a fondo
  yelmo: { vida: 6, vel: 25, cerca: 36, largo: 40, alza: 640, tras: 520, para: .72, alto: 56, paso: 5 }, // casi siempre se cubre: pide el ataque cargado
  sargento: { vida: 4, vel: 44, cerca: 38, largo: 40, alza: 500, tras: 420, para: .36, doble: true, paso: 6, arriba: 70 } // dos golpes seguidos
};
class Tropa extends Caballero {
  constructor(e, x, y, tex) { const T = TROPA[tex]; super(e, x, y, tex, T.vida); this.T = T; if (T.alto) this.alto = T.alto; }
  pose(n) { this.setTexture(this.base, { 2: 4, 3: 5, 4: 0 }[n] ?? n); }
  // Speedrun: el Bruto y el Sargento le pegan hacia arriba al que intenta saltarlos (brutosube.png, sargentosube.png: 0 se encoge, 1 golpea). Se encogen con destello rojo y sueltan el tajo por encima de la cabeza.
  // Se les puede pegar antes, o hacerles fallar y pasar mientras se reponen. Desde un tejado, o cualquier sitio más alto que ellos, se les pasa por encima
  paso() { if (!Modo.speedrun || !this.T.arriba || !this.scene.textures.exists(this.base + 'sube')) return super.paso();
    const e = this.scene, c = e.cid, dx = c.x - this.x, alto = this.y - c.y, suelo = c.enCurva || c.body.blocked.down || c.body.touching.down; if (suelo) this.apoyo = c.y;
    if (this.est === 'encoge') { this.setVelocityX(0); if (this.dt > 170) { this.pon('sube'); this.dado = false; this.setTexture(this.base + 'sube', 1); son('tajofuerte', this.x); } return; }
    if (this.est === 'sube') { this.setVelocityX(0); const r = new Phaser.Geom.Rectangle(this.x - 21, this.y - this.T.arriba, 42, this.T.arriba - 26);
      if (!this.dado && this.dt < 230 && !suelo && Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; const q = e.herir(1, c.x - this.lado, true); if (q === 'dano') { c.setVelocity(this.lado * 150, -110); e.fx.impacto(c.x, c.y - 10, this.lado, true); } }
      if (this.dt > 620) { this.pon('quieto'); this.pose(4); this.sigSube = e.t + 900; } return; }
    const viene = -Math.sign(dx) * c.body.velocity.x > 20;
    if ((this.est === 'quieto' || this.est === 'alza') && !suelo && viene && Math.abs(dx) < 48 && alto > 6 && alto < 90 && (this.apoyo ?? this.y) > this.y - 40 && e.t > (this.sigSube || 0)) { this.mira(); this.lado = Math.sign(dx) || -this.dir; this.otra = false; this.pon('encoge'); this.setVelocityX(0); this.setTexture(this.base + 'sube', 0); son('rojo', this.x); this.destello(ROJO, 90); return; }
    super.paso(); }
  // La lámina del golpe hacia arriba es más alta: el cuerpo se queda siempre a ras de suelo, venga de donde venga el cambio de dibujo
  setTexture(k, n) { super.setTexture(k, n); if (this.body && this.T && this.T.arriba) { this.body.setOffset((this.width - 14) / 2, this.height - 35);
      const sube = k === this.base + 'sube'; /* con la espada en alto va por delante de las barandillas de los balcones */ if (sube && this.fondo0 === undefined) { this.fondo0 = this.depth; this.setDepth(6.9); } else if (!sube && this.fondo0 !== undefined) { this.setDepth(this.fondo0); this.fondo0 = undefined; } } return this; }
  camina(v) { const e = this.scene; this.rec = (this.rec || 0) + v * e.d / 1000; const f = (this.rec / this.T.paso | 0) % 4; if (f !== this.fp) { this.fp = f; if (f % 2 === 0) e.fx.pisa(this, .3, 1); } this.setTexture(this.base, [1, 2, 3, 2][f]); }
}
class Bruto extends Tropa { constructor(e, x, y) { super(e, x, y, 'bruto'); } }
class Mozo extends Tropa { constructor(e, x, y) { super(e, x, y, 'mozo'); } }
class Yelmo extends Tropa { constructor(e, x, y) { super(e, x, y, 'yelmo'); } }
class Sargento extends Tropa { constructor(e, x, y) { super(e, x, y, 'sargento'); } }
const ESPADAS = [Caballero, Mozo, Sargento, Caballero, Bruto, Yelmo]; // de aquí saca el azar a los que salen por las puertas

// Lancero de calle: como el del puente, pero uno más de la tropa. Hay que bloquearle la lanza, o romperle la guardia con el ataque cargado
class Lanza extends Lancero {
  constructor(e, x, y) { super(e, x, y); this.vida = this.max = 4; }
  // Corta el paso: mientras viva no se le atraviesa, ni aunque esté aturdido o por los suelos. Hay que vencerlo o ir por los tejados
  preUpdate(t, d) { super.preUpdate(t, d); const e = this.scene, c = e && e.cid; if (!c || !c.body || !c.body.enable || !this.visible || this.oculto || this.est === 'muerto' || this.vida <= 0 || e.escena || e.fin || e.aura && !e.aura.ajena || c.y < this.y - 34 || c.y > this.y + 30) return;
    const dx = c.x - this.x, l = Math.sign(dx) || this.dir, A = 16; if (Math.abs(dx) >= A) return; c.x = this.x + l * A; if (c.body.velocity.x * l < 0) c.setVelocityX(0); }
  barra() { } reta() { Bocadillos.di(this.scene, this, '¡Atrás, o te ensarto!', 2000, 58); }
  golpeado(n, fuerte) { if (fuerte && this.est !== 'aturdido' && this.est !== 'muerto') { this.pon('aturdido'); this.setFrame(3); this.scene.fx.choque(this.x + this.dir * 14, this.y - 26, true); } return super.golpeado(n, fuerte); }
  morir(f) { Enemigo.prototype.morir.call(this, f); }
}

// Ballestero del pavés: el escudo a la espalda. Dispara recto, dos virotes seguidos
class Pavesero extends Ballestero {
  constructor(e, x, y) { super(e, x, y, 'pavesero', 4); }
  suelta(x, y, tiro) { tiro(x, y); this.scene.time.delayedCall(300, () => { if (this.active && this.est !== 'muerto' && !this.reac) tiro(x, y); }); }
}
// Arqueros: la flecha sube y cae en arco sobre donde está el Cid. rafaga: cuántas suelta
class Arquero extends Ballestero {
  constructor(e, x, y, tex = 'arquero', rafaga = 1) { super(e, x, y, tex, 3); this.rafaga = rafaga; this.arco = true; }
  suelta() { const e = this.scene, uno = i => { if (!this.active || this.est === 'muerto' || this.reac) return; const c = e.cid, x = this.x + this.dir * 8, y = this.y - 34, lleva = Modo.speedrun && this.tejado ? Math.max(.85, Math.min(1.2, Math.abs(c.x - x) / 150)) : .35 /* en speedrun, desde los tejados, apuntan a donde va a estar */, dx = c.x + c.body.velocity.x * lleva + (i ? this.dir * -26 * i : 0) - x, dy = c.y - 14 - y, T = Math.max(.85, Math.min(1.45, Math.abs(dx) / 150)), G = 560; e.dispara(x, y, dx / T, (dy - G * T * T / 2) / T, G); }; for (let i = 0; i < this.rafaga; i++) i ? e.time.delayedCall(i * 260, () => uno(i)) : uno(0); }
}
class Arquero2 extends Arquero { constructor(e, x, y) { super(e, x, y, 'arquero2', 2); } }

Object.assign(REACCION, Object.fromEntries(Object.keys(TROPA).map(k => [k, { tex: k, golpes: [7, 7], aire: 9, suelo: 10, sentado: 11, levanta: 11 }])), Object.fromEntries(['virotero', 'pavesero', 'arquero', 'arquero2'].map(k => [k, { tex: k, golpes: [3, 3], aire: 3, suelo: 4, sentado: 5, levanta: 5 }])));

function arteTropa(e) {
  hoja(e, 'flecha', 22, 7, [p => { p(3, 3, 15, 1, '#a0643a'); p(17, 2, 2, 3, '#c9ced6'); p(19, 3, 2, 1, '#f2f6fa'); p(1, 1, 4, 1, '#d8432e'); p(1, 5, 4, 1, '#d8432e'); p(2, 2, 3, 3, '#ece0cc'); }]);
  hoja(e, 'mandoblesuelto', 44, 9, [p => { p(13, 3, 28, 2, '#dfe6ee'); p(13, 5, 26, 1, '#8d97a8'); p(41, 4, 2, 1, '#f2f6fa'); p(10, 0, 3, 9, '#d9a441'); p(3, 3, 7, 3, '#6b3d22'); p(1, 2, 3, 5, '#d9a441'); }]);
  hoja(e, 'alfanjesuelto', 24, 9, [p => { p(8, 3, 6, 2, '#dfe6ee'); p(13, 3, 6, 3, '#dfe6ee'); p(18, 4, 4, 3, '#c9ced6'); p(8, 5, 6, 1, '#8d97a8'); p(6, 1, 2, 6, '#d9a441'); p(1, 3, 5, 2, '#6b3d22'); }]);
  hoja(e, 'rodelasuelta', 13, 13, [p => { p(3, 1, 7, 11, '#a8322c'); p(1, 3, 11, 7, '#a8322c'); p(3, 2, 6, 3, '#d0503c'); p(5, 5, 3, 3, '#f2c14e'); }]);
  hoja(e, 'dagasuelta', 16, 6, [p => { p(6, 2, 8, 1, '#f2f6fa'); p(6, 3, 7, 1, '#8d97a8'); p(5, 1, 1, 4, '#d9a441'); p(1, 2, 4, 2, '#3b2218'); }]);
  hoja(e, 'arcosuelto', 40, 8, [p => { for (let x = 1; x < 39; x++) { const u = (x - 20) / 19, y = Math.round(5 - 4 * (1 - u * u)); p(x, y, 1, 2, x > 16 && x < 24 ? '#6b3d22' : '#a0643a'); } p(1, 6, 38, 1, '#d9ccb0'); }]);
}
