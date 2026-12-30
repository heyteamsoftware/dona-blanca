// Golpes con peso: reacciones, caídas, guardias, ataque cargado, pausa de impacto y vibración.
// Lámina y cuadros de cada enemigo: golpes que alternan, por los aires y tendido. al: la lámina mira al revés que la suya
const REACCION = {
  ballestero: { tex: 'ballesterogolpes', golpes: [0, 1], aire: 2, suelo: 3, sentado: 5, levanta: 4 }, caballero: { tex: 'soldadogolpes', golpes: [0, 1], aire: 2, suelo: 3, sentado: 5, levanta: 4 },
  macero: { tex: 'macerogolpes', golpes: [0], aire: 1, suelo: 2, voz: .74 }, lancero: { tex: 'lancerogolpes', golpes: [0], aire: 1, suelo: 2, voz: .84 },
  alcaide: { tex: 'alcaidecaido', suelo: 0, al: true, voz: .92 }, bodeguero: { tex: 'bodeguerocaido', suelo: 0, al: true, voz: .78 }
};
const vibra = (ms, f = .5) => { try { if (escenaViva()?.ajeno) return; /* pelean otros entre ellos */ if (TACTIL && navigator.vibrate) navigator.vibrate(ms); if (Mando.usa) { const m = navigator.getGamepads()[Mando.usa.index]; if (m && m.vibrationActuator) m.vibrationActuator.playEffect('dual-rumble', { duration: ms * 1.6, strongMagnitude: f, weakMagnitude: Math.min(1, f + .2) }).catch(() => { }); } } catch { } };
Object.assign(Enemigo.prototype, {
  get_r() { return REACCION[this.base]; },
  gira() { this.setFlipX(this.dir < 0); },
  // Golpe que acierta. fuerte: ataque cargado. Tres seguidos (o uno fuerte) lo tiran al suelo
  golpeado(n, fuerte) { const e = this.scene, R = this.get_r(); if (this.est === 'muerto' || this.intocable) return false;
    this.racha = e.t - (this.tGolpe ?? -9999) < 950 ? (this.racha || 0) + 1 : 1; this.tGolpe = e.t; this.vida -= n; const muere = this.vida <= 0, derriba = this.basico && (fuerte || this.racha >= 3);
    this.destello(BLANCO, 70); const alto = this.y - this.body.height * .72, d = e.cid.dir; e.fx.impacto(this.x - d * 6, alto, d, muere || derriba || fuerte); son(muere || derriba || fuerte ? 'golpefuerte' : 'golpe', this.x);
    e.para(muere ? 110 : derriba || fuerte ? 95 : 42); vibra(muere || derriba || fuerte ? 45 : 16, muere || fuerte ? .9 : .45); if (muere || derriba || fuerte) e.camaraTiembla();
    if (muere) { this.morir(fuerte ? 1.6 : 1); return true; }
    if (this.basico) { this.est = 'quieto'; if (derriba) this.cae(d); else { this.reac = { q: 'tocado', t: e.t }; this.dir = -d; this.gira(); this.setTexture(R.tex, R.golpes[this.racha % 2]); this.setVelocityX(this.terraza ? 0 : d * 46); } }
    else if (R && R.golpes) this.quejido = e.t + 170;
    return true; },
  // Grito de guerra: algo más de la mitad de los ataques, sin pisar otra frase ni repetir la última
  arenga() { const e = this.scene; if (e.t < (e.proximaFrase || 0) - 700 || e.t < (e.proximaViva || 0) || Math.random() > .6) return; e.proximaFrase = e.t + 1900; e.proximaViva = e.t + 2800; let i; do i = Math.random() * VIVAS.length | 0; while (i === e.ultimaViva); e.ultimaViva = i; this.saludo = true; Bocadillos.di(e, this, VIVAS[i], 1500, this.alto || 54); this.tono ||= ((this.get_r() || {}).voz || 1) * (.9 + Math.random() * .22); Sonido.tono_voz = this.tono; son('arenga', this.x); },
  // Sale despedido hacia d y cae de espaldas
  cae(d) { const e = this.scene, R = this.get_r(); this.dir = -d; if (R.al) this.setFlipX(false), this.setFlipX(this.dir < 0); else this.gira(); this.intocable = true; this.racha = 0; this.reac = { q: 'aire', t: e.t, y: this.y, d }; if (R.aire !== undefined) this.setTexture(R.tex, R.aire); this.body.setAllowGravity(false); this.body.checkCollision.none = true; this.setVelocity(0, 0); },
  reacciona() { const e = this.scene, r = this.reac, R = this.get_r(), dt = e.t - r.t; this.t0 = e.t;
    if (this.anda && r.q !== 'aire') { apoya(this); const h = altura(this.x); if (h !== null && this.y > h + 1) { this.y = h + 1; this.setVelocityY(0); this.pegado = true; } } // sigue pisando la curva del suelo: nunca se hunde
    if (r.q === 'tocado') { if (dt > 90) this.setVelocityX(0); if (dt > 520) this.repone(); }
    else if (r.q === 'guarda') { if (dt > 110) this.setVelocityX(0); if (dt > 330) { this.repone(); this.t0 = e.t - 260; } }
    else if (r.q === 'aire') { // parábola propia: no depende de los choques con el escenario
      const T = r.T || 430, k = Math.min(1, dt / T), paso = (r.lejos ?? 46) * r.d * e.d / T, x = this.x + paso, libre = this.terraza ? false : e.dentro(x) && (altura(x) !== null && Math.abs(altura(x) - this.y) < 60 || k < .02); if (libre && k < 1) this.x = x; const suelo = r.suelo ? altura(this.x) + 1 : this.terraza || r.alto ? r.y : (altura(this.x) ?? r.y - 1) + 1; this.y = r.y + (suelo - r.y) * k * k - Math.sin(Math.PI * k) * (r.sube ?? 17);
      if (k === 1) { this.y = suelo; if (r.suelo) this.setDepth(4.4); this.setTexture(R.tex, R.suelo); this.asienta(); e.fx.polvo(this.x - 12, this.y, 5); e.fx.polvo(this.x + 12, this.y, 5); son('caida', this.x); this.body.setAllowGravity(!this.terraza); this.body.checkCollision.none = false; this.setVelocity(0, 0); this.pegado = true; this.reac = { q: 'tendido', t: e.t }; if (this.est === 'muerto') this.yace(); } }
    else if (r.q === 'tendido') { if (dt > 720) { this.rotation = 0; this.setTexture(R.tex, R.sentado); this.reac = { q: 'sentado', t: e.t }; } }
    else if (r.q === 'sentado') { if (dt > 260) { this.setTexture(R.tex, R.levanta); this.reac = { q: 'levanta', t: e.t }; } }
    else if (r.q === 'levanta' && dt > 320) { this.intocable = false; this.repone(); } },
  asienta() { if (this.terraza) return; const a = altura(this.x - 14), b = altura(this.x + 14); if (a !== null && b !== null) this.rotation = Math.atan2(b - a, 28); },
  repone() { this.reac = null; this.rotation = 0; this.setTexture(this.base, 0); this.mira(); this.setVelocityX(0); this.t0 = this.scene.t; },
  // Queda tendido para siempre, detrás de los vivos y algo apagado
  yace() { this.reac = null; this.body.enable = false; this.setDepth(this.terraza ? .85 : 4.4); this.scene.time.delayedCall(130, () => this.active && this.setTint(0xb9a9b4)); },
  morir() { const e = this.scene, R = this.get_r(); this.grita(true); this.est = 'muerto'; this.t0 = e.t; this.body.enable = false; if (!R) { this.destroy(); return; } this.cae(e.cid.dir); this.reac.lejos = 34; }
});
// Soldado de espada: a veces para con el escudo y a veces cruza la espada. Nunca dos veces seguidas ni en mitad de una tanda
Object.assign(Caballero.prototype, { basico: true,
  golpeado(n, fuerte) { const e = this.scene, c = e.cid, frente = Math.sign(c.x - this.x || 1) === this.dir, tanda = e.t - (this.tGolpe ?? -9999) < 950, cruza = this.est === 'tajo' && !this.dado && this.dt < 160;
    if (this.est !== 'muerto' && !fuerte && !this.reac && frente && !tanda && (cruza || (this.est === 'quieto' && e.t > (this.guardia || 0) && this.azar('para') < this.T.para))) { this.para(cruza || this.azar('comopara') < .5); return false; }
    return Enemigo.prototype.golpeado.call(this, n, fuerte); },
  para(espada) { const e = this.scene, c = e.cid, d = this.dir, x = (c.x + this.x) / 2 + d * 2, y = this.y - (espada ? 32 : 26); this.guardia = e.t + (this.T.guarda || 2600); this.dado = true; this.est = 'quieto'; this.reac = { q: 'guarda', t: e.t }; if (this.base === 'caballero') this.setTexture('soldadoguardia', espada ? 1 : 0); else this.setTexture(this.base, 6); this.setVelocityX(-d * (espada ? 62 : 38));
    c.retro = e.t + (espada ? 170 : 120); c.vRetro = e.hayPiso(c.x + d * 16, c.y + 4) ? d * (espada ? 95 : 60) : 0; e.fx.choque(x, y, espada); son(espada ? 'choque' : 'bloqueo', this.x); e.para(espada ? 120 : 55); vibra(espada ? 30 : 18, .6); if (espada) e.camaraTiembla(); }
});
Object.assign(Ballestero.prototype, { basico: true });
Object.assign(Efectos.prototype, {
  impacto(x, y, d, fuerte) { const e = this.e, M = Phaser.BlendModes.ADD, s = e.add.image(x, y, 'estrella').setTint(fuerte ? 0xffe08a : 0xffffff).setBlendMode(M).setDepth(7.8).setScale(fuerte ? .8 : .45).setAngle(Math.random() * 90); e.tweens.add({ targets: s, scale: fuerte ? 2 : 1.05, alpha: 0, duration: fuerte ? 210 : 140, onComplete: () => s.destroy() });
    const g = e.add.graphics().setDepth(7.7).setBlendMode(M); for (let i = 0; i < (fuerte ? 7 : 4); i++) { const a = (d > 0 ? 0 : Math.PI) + (Math.random() - .5) * 1.9, r = fuerte ? 12 : 7, l = (fuerte ? 18 : 10) * (.6 + Math.random() * .7); g.lineStyle(i % 2 ? 1 : 2, i % 2 ? 0xffffff : 0xffc861, 1).lineBetween(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l)); } e.tweens.add({ targets: g, alpha: 0, x: d * 6, duration: 170, onComplete: () => g.destroy() });
    this.chispa.metal[d > 0 ? 0 : 1].emitParticleAt(x, y, fuerte ? 12 : 5); },
  // Acero contra acero: destello en cruz justo donde se tocan
  choque(x, y, espada) { const e = this.e, M = Phaser.BlendModes.ADD; [[0, espada ? 2.3 : 1.2, 0xffffff], [45, espada ? 1.5 : .8, 0xffd98a]].forEach(([a, k, c]) => { const s = e.add.image(x, y, 'estrella').setTint(c).setBlendMode(M).setDepth(7.9).setAngle(a).setScale(k * .5); e.tweens.add({ targets: s, scale: k, angle: a + 25, alpha: { from: 1, to: 0 }, duration: espada ? 300 : 180, ease: 'Cubic.easeOut', onComplete: () => s.destroy() }); });
    if (espada) { const h = e.add.image(x, y, 'halo').setBlendMode(M).setDepth(7.6).setScale(.9); e.tweens.add({ targets: h, alpha: 0, scale: 1.3, duration: 260, onComplete: () => h.destroy() }); } this.chispa.metal.forEach(q => q.emitParticleAt(x, y, espada ? 14 : 6)); }
});
Object.assign(Nivel1.prototype, {
  // Pausa de impacto: todo se queda quieto un instante
  para(ms) { if (ms >= 90) Musica.aparta(); if (CALMA) ms *= .5; this.helado = Math.max(this.helado || 0, ms); this.physics.world.pause(); },
  dentro(x) { return !this.cerrada || (x > this.physics.world.bounds.x + 14 && x < this.physics.world.bounds.right - 14); },
  // Ataque cargado: se mantiene el botón, la hoja se enciende y al soltar sale el tajo con su estela. Devuelve true mientras manda él
  cargado(c, Ent, suelo, herido) { const g = this.estela ||= this.add.graphics().setDepth(7.4).setBlendMode(Phaser.BlendModes.ADD), t = this.t, LLENO = 540, MANTENER = 380, /* ms con el botón pulsado para empezar a cargar: pulsar deprisa nunca carga */ pose = n => { if (c.texture.key !== 'carga') { c.setTexture('carga', n); c.body.setSize(12, 34).setOffset(50, 29); c.agacha = false; } else c.setFrame(n); }, fuera = () => { c.setTexture('cid', 0); this.postura(false); };
    g.clear(); if (!c.esp) this.pintaEstela(g, c, t);
    if (c.esp) { const dt = t - c.esp; if (herido || dt > 520) { c.esp = 0; fuera(); return false; } pose(dt < 80 ? 2 : dt < 240 ? 3 : dt < 400 ? 4 : 5); c.setVelocityX(dt > 60 && dt < 230 && this.hayPiso(c.x + c.dir * 14, c.y + 4) ? c.dir * 185 : 0); this.pintaEstela(g, c, t);
      if (dt > 70 && dt < 270) { const r = new Phaser.Geom.Rectangle(c.dir > 0 ? c.x - 6 : c.x - 60, c.y - 50, 66, 48); [...this.fijos, ...this.toneles].forEach(e => { if (!c.dados.has(e) && e.body && e.body.enable && Phaser.Geom.Intersects.RectangleToRectangle(r, e.getCuerpo())) { c.dados.add(e); if (e instanceof Tonel) { e.rompe(); return; } if (e.espada) e.espada(); else e.golpeado(3, true); } }); } return true; }
    const puede = Ent.ataque && suelo && !herido && !Ent.abajo && !Ent.salto; if (!Ent.ataque) { c.gasta = false; c.pulsa = 0; } else c.pulsa ||= t;
    if (!c.carga) { if (puede && !c.gasta && t - c.pulsa > MANTENER && t - c.at > 330) { c.carga = t; c.llena = false; } else return false; }
    const k = Math.min(1, (t - c.carga) / LLENO); if (herido || !suelo || Ent.abajo || Ent.salto) { c.carga = 0; c.gasta = true; fuera(); return false; }
    if (!Ent.ataque) { c.carga = 0; if (k < 1) { fuera(); return false; } c.esp = t; c.dados = new Set(); c.rastro = t; son('tajofuerte'); this.grunido = son('esfuerzo'); this.fx.polvo(c.x - c.dir * 10, c.y, 8); vibra(35, .7); this.camaraTiembla(); pose(2); return true; }
    const h = (Ent.der ? 1 : 0) - (Ent.izq ? 1 : 0); if (h) { c.dir = h; c.setFlipX(h < 0); } c.setVelocityX(0); pose(k < .45 ? 0 : 1); if (t > (c.zumba || 0) && k < 1) { c.zumba = t + 210; son('carga', undefined, .5 + k * .5); }
    // La hoja se enciende: del puño a la punta
    const d = c.dir, [px, py, qx, qy] = k < .45 ? [-12, -20, -27, -38] : [-16, -18, -34, -9], X = a => c.x + d * a, tiem = k === 1 ? (Math.sin(t / 45) + 1) / 2 : 0, m = px + (qx - px) * k, n = py + (qy - py) * k; g.lineStyle(7, 0x3f7aff, .18 + .22 * k + .1 * tiem).lineBetween(X(px), c.y + py, X(m), c.y + n).lineStyle(4, 0x9fd0ff, .35 + .3 * k).lineBetween(X(px), c.y + py, X(m), c.y + n).lineStyle(2, 0xffffff, .6 + .4 * k).lineBetween(X(px), c.y + py, X(m), c.y + n);
    for (let i = 0; i < 5; i++) { const u = ((t / 420 + i / 5) % 1), a = i * 2.51 + t / 900, r = (1 - u) * 26; g.fillStyle(i % 2 ? 0xffe6a0 : 0xbfe0ff, u * (.4 + .6 * k)).fillRect(Math.round(X(m) + Math.cos(a) * r), Math.round(c.y + n + Math.sin(a) * r), 2, 2); }
    if (k === 1 && !c.llena) { c.llena = true; son('cargada'); vibra(20, .4); this.fx.choque(X(qx), c.y + qy, false); }
    return true; },
  // Estela en arco: sigue a la punta de la espada y se deshace por la cola
  pintaEstela(g, c, t) { if (!c.rastro) return; const dt = t - c.rastro; if (dt > 560) { c.rastro = 0; return; } const d = c.dir, cx = c.x + d * 4, cy = c.y - 25, cab = Math.min(1, Math.max(0, (dt - 30) / 230)), cola = Math.min(1, Math.max(0, (dt - 190) / 330)); if (cab <= cola) return; const A0 = Math.PI * 1.02, A = 1.42 * Math.PI, N = 22, P = (u, r) => { const a = A0 + A * (1 - (1 - u) ** 1.6), q = Math.cos(a) * r, z = Math.sin(a) * r * .8; return [cx + d * q, cy + z]; };
    const vela = (r0, r1, col, al) => { for (let i = 0; i < N; i++) { const u = cola + (cab - cola) * i / N, v = cola + (cab - cola) * (i + 1) / N, f = (i + 1) / N, f0 = i / N, w = q => r1 - (r1 - r0) * q ** .7; const [a, b] = P(u, r1), [p, q] = P(v, r1), [m, n] = P(v, w(f)), [o, s] = P(u, w(f0)); g.fillStyle(col, al * f * (1 - cola * .5)); g.fillPoints([{ x: a, y: b }, { x: p, y: q }, { x: m, y: n }, { x: o, y: s }], true); } };
    vela(20, 54, 0x2f62e0, .5); vela(34, 53, 0x86c4ff, .6); vela(45, 52, 0xffffff, .95); vela(28, 36, 0xffc861, .35); }
});
