// Al reunir el último fragmento del cantar de cada nivel, los versos estallan: una onda de luz sale del Cid y derriba a la tropa de alrededor. Los jefes la aguantan.
SONIDOS.cantar = (S, o, t) => { S.tambor(o, t, .55, 52); S.tambor(o, t + .16, .3, 44); S.soplo(o, t, { v: .24, f: 260, f2: 4600, q: .6, a: .02, d: .75 }); [146.8, 220, 293.7, 370, 440, 587.3].forEach((f, i) => S.laud(o, t + i * .03, f, .16, 1.5)); S.cuerno(o, t + .04, 293.7, .11, 1.1); S.cuerno(o, t + .04, 440, .07, 1.1); };
Object.assign(Nivel1.prototype, {
  // Tira a uno hacia fuera (d). Devuelve si ha caído
  barreOnda(o, d) { const c = this.cid; if (!o.active || o.est === 'muerto' || o.est === 'bajo' || o.trepando) return false;
    if (o instanceof Jinete) { o.lado = d; o.cae1(); return true; }
    if (o instanceof Zombi) { o.setCrop(); o.rompe(d, true); return true; }
    if (o instanceof Cuervo) { o.est = 'muerto'; this.cuentaMuerto(o); this.chispas(o.x, o.y, 0xffe08a, 14); o.destroy(); return true; }
    const jefe = [Campeon, Alcaide, Bodeguero, Basilisco, ReySancho].some(K => o instanceof K) || o instanceof Lancero && !(o instanceof Lanza); if (jefe || !(o.basico || o instanceof Macero || o instanceof Lanza || o instanceof Almenero)) { if (o instanceof Enemigo) o.destello(0xffe08a, 220); return false; }
    const dir = c.dir; c.dir = d; o.vida = 0; this.fx.impacto(o.x - d * 6, o.y - 28, d, true); o.morir(1.6); c.dir = dir; return true; },
  ondaCantar() { const c = this.cid, ADD = Phaser.BlendModes.ADD, x = c.x, y = c.y - 24, R = 260, dura = 620, t0 = this.t + 90, g = this.add.graphics().setDepth(14.3).setBlendMode(ADD), luz = this.add.image(x, y, 'halo').setBlendMode(ADD).setTint(0xffe08a).setDepth(14.2).setScale(.4), dados = new Set(); let caen = 0;
    c.inv = Math.max(c.inv, this.t + 1500); son('cantar'); vibra(320, 1); this.para(90); this.brillo(); this.chispas(x, y, 0xfff3c8, 40); this.chispas(x, y, 0xf2c14e, 40); if (!CALMA) { this.cameras.main.flash(160, 255, 236, 180); this.cameras.main.shake(420, .009); }
    [...this.flechas.getChildren(), ...this.piedras.getChildren()].forEach(q => { if (q.active && Math.hypot(q.x - x, q.y - y) < R) { this.chispas(q.x, q.y, 0xffe08a, 4); q.destroy(); } }); // también deshace lo que venía por el aire
    this.esperas.push({ si: () => { const k = Math.max(0, Math.min(1, (this.t - t0) / dura)), r = R * (1 - (1 - k) ** 2.2); g.clear();
      for (let i = 0; i < 4; i++) { const q = r - i * 13; if (q > 4) { g.lineStyle([5, 3, 2, 1][i], [0xffffff, 0xffe08a, 0xf2a03a, 0xc8642a][i], (1 - k) * [.95, .8, .6, .45][i]); g.strokeEllipse(x, y, q * 2, q * 1.5); } } // más ancha que alta, como la pantalla
      luz.setScale(.4 + 5 * k).setAlpha(.85 * (1 - k)); if (!CALMA && k > 0 && k < .85) { this.fx.polvo(x + r, c.y, 1); this.fx.polvo(x - r, c.y, 1); }
      this.fijos.slice().forEach(o => { if (dados.has(o) || !o.active || Math.hypot(o.x - x, ((o.y - 24) - y) / .75) > r) return; dados.add(o); if (this.barreOnda(o, Math.sign(o.x - x) || c.dir)) caen++; }); return k >= 1; }, ok: () => { g.destroy(); luz.destroy(); this.ultimaOnda = caen; } }); }
});
