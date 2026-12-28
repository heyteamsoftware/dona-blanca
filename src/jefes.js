// Oleadas de la plaza de San Pedro y minijefes de la villa.
class Oleadas { // la plaza se cierra y los soldados entran por los dos lados
  constructor(e, x0) { this.e = e; this.x0 = x0; this.x1 = x0 + 384; this.n = -1; this.vivos = []; this.sig = e.t + 2100; e.cierra(x0, 18.2 * TAM - 59);
    this.tandas = [[[Caballero, 1]], [[Ballestero, -1]], [[Caballero, -1]], [[Caballero, 1], [Ballestero, -1]]]; Bocadillos.di(e, e.cid, '¡He venido a por Doña Blanca!', 2600, 54); }
  paso() { const e = this.e; this.vivos = this.vivos.filter(v => v.active && v.est !== 'muerto'); if (this.vivos.length) { this.sig = e.t + 900; return; } if (e.t < this.sig) return;
    if (!this.calma) this.n++; const t = this.tandas[this.n]; if (!t) { if (!this.calma) { this.calma = true; this.sig = e.t + 500; return; } this.fin = true; e.oleadas = null; e.abre(); e.hecho('plaza'); return; } UI.aviso(`Oleada ${this.n + 1} de ${this.tandas.length}`, 1500); son('oleada');
    t.forEach(([K, l], i) => { const x = l < 0 ? this.x0 - 14 - i * 12 : this.x1 + 14 + i * 12, v = e.pon(K, x, K === Cuervo ? altura(this.x0 + 192) - 90 : null); v.caza = true; v.zona = 'plaza'; v.dir = -l; this.vivos.push(v); }); }
}
// El Alcaide: tira con honda desde la terraza. No se le alcanza con la espada: hay que devolverle las piedras con el escudo
class Alcaide extends Enemigo {
  constructor(e, x0, x1, y) { super(e, x1 - 90, y, 'alcaide', 3, 18, 38); this.body.setAllowGravity(false); this.body.setImmovable(true); this.x0 = x0; this.x1 = x1; this.y0 = y; this.setDepth(.8); this.pon('entra'); this.meta = x1 - 90; Bocadillos.di(e, this, '¡En esta plaza mando yo, el Alcaide!', 2600, 56); }
  mira() { this.dir = this.scene.cid.x < this.x ? -1 : 1; this.setFlipX(this.dir > 0); } // su lámina mira a la izquierda
  paso() { const e = this.scene, c = e.cid, furia = 3 - this.vida; UI.jefe('El Alcaide de Molina', this.vida / this.max); this.y = this.y0;
    switch (this.est) {
      case 'entra': this.setFrame(0); this.mira(); if (this.dt > 1700) this.pon('anda'); break;
      case 'anda': { const d = this.meta - this.x; this.setFrame(0); this.mira(); if (Math.abs(d) > 4) { this.x += Math.sign(d) * (.75 + furia * .3); this.y = this.y0 - Math.abs(Math.sin(e.t / 90)) * 1.6; } if (Math.abs(d) <= 4 || this.dt > 1500) { this.pon('gira'); const v = (this.n || 0) + 1; this.jarra = v % 3 === 2 || (furia > 1 && v % 2 === 0); this.avisa(this.jarra); if (this.jarra && !this.dichoJarra) { this.dichoJarra = true; UI.aviso('Destello rojo: es una jarra. No se devuelve, ¡apártate!', 3200); } if (!(this.n = (this.n || 0) + 1) || this.n % 3 === 1) Bocadillos.di(e, this, alAzar(['¡Prueba la piedra del alcaide!', '¡La llave de la villa es mía!', '¡El rey paga bien tu cabeza!'], e), 1800, 56); } break; }
      case 'gira': this.setFrame(1); this.mira(); this.x += Math.sin(e.t / 34) * .5; if (this.dt > 950 - furia * 90) { this.pon('lanza'); this.setFrame(2); this.piedra(0, this.jarra); if (furia) e.time.delayedCall(330, () => this.active && this.est !== 'muerto' && this.piedra(furia > 1 ? 34 : -30)); } break;
      case 'lanza': if (this.dt > 700) { this.meta = Phaser.Math.Clamp(c.x + ((this.n * 97) % 220) - 110, this.x0, this.x1); this.pon('anda'); } break;
      case 'aturdido': this.setFrame(3); if (this.dt > 1300) { this.meta = this.x > (this.x0 + this.x1) / 2 ? this.x0 + 30 : this.x1 - 30; this.pon('anda'); } break;
    } }
  piedra(desvio, jarra) { const e = this.scene, c = e.cid, s = e.piedras.create(this.x + this.dir * 14, this.y - 34, jarra ? 'jarra' : 'pedrada'), T = .95, dx = c.x + desvio + c.body.velocity.x * .25 - s.x, dy = c.y - 16 - s.y; s.setDepth(6.7).setCircle(4, 0, 0); s.body.setGravityY(-300); s.setVelocity(dx / T, dy / T - 600 * T / 2); s.setAngularVelocity(420); s.t0 = e.t; s.jarra = jarra; son('honda', this.x); }
  golpeado() { if (this.est === 'muerto') return false; const r = super.golpeado(1); if (this.vida > 0) { this.pon('aturdido'); Bocadillos.di(this.scene, this, this.vida === 2 ? '¡Mi propia piedra!' : '¡Maldito escudo!', 1500, 48); } return r; }
  espada() { return false; }
  morir() { const e = this.scene; UI.jefe(null); this.pon('muerto'); this.grita(true); this.body.enable = false; this.setFrame(3); this.rotation = 0; e.camaraTiembla(); son('vencejefe'); e.piedras.clear(true, true); this.desploma(this.x > (this.x0 + this.x1) / 2 ? -1 : 1, .8, { cae: true, prof: 6.2 }); /* se cae por la balconada a la plaza */ e.time.delayedCall(1500, () => Bocadillos.di(e, this, 'La orden traía el sello del rey… pero el mensajero olía a tinta.', 4200, 34)); e.time.delayedCall(5800, () => { e.abre(); e.hecho('alcaide'); }); }
}
// El Bodeguero: hace rodar toneles de vino Chirichi cuesta abajo. No hay toldos ni balcones a los que subirse, así que toca saltarlos
class Bodeguero extends Enemigo {
  constructor(e, x) { super(e, x, altura(x) + 1, 'bodeguero', 4, 30, 46); this.body.setImmovable(true); this.pon('quieto'); this.x0 = x; }
  mira() { this.dir = this.scene.cid.x < this.x ? -1 : 1; this.setFlipX(this.dir > 0); }
  paso() { const e = this.scene, c = e.cid, dx = Math.abs(c.x - this.x); if (!this.visto) { if (dx > 225) return this.lejos(dx); this.visto = true; this.pon('quieto'); Bocadillos.di(e, this, '¡Este vino no lo cata nadie sin pagar!', 2600, 64); UI.aviso('Salta los toneles. El ataque cargado los rompe', 3400); return; }
    UI.jefe('El Bodeguero del Chirichi', this.vida / this.max); const furia = this.vida < 3 ? .72 : 1; if (this.est !== 'aturdido') this.mira();
    switch (this.est) {
      case 'quieto': this.setFrame(0); if (this.dt > 1300 * furia) { this.pon('alza'); this.setFrame(1); this.avisa(true); } break;
      case 'alza': if (this.dt > 520 * furia) { this.pon('tira'); this.setFrame(2); e.tonel(this.x + this.dir * 24, this.y - 58, this.dir, dx < 80 ? 165 : 120, -40 - Math.random() * 130); if (this.vida < 3) e.time.delayedCall(420, () => this.active && this.est !== 'muerto' && this.est !== 'aturdido' && e.tonel(this.x + this.dir * 24, this.y - 58, this.dir, 150, -10)); this.n = (this.n || 0) + 1; if (this.n % 3 === 0) Bocadillos.di(e, this, alAzar(['¡Ahí va la cosecha entera!', '¡Rueda, Chirichi, rueda!', '¡Trágate este tonel!'], e), 1700, 64); } break;
      case 'tira': if (this.dt > 600 * furia) this.pon('quieto'); break;
      case 'aturdido': this.setFrame(3); if (this.dt > 900) { this.pon('quieto'); } break;
    } }
  // Mucho antes de verle ya bajan toneles sueltos por la calle. Para mientras el Cid pelea con otro
  lejos(dx) { const e = this.scene; this.setFrame(0); if (dx > 800 || e.oleadas || e.alcaide) return; if (e.fijos.some(o => o instanceof Macero && o.est !== 'muerto' && o.active && e.cid.x < o.x + 60)) { this.t0 = e.t + 3400; return; } // primero el campeón; luego un respiro para la vecina de la ventana, y después los toneles
    if (this.dt > 3600) { this.t0 = e.t; { const x = Math.min(this.x - 30, e.cid.x + 400); e.tonel(x, (altura(x) ?? this.y) - 60 - Math.random() * 50, -1, 125, 0); } if (!this.pista) { this.pista = true; UI.aviso('¡Toneles cuesta abajo! Sáltalos, o rómpelos con el ataque cargado', 4200); } } }
  golpeado(n, fuerte) { if (this.est === 'muerto') return false; const e = this.scene, r = super.golpeado(n > 1 ? 2 : n, fuerte); if (this.vida > 0) { this.pon('aturdido'); const c = e.cid; c.retro = e.t + 260; c.vRetro = -c.dir * 170; e.fx.vino(this.x, this.y - 30, 10); } return r; }
  morir() { const e = this.scene; e.time.delayedCall(900, () => e.copa(this)); UI.jefe(null); this.pon('muerto'); this.grita(true); this.body.enable = false; this.setFrame(3); this.desploma(e.cid.dir, .8); son('vencejefe'); e.fx.vino(this.x, this.y - 24, 34); e.toneles.forEach(t => t.rompe()); Bocadillos.di(e, this, '¡Basta! La señora está en la torre alta. ¡Yo solo guardo el vino!', 3800, 40); e.time.delayedCall(3900, () => e.hecho('bodeguero')); }
}
function arteJefes(esc) {
  arteTonel(esc);
  hoja(esc, 'pedrada', 9, 9, [p => { p(2, 1, 5, 7, '#9a8f88'); p(1, 2, 7, 5, '#9a8f88'); p(2, 1, 4, 2, '#cfc6bd'); p(1, 2, 2, 2, '#cfc6bd'); p(4, 6, 3, 2, '#665c5c'); }]);
  hoja(esc, 'jarra', 15, 16, [p => { p(5, 1, 5, 2, '#e0a070'); p(5, 3, 4, 2, '#9a5430'); p(3, 5, 8, 7, '#c8794a'); p(4, 4, 6, 9, '#c8794a'); p(5, 13, 5, 1, '#8a4a2a'); p(4, 5, 2, 5, '#eab588'); p(9, 6, 2, 6, '#9a5430'); p(3, 8, 8, 1, '#f0d8a8'); p(11, 3, 2, 1, '#9a5430'); p(12, 4, 1, 4, '#9a5430'); p(11, 8, 1, 1, '#9a5430'); }]);
  hoja(esc, 'tonel', 38, 24, [p => { p(4, 3, 30, 18, '#8a5630'); p(2, 5, 34, 14, '#8a5630'); p(1, 7, 36, 10, '#7a4a2a'); p(4, 3, 30, 2, '#b87a48'); p(2, 5, 34, 2, '#a86c3e'); p(4, 18, 30, 3, '#53301e'); [6, 29].forEach(x => { p(x, 2, 3, 20, '#5d5866'); p(x, 2, 1, 20, '#8d8794'); }); p(9, 8, 20, 9, '#e9d3a8'); p(9, 8, 20, 1, '#f7e9c8'); rotuloMini(p, 'CHIRICHI', 19, 10, '#6e1f2e'); }]);
  hoja(esc, 'copa', 14, 18, [p => { p(2, 2, 10, 7, '#d9ab4e'); p(3, 9, 8, 2, '#d9ab4e'); p(6, 11, 2, 4, '#b57a26'); p(4, 15, 6, 2, '#d9ab4e'); p(3, 2, 8, 2, '#8a1f4a'); p(3, 4, 2, 4, '#f7e2a0'); p(8, 5, 2, 2, '#7a3aa0'); }]);
  hoja(esc, 'extra', 13, 12, [p => { const c = '#9a4fd0'; p(2, 1, 3, 2, c); p(8, 1, 3, 2, c); p(1, 2, 11, 4, c); p(2, 6, 9, 1, c); p(3, 7, 7, 1, c); p(4, 8, 5, 1, c); p(5, 9, 3, 1, c); p(3, 3, 2, 2, '#e0b8ff'); }]);
}
// letras de 2x5 para que CHIRICHI quepa en el costado del tonel
function rotuloMini(p, t, cx, y, c) { const L = { C: ['11', '10', '10', '10', '11'], H: ['101', '101', '111', '101', '101'], I: ['1', '1', '1', '1', '1'], R: ['11', '11', '10', '11', '11'] }; L.R = ['110', '101', '110', '101', '101']; const w = [...t].reduce((a, l) => a + L[l][0].length + (l === 'I' ? 1 : 0), 0); let x = Math.round(cx - w / 2); for (const l of t) { if (l === 'I') { p(x, y, 1, 5, c); x += 2; continue; } L[l].forEach((f, n) => [...f].forEach((b, k) => b === '1' && p(x + k, y + n, 1, 1, c))); x += L[l][0].length + (l === 'C' ? 1 : 1) - (l === 'R' ? 0 : 0); } }
