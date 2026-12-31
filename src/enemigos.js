// Regla del juego: destello BLANCO = se bloquea agachado con el escudo; destello ROJO = hay que esquivar.
const BLANCO = 0xffffff, ROJO = 0xff3a2a;
// La suerte de los enemigos. En normal y difícil es azar de verdad. En speedrun, cada decisión sale siempre de la misma lista, para que todas las carreras sean iguales:
// cada cosa que se decide tiene su propia lista, y así da igual el orden en que ocurran o lo rápida que vaya la máquina. Lo que solo es adorno (polvo, chispas, voces) sigue con Math.random
const Azar = { veces: {}, semilla: 1286, placas: {},
  empieza(k) { this.veces = {}; this.placas = {}; this.donde = k; },
  fijo(txt) { let h = 2166136261 ^ this.semilla; for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; },
  de(que) { if (!Modo.speedrun) return Math.random(); const n = this.veces[que] = (this.veces[que] || 0) + 1; return this.fijo(this.donde + '|' + que + '|' + n); },
  placa(q, x) { const k = q + Math.round(x / 4), n = this.placas[k] = (this.placas[k] || 0) + 1; return k + '.' + n + '.'; } };
class Enemigo extends Phaser.Physics.Arcade.Sprite {
  constructor(e, x, y, tex, vida, w, h, ox = (e.textures.getFrame(tex, 0).width - w) / 2, oy = e.textures.getFrame(tex, 0).height - 1 - h) { // el cuerpo va centrado y a ras de suelo, sea cual sea el tamaño del dibujo
    super(e, x, y, tex, 0); e.add.existing(this); e.physics.add.existing(this); this.setOrigin(.5, 1); this.body.setSize(w, h).setOffset(ox, oy); this.vida = this.max = vida; this.base = tex; this.est = 'quieto'; this.t0 = e.t; this.dir = -1; this.setDepth(5); this.placa = Azar.placa(tex, x); }
  azar(que) { return Azar.de(this.placa + que); }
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
  // espera entre tiros, tiempo apuntando, velocidad del virote y distancia a la que ve. En speedrun los tejados no son un atajo gratis: ahí tiran antes, más seguido y adelantándose a la carrera
  get R() { const v = this.terraza ? 138 : 150; if (Modo.speedrun && this.tejado) return { espera: 1150, apunta: 430, v: 215, ve: 235, adelanta: true, turno: 0 }; if (Modo.speedrun && this.terraza) return { espera: 1700, apunta: 540, v: 170, ve: 190, turno: 1100 }; return { espera: this.terraza ? 2400 : 1700, apunta: 640, v, ve: this.terraza ? 175 : 190, turno: 1500 }; }
  constructor(e, x, y, tex = 'virotero', vida = 3) { super(e, x, y, tex, vida, 14, 34); this.body.setImmovable(true); }
  suelta(x, y, tiro) { tiro(x, y); } // el virote sale recto
  paso() { const c = this.scene.cid, dx = Math.abs(c.x - this.x), dy = Math.abs(c.y - this.y), R = this.R; this.mira(); if (this.tejado && c.y > this.y + 62) { this.pon('quieto'); this.setFrame(0); return; } // el del tejado solo mira a los tejados
    this.saluda(); if (this.caza && this.x !== (this.puesto ??= this.scene.plazaX + (this.dir > 0 ? 22 : 362))) { const m = this.puesto - this.x; if (Math.abs(m) > 3) { this.x += Math.sign(m) * 1.1; this.t0 = this.scene.t; return; } }
    if (this.est === 'quieto' && dx < (this.caza ? 400 : this.scene.alcance || R.ve) && (this.terraza || this.caza || dy < 44) && this.dt > R.espera && (!this.scene.alcance || this.y - 44 > this.scene.cameras.main.worldView.y && (!this.scene.soloALaVista || Math.abs(this.x - this.scene.cameras.main.worldView.centerX) < 176 + ladoVisto())) && (!R.turno || this.scene.turno(this, R.turno))) { this.pon('apunta'); this.setFrame(1); this.avisa(); this.arenga(); }
    if (this.est === 'apunta' && this.dt > R.apunta) { this.pon('quieto'); this.setFrame(2); this.suelta(this.x + this.dir * 20, this.y - 24, (x, y) => { if (this.terraza || dy > 30) { const T = R.adelanta ? Math.min(.8, Math.hypot(c.x - x, c.y - y) / R.v) : 0, a = Math.atan2(c.y - 15 - y, c.x + c.body.velocity.x * T - x); this.scene.dispara(x, y, Math.cos(a) * R.v, Math.sin(a) * R.v); } else this.scene.dispara(x, y, this.dir * R.v); }); }
    if (this.est === 'quieto' && this.dt > 520) this.setFrame(0);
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
  get E() { return 1; } // tamaño: los Gemelos de la Torre son más grandes y llegan más lejos
  constructor(e, x, y) { super(e, x, y, 'macero', 5, 24, 50); this.setFrame(8); this.body.setImmovable(true); this.alto = 74; this.setDepth(4.9); this.cubre = e.t + 1500; }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x), va = this.caza || (dx < 165 && Math.abs(c.y - this.y) < 70); this.saluda();
    switch (this.est) {
      case 'quieto': { if (va && dx > 8) this.mira(); const anda = va && dx > 40 * this.E && e.hayPiso(this.x + this.dir * 14, this.y + 4); this.setVelocityX(anda ? this.dir * 27 : 0);
        if (anda) { this.rec = (this.rec || 0) + 27 * e.d / 1000; const f = (this.rec / 6.2 | 0) % 8; if (f !== this.fp) { this.fp = f; if (f % 4 === 0) { e.fx.pisa(this, 1.1, 4); } } this.setFrame(f); } else this.setFrame(8);
        if (va && dx < 130 && e.t > this.cubre && Math.abs(this.x - e.cameras.main.scrollX - 192) < 150) { this.pon('cubre'); this.setVelocityX(0); this.setFrame(9); son('bloqueo', this.x, .35); break; }
        if (dx < 56 * this.E && Math.abs(c.y - this.y) < 50 && this.dt > (this.ritmo ? 380 : 800) && e.turno(this, this.ritmo || 1800)) { this.pon('alza'); this.setVelocityX(0); this.setFrame(12); this.avisa(true); this.arenga(); } break; }
      case 'cubre': this.mira(); this.setFrame(this.dt < 120 || this.dt > 1390 ? 9 : e.t < (this.tocado || 0) ? 11 : 10); if (this.dt > 1500) { this.cubre = e.t + 2600; this.pon('quieto'); this.t0 -= 300; } break;
      case 'alza': this.setFrame(this.dt < 300 ? 12 : 13); if (this.dt > 820) { this.pon('mazazo'); this.setFrame(14); this.dado = false; son('maza', this.x); e.camaraTiembla(); e.fx.polvo(this.x + this.dir * 40 * this.E, this.y, 8); } break;
      case 'mazazo': if (!this.dado && this.dt < 130) { const r = new Phaser.Geom.Rectangle(this.dir > 0 ? this.x + 4 : this.x - 4 - 54 * this.E, this.y - 40, 54 * this.E, 40); if (Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; e.herir(1, this.x, true); } } if (this.dt > 950) this.pon('quieto'); break;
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
    const enSuelo = c.enCurva || c.body.blocked.down || c.body.touching.down; if (enSuelo) this.apoyo = c.y; if (this.est === 'alto') return this.ensarta(c, enSuelo);
    if (this.est !== 'aturdido' && this.est !== 'pincha') this.mira();
    if (dx < 170 && Math.abs(c.y - this.y) < 40 && !this.visto) { this.visto = true; this.reta(); } if (!this.visto) return; this.barra(); if (!enSuelo && this.saltan(c, dx)) return;
    if (this.est === 'quieto') { this.setFrame(0); this.setVelocityX(dx > 46 ? this.dir * 30 : 0); if (dx < 62 && this.dt > 950) { this.pon('carga'); this.setVelocityX(0); this.setFrame(1); this.avisa(); } }
    if (this.est === 'carga' && this.dt > 580) { this.pon('pincha'); this.setFrame(2); this.dado = false; son('tajo', this.x); }
    if (this.est === 'pincha') { if (!this.dado && this.dt < 180) { const r = new Phaser.Geom.Rectangle(this.dir > 0 ? this.x : this.x - 58, this.y - 26, 58, 10); if (Phaser.Geom.Intersects.RectangleToRectangle(r, c.getCuerpo())) { this.dado = true; if (e.herir(1, this.x, false) === 'bloqueo') { this.pon('aturdido'); this.setFrame(3); UI.aviso('¡Bloqueado! Ataca ahora', 1200); } } } if (this.dt > 420) this.pon('quieto'); }
    if (this.est === 'aturdido' && this.dt > 1900) this.pon('quieto'); }
  // No se le puede saltar: a quien lo intenta desde el suelo le pone la lanza en alto, lo sigue con la punta y lo devuelve por donde venía. Solo se le pasa por encima desde un tejado (o cualquier sitio más alto que él)
  saltan(c, dx) { const alto = this.y - c.y, va = Math.sign(this.x - c.x) * c.body.velocity.x > 20; if ((this.apoyo ?? this.y) < this.y - 40 || alto < 8 || alto > 100 || this.est === 'muerto') return false;
    if (this.est === 'aturdido' ? !(dx < 15 && alto > 26) : !(dx < 34 || dx < 74 && va)) return false; /* aturdido, solo si de verdad le está pasando por encima */
    this.lado = Math.sign(c.x - c.body.velocity.x * .05 - this.x) || -this.dir; this.dir = this.lado; this.setFlipX(this.dir < 0); this.pon('alto'); this.dado = false; this.setVelocityX(0); son('rojo', this.x); this.destello(ROJO, 70); this.postura = this.angulo(c); this.sube(this.postura); return true; }
  // Tres inclinaciones (lancerosube.png): 0-2 encogido, 3-5 clavando. PUNTAS: dónde queda la punta al clavar, desde los pies
  angulo(c) { const a = Math.atan2(this.y - 20 - (c.y - 8), Math.abs(c.x - this.x)); return a < .62 ? 0 : a < 1.02 ? 1 : 2; }
  sube(n) { if (this.scene.textures.exists('lancerosube')) { this.setTexture('lancerosube', n); this.body.setOffset(47, 43); } }
  // Se encoge siguiéndolo con la vista, da un paso para ponerle la punta debajo y clava. Después se queda un momento con la lanza en alto y la recoge
  ensarta(c, enSuelo) { const e = this.scene, dx = c.x - this.x, PUNTAS = [[41, 49], [30, 63], [17, 72]]; if (!this.dado) { this.postura = this.angulo(c); if (Math.abs(dx) > 5 && Math.sign(dx) !== this.dir) { this.dir = Math.sign(dx); this.setFlipX(this.dir < 0); } }
    const [px, py] = PUNTAS[this.postura], falta = dx - this.dir * px, clava = this.dado ? this.dt < 420 : this.dt > 70; this.sube(this.postura + (clava ? 3 : 0)); this.setVelocityX(!this.dado && !enSuelo && Math.abs(dx) < 62 ? Phaser.Math.Clamp(falta * 14, -190, 190) : 0);
    const toca = Math.abs(falta) < 17 && c.y > this.y - py - 12; if (!this.dado && !enSuelo && (this.dt > 90 && toca || Math.abs(dx) < 16 && (this.dt > 60 || c.body.velocity.y > 0))) { this.dado = true; this.sube(this.postura + 3); this.t0 = e.t; this.setVelocityX(0);
      const X = this.x + this.dir * px, Y = Math.max(this.y - py, c.y - 26), r = e.herir(1, c.x - this.lado, true); if (r !== 'bloqueo') { if (!e.fin) { c.setVelocity(this.lado * 165, -110); c.gol = e.t; } son('tajofuerte', this.x); if (r === 'dano') e.fx.impacto(X, Y, this.lado, true); else { son('bloqueo', this.x); e.chispas(X, Y, 0xffffff, 6); } } }
    if (this.dado ? this.dt > 520 : this.dt > 320 && (enSuelo || this.dt > 900)) { this.pon('quieto'); this.t0 = e.t - 450; } }
  pon(est) { if (est !== 'alto' && this.texture && this.texture.key === 'lancerosube') { this.setTexture('lancero', 0); this.body.setOffset(55, 19); } super.pon(est); }
  reta() { Bocadillos.di(this.scene, this, '¡El puente está cerrado! ¡Paga el pontazgo!', 2600, 58); }
  barra() { UI.jefe(this.nombre, this.vida / this.max); }
  golpeado(n, fuerte) { if (this.est === 'aturdido') return super.golpeado(n > 1 ? 2 : n, fuerte); son('bloqueo', this.x); this.scene.chispas(this.x + this.dir * 12, this.y - 22, 0xffffff, 5); if (!this.pista) { this.pista = true; UI.aviso('Su guardia es firme. Agáchate, bloquea la lanza y responde', 3600); } return false; }
  morir() { const e = this.scene; UI.jefe(null); Bocadillos.di(e, { x: this.x, y: this.y, active: true }, 'Pasa… Pero en el agua hay algo peor que yo.', 3000, 54); super.morir(); e.abrePaso(); e.time.delayedCall(2600, () => e.hecho('lancero')); }
}
// El jefe, el Basilisco, está en basilisco.js
