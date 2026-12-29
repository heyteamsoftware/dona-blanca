// Vecinos asomados a las ventanas: cuando caen los enemigos de ese tramo, salen a felicitar al Cid. Nunca durante la lucha. Unos solo hablan y otros tiran un corazón.
// Y banderas de Castilla y León: han tomado la villa. Las de los puntos de control pasan al azul del Cid.
// [casa, x en el mundo, altura del centro de la ventana sobre la base, quién, tras qué grupo de enemigos sale, da corazón]. Quién: 0 moza, 1 viejo, 2 vecina, 3 niño
const VENTANAS = [[19, 2409, 94, 0, 4, true], [10, 3006, 94, 1, 'plaza', true], [27, 3813, 94, 3, 7], [21, 4811, 95, 2, 8, true], [31, 5470, 94, 0, 9]];
const PIROPOS = [
  ['¡Qué barba tan florida, mio Cid!', '¡Por esos ojos dejo yo el telar!', '¡Los habéis vencido a todos, caballero!'],
  ['«¡Dios, qué buen vasallo, si hubiese buen señor!»', '¡Con esa planta iba yo a la guerra!', '¡Ya no se hacen hombres así!'],
  ['¡Qué brazos! ¡Y qué bien lleváis la espada!', '¡Ay, si yo fuera veinte años más joven!', '¡Guapo! ¡Y encima valiente!'],
  ['¡De mayor quiero ser como vos!', '¡Sois más alto que en el cantar!', '¡Hala, qué espada!']
];
class Ventana extends Phaser.GameObjects.Sprite {
  constructor(e, [casa, x, alto, quien, tras, da], n) { super(e, x, e.casas[casa].y - 4 - alto, 'ventanas', quien); e.add.existing(this); Object.assign(this, { quien, n, tras, da, est: 'cerrada', t0: 0, libre: 0 }); this.setDepth(.72).setTint(0xe6d8da).setVisible(false); }
  // Ya ha caído el grupo de este tramo y no queda nadie luchando cerca
  ganado(e) { const vivo = o => o instanceof Enemigo && o.active && o.est !== 'muerto'; if (this.tras === 'plaza' ? !Partida.hechos.includes('plaza') || e.oleadas : e.fijos.some(o => o.grupo === this.tras && !o.terraza && vivo(o))) return false; return !e.alcaide && !e.fijos.some(o => vivo(o) && !o.tejado && Math.abs(o.x - e.cid.x) < (o.terraza ? 180 : 210)) && !e.toneles.some(o => Math.abs(o.x - e.cid.x) < 280); }
  paso(e) { const c = e.cid, t = e.t - this.t0;
    if (this.est === 'cerrada') { if (Math.abs(c.x - this.x) > 160 || Math.abs(c.y - this.y) > 170 || e.escena || e.gritando || e.fin || e.t < e.proximoPiropo || !(c.body.blocked.down || c.body.touching.down) || this.x < e.cameras.main.worldView.x + 26 || this.x > e.cameras.main.worldView.right - 26 || !this.ganado(e)) { this.libre = 0; return; } this.libre ||= e.t; if (e.t - this.libre < 400) return;
      this.est = 'asoma'; this.t0 = e.t; e.proximoPiropo = e.t + 4200; this.setVisible(true).setScale(.12, 1); son('ventana', this.x); e.tweens.add({ targets: this, scaleX: 1, duration: 200, ease: 'Back.easeOut' }); const l = PIROPOS[this.quien]; Bocadillos.di(e, this, l[e.vuelta[this.quien]++ % l.length], 3200, 0, 'lado'); return; }
    if (this.est === 'asoma' && t > 850 && !this.da) this.est = 'mira'; else if (this.est === 'asoma' && t > 850) { this.est = 'tira'; this.setFrame(this.quien + 4); this.lanza(e); }
    if (this.est === 'tira' && t > 1500) { this.est = 'mira'; this.setFrame(this.quien); }
    if (this.est === 'mira') { this.setScale(1, 1 + Math.sin(e.t / 300) * .012); if (t > 5200 && Math.abs(c.x - this.x) > 60) { this.est = 'fin'; son('ventana', this.x); e.tweens.add({ targets: this, scaleX: .1, duration: 170, onComplete: () => this.setVisible(false) }); } } }
  // El corazón cae en arco delante del Cid, contando con lo que corre
  lanza(e) { const c = e.cid, X = Phaser.Math.Clamp(c.x + c.body.velocity.x * .75 + c.dir * 24, this.x - 190, this.x + 190), y = this.y + 10, h = (altura(X) ?? c.y) - 8 - y, vy = -130, T = (-vy + Math.sqrt(vy * vy + 1800 * h)) / 900; e.suelta('corazon', this.x, y); const o = e.sueltos[e.sueltos.length - 1]; o.setVelocity((X - this.x) / T, vy); e.chispas(this.x, y, 0xffb0a0, 6); }
}
/* ---- Banderas ---- */
const ONDAS = 6, PASOS_COLOR = 5;
function arteBanderas(e) {
  const AN = 27, AL = 18, castillo = ['1010101', '1111111', '0111110', '0110110', '0110110'], leon = ['0110001', '1110101', '0111110', '0111110', '0100010'];
  // Color de la tela en cada punto. Castilla y León: castillos de oro sobre rojo y leones sobre blanco. El Cid: la cruz de oro de su escudo sobre azul, con borde claro
  const reyes = (x, y) => { const iz = x < AN / 2, ar = y < AL / 2, cast = iz === ar, m = cast ? castillo : leon, q = Math.floor(x - (iz ? 3 : 17)), r = Math.floor(y - (ar ? 2 : 11)), d = m[r] && m[r][q] === '1'; return cast ? d ? [240, 192, 76] : [178, 44, 44] : d ? [140, 52, 98] : [240, 230, 212]; };
  const cruz = (a, b) => (a < 1.2 + b * .22 && b < 6) || (b < 1.2 + a * .22 && a < 6); // brazos cortos que se abren
  const suyo = (x, y) => x > AN - 3 || y < 1.5 || y > AL - 2.5 ? [226, 232, 240] : cruz(Math.abs(x - 12.5), Math.abs(y - 8.5)) ? [240, 190, 82] : [38, 82, 160];
  const pinta = (k, W, H, asta, pasos) => { if (e.textures.exists(k)) return; const fs = []; for (let s = 0; s < pasos; s++) for (let f = 0; f < ONDAS; f++) fs.push(p => { p(3, 3, 2, H - 4, '#7a4a2c'); p(3, 3, 1, H - 4, '#a8714a'); p(2, 1, 4, 3, '#f2c14e'); if (asta) p(2, H - 4, 4, 3, '#4f2e1c');
      for (let x = 0; x < AN; x++) { const fase = x / 4.6 - f * Math.PI * 2 / ONDAS, d = Math.round(Math.sin(fase) * 2.1 * x / AN + x * .06), luz = Math.cos(fase) * (.3 + .7 * x / AN); for (let y = 0; y < AL; y++) { const frente = s / (pasos - 1 || 1) * (AN + 6) - 3 + Math.sin(y * 1.3) * 2.4, [r, g, b] = s && x < frente ? Math.abs(x - frente) < 1.6 && s < pasos - 1 ? [255, 244, 206] : suyo(x, y) : reyes(x, y), q = luz > .45 ? 1.13 : luz < -.45 ? .74 : 1; p(5 + x, 5 + y + d, 1, 1, `rgb(${Math.min(255, r * q) | 0},${Math.min(255, g * q) | 0},${Math.min(255, b * q) | 0})`); } } }); hoja(e, k, W, H, fs); };
  pinta('bandera', 36, 40, false, 1); pinta('banderon', 36, 92, true, 1); pinta('control', 36, 62, true, PASOS_COLOR);
}
// En los tejados [casa, posición de 0 a 1] y clavadas en el suelo, detrás de la calle (x en el mundo)
const EN_TEJADO = [[0, .3], [13, .12], [32, .7]]; // pocas: la puerta, el ayuntamiento y la Puerta del Baño
const EN_SUELO = [6256]; // a la entrada del puente
function montaBanderas(e) {
  const l = []; EN_TEJADO.forEach(([n, u]) => { const c = e.casas[n], g = e.textures.get('casa' + n).context, x = Math.round(c.w * u), d = g.getImageData(x, 0, 1, c.H).data; let y = 0; while (y < c.H && d[y * 4 + 3] < 128) y++; if (y < c.H - 20) l.push(e.add.sprite(c.x + x + 14, c.y - c.H + y + 5, 'bandera', 0).setOrigin(.5, 1).setDepth(.19)); });
  EN_SUELO.forEach(x => l.push(e.add.sprite(x + 14, (altura(x) ?? 0) + 3, 'banderon', 0).setOrigin(.5, 1).setDepth(.97))); l.forEach((b, i) => { b.f = i * 1.7; b.setTint(0xe8dadc); }); return l;
}
// Nada de la decoración tapa un punto de control: lo que caiga encima se aparta
const lejosDeControl = (x, d = 6) => { for (const k of CONTROLES.slice(1)) if (Math.abs(x - k.x) < d) return x < k.x ? k.x - d : k.x + d; return x; };
Object.assign(Nivel1.prototype, {
  // Los pendones que cuelgan de las casas se cortan con la espada. Lo cortado sigue cortado aunque el Cid caiga
  pendonRoto(p) { if (!this.textures.exists('pendonroto')) { const o = this.textures.get('pendon').getSourceImage(); this.lienzo('pendonroto', 20, 42, g => { g.drawImage(o, 0, 0, 20, 42, 0, 0, 20, 42); for (let x = 0; x < 20; x++) { const y = 10 + [0, 2, 5, 3, 1, 4, 7, 4, 2, 5][x % 10]; g.clearRect(x, y, 1, 42 - y); } }); [0, 1, 2, 3].forEach(i => this.lienzo('tela' + i, 10, 15, g => { g.drawImage(o, i % 2 * 10, 11 + (i >> 1) * 13, 10, 15, 0, 0, 10, 15); for (let x = 0; x < 10; x++) { const a = (x * 7 + i * 3) % 4; g.clearRect(x, 0, 1, a); g.clearRect(x, 15 - (x * 5 + i) % 3, 1, 3); } })); } p.roto = true; p.setTexture('pendonroto'); },
  cortaPendon(p, n, d) { this.pendonRoto(p); Partida.rotos.push(n); if (typeof n === 'number') apuntaBandera('1:' + n); son('rasga', p.x); vibra(20, .4); this.para(40); this.fx.choque(p.x, p.y + 20, false); this.chispas(p.x, p.y + 20, 0xb03030, 8); this.chispas(p.x, p.y + 22, 0xece0cc, 8); for (let i = 0; i < 4; i++) this.telas.push(Object.assign(this.add.image(p.x + (i % 2 ? 5 : -5), p.y + 18 + (i >> 1) * 12, 'tela' + i).setDepth(6.6), { vx: d * (30 + Math.random() * 45), vy: -60 - Math.random() * 50, f: Math.random() * 6, t0: this.t })); },
  // Zona que barre la espada en este instante, o nada. En el aire llega algo más arriba
  barre(c) { const a = this.t - c.at, b = c.esp ? this.t - c.esp : -1; if (b > 70 && b < 270) return new Phaser.Geom.Rectangle(c.dir > 0 ? c.x - 6 : c.x - 60, c.y - 58, 66, 56); if (!c.esp && a > 60 && a < 230) return new Phaser.Geom.Rectangle(c.dir > 0 ? c.x - 6 : c.x - 38, c.y - 56, 44, 50); return null; },
  pendonesYtelas(c) { const r = this.barre(c), P = this.amb.pendones; if (r) P.forEach((p, n) => { if (!p.roto && Phaser.Geom.Intersects.RectangleToRectangle(r, new Phaser.Geom.Rectangle(p.x - 9, p.y + 4, 18, 36))) this.cortaPendon(p, n, c.dir); });
    const s = this.d / 1000; this.telas = this.telas.filter(q => { const h = altura(q.x) ?? 9999, e = this.t - q.t0; if (q.y < h - 3) { q.vy = Math.min(52, q.vy + 260 * s); q.vx *= 1 - 1.6 * s; q.x += (q.vx + Math.sin(e / 150 + q.f) * 26) * s; q.y += q.vy * s; q.rotation = Math.sin(e / 190 + q.f) * .7; q.scaleX = .55 + .45 * Math.abs(Math.cos(e / 170 + q.f)); } else { q.y = h - 2; q.rotation = 1.5; q.scaleX = .5; } if (e > 7000) q.alpha -= s; if (q.alpha <= 0) { q.destroy(); return false; } return true; }); },
  montaVentanas() { this.telas = []; this.proximoPiropo = 0; this.vuelta = [0, 1, 2, 3].map(() => Math.random() * 3 | 0); this.ventanas = VENTANAS.map((v, n) => new Ventana(this, v, n)); this.ondean = montaBanderas(this); },
  ondea(c) { const v = this.cameras.main.worldView, cerca = q => q.x > v.x - 40 && q.x < v.right + 40, f = i => CALMA ? 0 : (this.t / 120 + i | 0) % ONDAS; this.ventanas.forEach(q => q.paso(this)); this.pendonesYtelas(c); this.rompeTrastos(c); this.ondean.forEach(b => { if (cerca(b)) b.setFrame(f(b.f)); });
    this.banderas.forEach((b, i) => { if (!cerca(b)) return; const s = i > this.cp ? 0 : b.toma ? Math.min(PASOS_COLOR - 1, 1 + (this.t - b.toma) / 130 | 0) : PASOS_COLOR - 1; b.setFrame(s * ONDAS + f(i * 1.3)); }); },
  tomaBandera(i) { const b = this.banderas[i]; b.toma = this.t; son('bandera', b.x); this.chispas(b.x, b.y - 46, 0xfff0c0, 16); this.chispas(b.x, b.y - 46, 0x5f8fe0, 12); const h = this.add.image(b.x, b.y - 46, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(4.24).setScale(.5).setTint(0x9fc0ff); this.tweens.add({ targets: h, scale: 1.7, alpha: 0, duration: 700, onComplete: () => h.destroy() }); this.tweens.add({ targets: b, scaleY: { from: .86, to: 1 }, duration: 420, ease: 'Back.easeOut' }); }
});
