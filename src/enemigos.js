// Regla del juego: destello BLANCO = se bloquea agachado con el escudo; destello ROJO = hay que esquivar.
const BLANCO = 0xffffff, ROJO = 0xff3a2a;
class Enemigo extends Phaser.Physics.Arcade.Sprite {
  constructor(e, x, y, tex, vida, w, h, ox = (e.textures.getFrame(tex, 0).width - w) / 2, oy = e.textures.getFrame(tex, 0).height - 1 - h) { // el cuerpo va centrado y a ras de suelo, sea cual sea el tamaño del dibujo
    super(e, x, y, tex, 0); e.add.existing(this); e.physics.add.existing(this); this.setOrigin(.5, 1); this.body.setSize(w, h).setOffset(ox, oy); this.vida = this.max = vida; this.base = tex; this.est = 'quieto'; this.t0 = e.t; this.dir = -1; this.setDepth(5); }
  pon(est) { this.est = est; this.t0 = this.scene.t; }
  get dt() { return this.scene.t - this.t0; }
  mira() { this.dir = this.scene.cid.x < this.x ? -1 : 1; this.setFlipX(this.dir < 0); }
  destello(c, ms = 110) { this.setTintFill(c); this.scene.time.delayedCall(ms, () => this.active && this.clearTint()); }
  avisa(rojo) { son(rojo ? 'rojo' : 'aviso', this.x); this.destello(rojo ? ROJO : BLANCO, 160); }
  toca(dano = 1) { const c = this.scene.cid; if (this.body.enable && Phaser.Geom.Intersects.RectangleToRectangle(this.getCuerpo(), c.getCuerpo())) return this.scene.herir(dano, this.x, false); return null; }
  // Al ver al Cid, suelta una frase de su zona (sin pisarse con otras)
  saluda() { const e = this.scene; if (this.saludo || e.t < (e.proximaFrase || 0) || Math.abs(e.cid.x - this.x) > 165) return; this.saludo = true; e.proximaFrase = e.t + 1900; Bocadillos.di(e, this, this.frase || alAzar(FRASES[this.zona || 'calle'], e), 2300, this.alto || 54); }
  getCuerpo() { const b = this.body; return new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height); }
}
class Ballestero extends Enemigo {
  constructor(e, x, y, tex = 'ballestero', vida = 3) { super(e, x, y, tex, vida, 14, 34); this.body.setImmovable(true); }
  suelta(x, y, tiro) { tiro(x, y); } // el virote sale recto
  paso() { const c = this.scene.cid, dx = Math.abs(c.x - this.x), dy = Math.abs(c.y - this.y); this.mira(); if (this.tejado && c.y > this.y + 62) { this.pon('quieto'); this.setFrame(0); return; } // el del tejado solo mira a los tejados
    this.saluda(); if (this.caza && this.x !== (this.puesto ??= this.scene.plazaX + (this.dir > 0 ? 22 : 362))) { const m = this.puesto - this.x; if (Math.abs(m) > 3) { this.x += Math.sign(m) * 1.1; this.t0 = this.scene.t; return; } }
    if (this.est === 'quieto' && dx < (this.caza ? 400 : this.terraza ? 175 : 190) && (this.terraza || this.caza || dy < 44) && this.dt > (this.terraza ? 2400 : 1700) && this.scene.turno(this, 1500)) { this.pon('apunta'); this.setFrame(1); this.avisa(); this.arenga(); }
    if (this.est === 'apunta' && this.dt > 640) { this.pon('quieto'); this.setFrame(this.base === 'ballestero' ? 0 : 2); this.suelta(this.x + this.dir * 20, this.y - 24, (x, y) => { if (this.terraza || dy > 30) { const a = Math.atan2(c.y - 15 - y, c.x - x); this.scene.dispara(x, y, Math.cos(a) * 138, Math.sin(a) * 138); } else this.scene.dispara(x, y, this.dir * 150); }); }
    if (this.est === 'quieto' && this.base !== 'ballestero' && this.dt > 520) this.setFrame(0);
    if (dx < 18) this.toca(); }
}
// Caballero del rey, con las armas de Castilla y León: se acerca, alza la espada (destello blanco) y da un tajo que el escudo para
class Caballero extends Enemigo {
  constructor(e, x, y, tex = 'caballero', vida = 4) { super(e, x, y, tex, vida, 14, 34); this.body.setImmovable(true); this.T = { vel: 38, cerca: 36, largo: 38, alza: 560, tras: 380, para: .42 }; }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x), cerca = Math.abs(c.y - this.y) < 40; this.saluda();
    // En la plaza saben subir escalones y encaramarse a los puestos
    if (this.caza && this.est === 'quieto') { const b = this.body, suelo = b.blocked.down || b.touching.down; if (!suelo) { this.setVelocityX(this.dir * 62); if (this.base === 'caballero') this.setTexture('soldado', 3); else this.setTexture(this.base, 1); return; } if (this.dt > 500 && ((b.blocked.left && this.dir < 0) || (b.blocked.right && this.dir > 0) || (c.y < this.y - 28 && dx < 64 && dx > 8))) { this.mira(); this.setVelocity(this.dir * 62, c.y < this.y - 44 ? -352 : -270); this.pegado = false; this.t0 = e.t; return; } }
    switch (this.est) {
      case 'quieto': { const va = this.caza || (dx < 150 && Math.abs(c.y - this.y) < 60); if (va && dx > 6) this.mira();
        const anda = va && dx > 26 && e.hayPiso(this.x + this.dir * 10, this.y + 4); const T = this.T; this.setVelocityX(anda ? this.dir * T.vel : 0); if (anda) this.camina(T.vel); else this.pose(4);
        if (dx < T.cerca && cerca && this.dt > 700 && e.turno(this, 1500)) { this.pon('alza'); this.setVelocityX(0); this.pose(2); this.avisa(T.rojo); this.arenga(); } break; }
      case 'alza': if (this.dt > this.T.alza) { this.pon('tajo'); this.pose(3); this.dado = false; son(this.T.rojo ? 'tajofuerte' : 'tajo', this.x); if (this.T.salta && e.hayPiso(this.x + this.dir * 30, this.y + 4) && !this.terraza) this.setVelocityX(this.dir * this.T.salta); } break;
      case 'tajo': if (!this.dado && this.dt < 140) { const L = this.T.largo, r = new Phaser.Geom.Rectangle(this.dir > 0 ? this.x : this.x - L, this.y - 32, L, 18); if (Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; if (e.herir(1, this.x, !!this.T.rojo) === 'bloqueo') { this.otra = false; this.pon('retrocede'); this.pose(2); this.setVelocityX(-this.dir * 80); break; } } }
        if (this.T.salta && this.dt > 150) this.setVelocityX(0); if (this.T.doble && !this.otra && this.dt > 210) { this.otra = true; this.pon('alza'); this.t0 = e.t - this.T.alza + 190; this.pose(2); break; } // el segundo golpe llega enseguida
        if (this.dt > this.T.tras) { this.otra = false; this.pon('quieto'); } break;
      case 'retrocede': if (this.dt > 160) this.setVelocityX(0); if (this.dt > 750) this.pon('quieto'); break; // bloqueado: queda abierto
    } }
  pose(n) { this.setTexture('caballero', n); }
  // El paso avanza con la distancia recorrida: así los pies no patinan
  camina(v) { const e = this.scene; this.rec = (this.rec || 0) + v * e.d / 1000; const f = (this.rec / 4.6 | 0) % 8; if (f !== this.fp) { this.fp = f; if (f === 0 || f === 4) e.fx.pisa(this, .3, 1); } this.setTexture('soldado', f); }
}
// Hombre de armas: grande y lento. Se cubre tras el escudo a ratos y golpea con la maza (rojo: hay que apartarse). Al fallar, la maza queda clavada
class Macero extends Enemigo {
  constructor(e, x, y) { super(e, x, y, 'macero', 5, 24, 50); this.setFrame(8); this.body.setImmovable(true); this.alto = 74; this.setDepth(4.9); this.cubre = e.t + 1500; }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x), va = this.caza || (dx < 165 && Math.abs(c.y - this.y) < 70); this.saluda();
    switch (this.est) {
      case 'quieto': { if (va && dx > 8) this.mira(); const anda = va && dx > 40 && e.hayPiso(this.x + this.dir * 14, this.y + 4); this.setVelocityX(anda ? this.dir * 27 : 0);
        if (anda) { this.rec = (this.rec || 0) + 27 * e.d / 1000; const f = (this.rec / 6.2 | 0) % 8; if (f !== this.fp) { this.fp = f; if (f % 4 === 0) { e.fx.pisa(this, 1.1, 4); } } this.setFrame(f); } else this.setFrame(8);
        if (va && dx < 130 && e.t > this.cubre && Math.abs(this.x - e.cameras.main.scrollX - 192) < 150) { this.pon('cubre'); this.setVelocityX(0); this.setFrame(9); son('bloqueo', this.x, .35); break; }
        if (dx < 56 && Math.abs(c.y - this.y) < 50 && this.dt > 800 && e.turno(this, 1800)) { this.pon('alza'); this.setVelocityX(0); this.setFrame(12); this.avisa(true); this.arenga(); } break; }
      case 'cubre': this.mira(); this.setFrame(this.dt < 120 || this.dt > 1390 ? 9 : e.t < (this.tocado || 0) ? 11 : 10); if (this.dt > 1500) { this.cubre = e.t + 2600; this.pon('quieto'); this.t0 -= 300; } break;
      case 'alza': this.setFrame(this.dt < 300 ? 12 : 13); if (this.dt > 820) { this.pon('mazazo'); this.setFrame(14); this.dado = false; son('maza', this.x); e.camaraTiembla(); e.fx.polvo(this.x + this.dir * 40, this.y, 8); } break;
      case 'mazazo': if (!this.dado && this.dt < 130) { const r = new Phaser.Geom.Rectangle(this.dir > 0 ? this.x + 4 : this.x - 58, this.y - 40, 54, 40); if (Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; e.herir(1, this.x, true); } } if (this.dt > 950) this.pon('quieto'); break;
      case 'aturdido': this.setFrame(15); this.setVelocityX(0); if (this.dt > 620) this.pon('quieto'); break;
    } }
  golpeado(n, fuerte) { const e = this.scene, c = e.cid; if (this.est === 'muerto') return false;
    if (this.est === 'cubre' && fuerte) { this.pon('aturdido'); son('tonelroto', this.x); e.fx.choque(this.x + this.dir * 20, this.y - 32, true); } // el ataque cargado le abre la guardia
    else if (this.est === 'cubre' && Math.sign(c.x - this.x || 1) === this.dir) { this.tocado = e.t + 170; son('bloqueo', this.x); e.chispas(this.x + this.dir * 22, this.y - 30, 0xffe7b0, 8); c.retro = e.t + 170; c.vRetro = this.dir * 150; if (!e.pistaMacero) { e.pistaMacero = true; UI.aviso('Tras el escudo no le haces nada. Espera a que falle o carga el ataque', 3400); } return false; }
    const caido = this.est === 'mazazo'; const r = super.golpeado(n, fuerte); if (this.vida > 0 && (fuerte || (caido && this.vida % 2 === 0))) this.pon('aturdido'); return r; }
}
class Cuervo extends Enemigo {
  constructor(e, x, y) { super(e, x, y, 'cuervo', 1, 18, 10, undefined, (e.textures.getFrame('cuervo', 0).height - 10) / 2); this.body.setAllowGravity(false); this.y0 = y; }
  paso() { const e = this.scene, c = e.cid; this.setFrame((e.t / 130 | 0) % 2);
    if (this.est === 'quieto') { this.mira(); if (Math.abs(c.x - this.x) < 165) { this.pon('vuela'); this.y1 = c.y - 20; } return; }
    this.setVelocityX(this.dir * 95); const k = Math.min(1, this.dt / 800); this.y = this.y0 + (this.y1 - this.y0) * k * k * (3 - 2 * k) + Math.sin(this.dt / 170) * 7; this.toca(); if (this.dt > 6000) this.destroy(); }
}
// Minijefe: solo es vulnerable tras bloquearle la lanza (o al fallar la estocada)
class Lancero extends Enemigo {
  constructor(e, x, y) { super(e, x, y, 'lancero', 6, 18, 36); this.body.setImmovable(true); this.setFlipX(true); this.nombre = 'El Lancero del Puente'; }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x);
    if (this.est !== 'aturdido' && this.est !== 'pincha') this.mira();
    if (dx < 170 && Math.abs(c.y - this.y) < 40 && !this.visto) { this.visto = true; this.reta(); } if (!this.visto) return; this.barra();
    if (this.est === 'quieto') { this.setFrame(0); this.setVelocityX(dx > 46 ? this.dir * 30 : 0); if (dx < 62 && this.dt > 950) { this.pon('carga'); this.setVelocityX(0); this.setFrame(1); this.avisa(); } }
    if (this.est === 'carga' && this.dt > 580) { this.pon('pincha'); this.setFrame(2); this.dado = false; son('tajo', this.x); }
    if (this.est === 'pincha') { if (!this.dado && this.dt < 180) { const r = new Phaser.Geom.Rectangle(this.dir > 0 ? this.x : this.x - 58, this.y - 26, 58, 10); if (Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; if (e.herir(1, this.x, false) === 'bloqueo') { this.pon('aturdido'); this.setFrame(3); UI.aviso('¡Bloqueado! Ataca ahora', 1200); } } } if (this.dt > 420) this.pon('quieto'); }
    if (this.est === 'aturdido' && this.dt > 1900) this.pon('quieto'); }
  reta() { Bocadillos.di(this.scene, this, '¡El puente está cerrado! ¡Paga el pontazgo!', 2600, 58); }
  barra() { UI.jefe(this.nombre, this.vida / this.max); }
  golpeado(n, fuerte) { if (this.est === 'aturdido') return super.golpeado(n > 1 ? 2 : n, fuerte); son('bloqueo', this.x); this.scene.chispas(this.x + this.dir * 12, this.y - 22, 0xffffff, 5); if (!this.pista) { this.pista = true; UI.aviso('Su guardia es firme. Agáchate, bloquea la lanza y responde', 3600); } return false; }
  morir() { const e = this.scene; UI.jefe(null); Bocadillos.di(e, { x: this.x, y: this.y, active: true }, 'Pasa… Pero en el agua hay algo peor que yo.', 3000, 54); super.morir(); e.abrePaso(); e.time.delayedCall(2600, () => e.hecho('lancero')); }
}
// Jefe: asoma tras el puente. Mirada (blanco, se refleja) y picotazo (rojo, se esquiva)
class Basilisco extends Enemigo {
  constructor(e, x0, x1, suelo) { super(e, x1 - 60, suelo + 126, 'basilisco', 10, 34, 34); this.body.setAllowGravity(false); this.body.enable = false; this.x0 = x0; this.x1 = x1; this.suelo = suelo; this.setDepth(2); this.pon('hundido'); this.n = 0; this.rayo = e.add.graphics().setDepth(8); this.sombra = e.add.rectangle(0, suelo - 1, 46, 3, ROJO).setDepth(8).setVisible(false); }
  paso() { const e = this.scene, c = e.cid, arriba = this.suelo + 10, fondo = this.suelo + 126; this.rayo.clear(); this.setVisible(this.est !== 'hundido'); if (this.est !== 'asoma') UI.jefe('El Basilisco del Gallo', this.vida / this.max); const furia = this.vida < 4 ? .85 : 1;
    switch (this.est) {
      case 'asoma': { // entrada: k la marca el grito del Cid. Sube a tirones, chorreando agua
        const k = this.k * this.k * (3 - 2 * this.k), t = this.x1 - 46; this.x = t + Math.sin(e.t / 260) * 1.6; this.dir = -1; this.setFlipX(true); this.setFrame(0); this.y = Phaser.Math.Linear(this.suelo + 112, arriba, k) + Math.sin(e.t / 420) * 2.5;
        if (e.t > (this.gotea || 0)) { this.gotea = e.t + 90; e.fx.goteo(this.x + Phaser.Math.Between(-22, 22), this.suelo - 4 - 60 * k * Math.random(), 1); } if (e.t > (this.olea || 0)) { this.olea = e.t + 2300; e.fx.oleada(this.x); } break; }
      case 'ruge': if (!this.rugio) { this.rugio = true; son('rugido', this.x); vibra(400, 1); e.camaraTiembla(); e.fx.oleada(this.x); this.setFrame(1); } this.x = this.x1 - 46 + Math.sin(e.t / 28) * 1.5; if (this.dt > 900) { this.x = this.x1 - 46; this.n = 1; this.ataque = 'mirada'; this.mira(); this.pon('avisa'); this.avisa(false); this.objetivo = c.x; } break;
      case 'hundido': if (this.dt > 650 * furia) { this.ataque = this.n++ % 2 ? 'pico' : 'mirada'; const m = (this.x0 + this.x1) / 2; this.x = this.ataque === 'mirada' ? (c.x < m ? this.x1 - 46 : this.x0 + 46) : Phaser.Math.Clamp(c.x + (c.x < m ? 80 : -80), this.x0 + 46, this.x1 - 46); this.mira(); this.setFrame(0); this.setDepth(2); this.ola = false; this.pon('sube'); } break;
      case 'sube': if (this.dt < 400) e.fx.goteo(this.x + Phaser.Math.Between(-20, 20), this.suelo - 4, 2); if (!this.ola) { this.ola = true; e.fx.oleada(this.x); son('acecho', this.x); } this.y = Phaser.Math.Linear(fondo, arriba, Math.min(1, this.dt / 420)); if (this.dt > 520) { this.pon('avisa'); this.avisa(this.ataque === 'pico'); this.objetivo = c.x; if (this.ataque === 'mirada') this.setFrame(1); else this.sombra.setVisible(true); } break;
      case 'avisa':
        if (this.ataque === 'pico') { if (this.dt < 460 * furia) this.objetivo = Phaser.Math.Clamp(c.x, this.x0 + 24, this.x1 - 24); this.sombra.x = this.objetivo; this.sombra.setAlpha((e.t / 60 | 0) % 2 ? 1 : .4); if (this.dt > 940 * furia) { this.pon('pico'); this.setFrame(3); this.xa = this.x; this.dado = false; } }
        else if (this.dt > 820 * furia) { this.pon('mirada'); this.bloq = 0; son('mirada', this.x); } break;
      case 'mirada': { const ox = this.x + this.dir * 7, oy = this.y - 97, ty = this.suelo - 14, tx = Phaser.Math.Clamp(c.x, this.x0, this.x1), i = (e.t / 45 | 0) % 2; this.rayo.lineStyle(i ? 7 : 4, 0xf7f0a0, .55).lineBetween(ox, oy, tx, ty).lineStyle(2, 0xffffff, 1).lineBetween(ox, oy, tx, ty);
        if (this.dt > 130) { const r = e.herir(1, this.x, false, 'rayo'); if (r === 'bloqueo') { e.fx.reflejo(c.x + c.dir * 17, c.y - 17, ox, oy); this.pon('aturdido'); this.setFrame(2); e.camaraTiembla(); UI.aviso('¡La mirada rebota en tu escudo!', 1300); this.body.enable = true; this.y = this.suelo + 26; this.cuerpoBajo(); break; } }
        if (this.dt > 700) this.pon('baja'); break; }
      case 'pico': { const k = Math.min(1, this.dt / 150); this.x = Phaser.Math.Linear(this.xa, this.objetivo - this.dir * 46, k); this.y = Phaser.Math.Linear(arriba, this.suelo + 26, k); if (k > .5 && !this.dado && Math.abs(c.x - this.objetivo) < 22 && c.y > this.suelo - 34) { this.dado = true; e.herir(1, this.x, true); }
        if (k === 1) { e.camaraTiembla(); son('picotazo', this.x); vibra(70, 1); e.para(60); e.fx.polvo(this.objetivo - 8, this.suelo, 7); e.fx.polvo(this.objetivo + 8, this.suelo, 7); this.sombra.setVisible(false); this.setFrame(2); this.y = this.suelo + 26; this.x = Phaser.Math.Clamp(this.objetivo - this.dir * 40, this.x0 + 40, this.x1 - 40); this.body.enable = true; this.cuerpoBajo(); this.pon('aturdido'); } break; }
      case 'aturdido': if (this.dt > (this.ataque === 'pico' ? 2000 : 2700)) { this.body.enable = false; this.pon('baja'); } break;
      case 'baja': this.y = Phaser.Math.Linear(this.suelo + 26, fondo, Math.min(1, this.dt / 350)); if (this.dt > 360) this.pon('hundido'); break;
    } }
  cuerpoBajo() { this.body.setSize(42, 46).setOffset(this.dir > 0 ? 58 : 28, 47); /* la cabeza caída */ }
  golpeado(n, fuerte) { return this.est === 'aturdido' ? super.golpeado(n > 1 ? 2 : n, fuerte) : false; }
  morir() { this.pon('muerto'); this.body.enable = false; this.rayo.clear(); this.sombra.setVisible(false); UI.jefe(null); this.grita(true); vibra(600, 1); const e = this.scene; for (let i = 0; i < 8; i++) e.time.delayedCall(i * 160, () => { e.chispas(this.x + Phaser.Math.Between(-24, 24), this.suelo - Phaser.Math.Between(5, 70), i % 2 ? 0xd83a34 : 0xf2c14e, 12); e.camaraTiembla(); }); this.setFrame(2); this.setFlipX(this.dir < 0);
    // Se desploma sobre el puente, resbala y el río se la lleva. La victoria llega cuando ya no se ve
    e.tweens.add({ targets: this, y: this.suelo + 30, duration: 900, ease: 'Bounce.easeOut', onComplete: () => { this.setTint(0xa79fb0); e.time.delayedCall(650, () => { let gota = 0; e.tweens.add({ targets: this, y: this.suelo + 150, angle: -this.dir * 16, duration: 1900, ease: 'Quad.easeIn', onUpdate: () => { if (e.t > gota) { gota = e.t + 60; e.fx.goteo(this.x + Phaser.Math.Between(-26, 26), RIO + 4, 3); } }, onComplete: () => { e.fx.oleada(this.x); son('agua', this.x); e.camaraTiembla(); [0, 260, 560, 900].forEach(ms => e.time.delayedCall(ms, () => e.fx.goteo(this.x + Phaser.Math.Between(-16, 16), RIO + 6, 4))); this.setVisible(false); e.time.delayedCall(950, () => { this.destroy(); e.victoria(); }); } }); }); } }); }
}
