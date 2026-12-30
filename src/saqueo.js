// La villa está siendo saqueada: ventanas en llamas con su humo, pavesas y soldados que salen de las casas sin avisar, como en las recreativas de barrio.
// Nada de esto hace daño salvo los soldados. Las puertas las elige el azar: cada partida es distinta, menos en speedrun, donde siempre son las mismas (rapido.js).
const PUERTAS = { casas1: [[114, 137, 40], [345, 366, 40]], casas2: [[247, 271, 46], [345, 366, 40]], casas3: [[191, 211, 40], [266, 292, 45]] }; // [x inicial y final en la lámina, alto]
const FUEGOS = [[4, 36, 133, 13, 17], [7, 34.5, 103, 17, 25], [11, 29.5, 103, 19, 22], [23, 71, 69, 17, 35], [22, 86, 82, 14, 22]]; // hueco de cada ventana: [casa, centro, altura del alféizar sobre la base, ancho, alto]
const SAQUEO = ['¡Esta casa ya está vacía!', '¡Aquí no queda ni pan!', '¿Quién va ahí fuera?', '¡Deja algo para los demás!', '¡Suelta la espada y vete!', '¡Lo que hay aquí es del rey!'];

function arteSaqueo(e) { const T = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  if (!e.textures.exists('hollin')) e.lienzo('hollin', 34, 40, g => { for (let y = 0; y < 40; y++) for (let x = 0; x < 34; x++) { const k = y / 40, v = Math.max(0, 1 - Math.abs(x - 17) / (9 + (1 - k) * 8)) * (.25 + k * .85); if (v * 16 > T[(y & 3) * 4 + (x & 3)] + 1) { g.fillStyle = 'rgba(24,12,20,.62)'; g.fillRect(x, y, 1, 1); } } });
}

class Saqueo {
  constructor(e) { this.e = e; arteSaqueo(e); const M = Phaser.BlendModes; this.salen = [];
    this.fuegos = FUEGOS.map(([n, x, h, w, a], i) => { const c = e.casas[n], X = Math.round(c.x + x), Y = c.y - h, k = 'ventanafuego' + i; // Y: alféizar. Dentro, la habitación encendida; la llama ocupa el hueco y solo las lenguas asoman por arriba
      e.lienzo(k, w, a, g => { const l = g.createLinearGradient(0, 0, 0, a); l.addColorStop(0, '#1c0a08'); l.addColorStop(.45, '#7a2410'); l.addColorStop(1, '#ffb03c'); g.fillStyle = l; g.fillRect(0, 0, w, a); }); e.add.image(X, Y, k).setOrigin(.5, 1).setDepth(.58); e.add.image(X, Y - a + 6, 'hollin').setOrigin(.5, 1).setDepth(.57).setScale((w + 6) / 20, 1);
      const im = e.add.sprite(X, Y + 1, 'incendio', 0).setOrigin(.5, 1).setDepth(.6); im.setCrop(16 - (w >> 1) - 1, 0, w + 2, 31); return { X, Y, f: i * 1.7, im, luz: e.add.image(X, Y - a / 2, 'halo').setBlendMode(M.ADD).setDepth(1.35).setTint(0xffa050).setScale(.85) }; });
    this.humo = e.add.particles(0, 0, 'mota', { emitting: false, lifespan: { min: 1900, max: 3200 }, speedX: { min: 3, max: 14 }, speedY: { min: -30, max: -17 }, scale: { start: 1, end: 4.2 }, alpha: { start: .42, end: 0 }, tint: [0x3a2834, 0x4f3a46, 0x5f4854] }).setDepth(.66);
    this.pavesas = e.add.particles(0, 0, 'px', { emitting: false, lifespan: { min: 2200, max: 4200 }, speedX: { min: 5, max: 20 }, speedY: { min: -16, max: 9 }, scale: { start: .8, end: .3 }, alpha: { start: .95, end: 0 }, tint: [0xffc255, 0xff7a2a, 0x8a4a3a] }).setDepth(7.07);
    this.puertas = EDIFICIOS.flatMap(([k, a0, b0, , , , espejo], n) => (PUERTAS[k] || []).filter(([x0, x1]) => x0 >= a0 && x1 <= b0).map(([x0, x1, alto]) => { const c = e.casas[n], w = x1 - x0, x = c.x + (espejo ? Math.min(b0, IMAGENES[k].width) - x1 : x0 - a0); return { k, x0, w, alto, espejo, x: x + w / 2, y: c.y, n }; }));
    this.sig = 2000 + Math.random() * 4000; this.sigHumo = 0; }
  // Solo se abre una puerta si la calle está tranquila: nunca en las plazas, ni en una escena, ni con otro grupo encima, ni mientras un vecino da su corazón
  puede() { const e = this.e, c = e.cid; if (e.tregua || e.escena || e.gritando || e.fin || e.oleadas || e.alcaide || e.arena || this.salen.length || c.vida < 2 || e.bodeguero && e.bodeguero.active && Math.abs(e.bodeguero.x - c.x) < 420) return false;
    const suelo = altura(c.x); if (suelo === null || Math.abs(c.y - suelo) > 70) return false; if ((e.ventanas || []).some(v => ['asoma', 'tira', 'mira'].includes(v.est) && Math.abs(v.x - c.x) < 220)) return false;
    return e.fijos.filter(o => o instanceof Enemigo && o.active && o.est !== 'muerto' && !o.tejado && Math.abs(o.x - c.x) < 260).length < 1; }
  paso() { const e = this.e, t = e.t, v = e.cameras.main.worldView, c = e.cid, q = CALMA ? 0 : t;
    this.fuegos.forEach(h => { if (Math.abs(h.X - v.centerX) > 260) return; h.im.setFrame((q / 105 + h.f | 0) % 5); h.luz.setAlpha(.5 + .16 * Math.sin(q / 70 + h.f) * Math.sin(q / 31)); });
    if (t > this.sigHumo) { this.sigHumo = t + 190; this.fuegos.forEach(h => { if (Math.abs(h.X - v.centerX) > 260) return; this.humo.emitParticleAt(h.X + Phaser.Math.Between(-4, 4), h.Y - 14, 1); if (Math.random() < .5) this.pavesas.emitParticleAt(h.X + Phaser.Math.Between(-6, 6), h.Y - 10, 1); }); const T = c.x / TAM; if (T > 84 && T < 358 && Math.random() < .3 && !CALMA) this.pavesas.emitParticleAt(v.x + Math.random() * 360, v.y + 20 + Math.random() * 110, 1); }
    if (t > this.sig && this.puede()) { const l = this.puertas.filter(p => !p.usada && t > (p.pasa || 0) && Math.abs(p.x - c.x) > 44 && Math.abs(p.x - c.x) < 160 && p.x > v.x + 24 && p.x < v.right - 24); if (l.length) { const p = l[Math.random() * l.length | 0]; if (Math.random() < .8) this.abre(p); else p.pasa = t + 14000; } } }
  azar(p, que) { return Modo.speedrun ? Azar.fijo(this.e.sys.settings.key + '|casa' + p.n + '.' + p.x0 + '|' + que) : Math.random(); }
  // La puerta tiembla, se abre de golpe y el soldado sale de lo oscuro
  async abre(p) { const e = this.e; p.usada = true; this.salen.push(p); this.sig = e.t + 6000 + Math.random() * 9000; const x0 = p.x - p.w / 2, y0 = p.y - p.alto, k = 'hoja' + p.k + p.x0 + (p.espejo ? 'e' : '');
    if (!e.textures.exists(k)) e.lienzo(k, p.w, p.alto, g => { const im = IMAGENES[p.k]; if (p.espejo) { g.translate(p.w, 0); g.scale(-1, 1); } g.drawImage(im, p.x0, im.height - p.alto, p.w, p.alto, 0, 0, p.w, p.alto); });
    const hueco = e.add.rectangle(x0, y0, p.w, p.alto, 0x140a12).setOrigin(0).setDepth(.71), luz = e.add.image(p.x, p.y - 14, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(.72).setTint(0xff9a4a).setScale(.4).setAlpha(0), hoja_ = e.add.image(x0, y0, k).setOrigin(0).setDepth(.76).setTint(0xdccdd2);
    son('puerta', p.x); e.tweens.add({ targets: hoja_, x: x0 + 1, duration: 45, yoyo: true, repeat: 4 }); await e.espera(520);
    son('portazo', p.x); e.fx.polvo(p.x, p.y, 4); e.tweens.add({ targets: hoja_, scaleX: .2, duration: 130, ease: 'Cubic.easeOut' }); e.tweens.add({ targets: luz, alpha: .55, duration: 200 });
    const n = (Modo.speedrun || e.cid.vida >= 3) && this.azar(p, 'cuantos') < .22 ? 2 : 1; for (let i = 0; i < n; i++) { if (i) await e.espera(1500); await this.sale(p, i); }
    this.salen.splice(this.salen.indexOf(p), 1); await e.espera(1600); e.tweens.add({ targets: luz, alpha: 0, duration: 300 }); son('ventana', p.x); e.tweens.add({ targets: hoja_, scaleX: 1, duration: 260, onComplete: () => { hueco.destroy(); luz.destroy(); hoja_.destroy(); } }); }
  async sale(p, i) { const e = this.e, d = Modo.speedrun || e.cid.x < p.x ? -1 : 1, K = ESPADAS[this.azar(p, 'quien' + i) * ESPADAS.length | 0], tex = { Mozo: 'mozo', Sargento: 'sargento', Bruto: 'bruto', Yelmo: 'yelmo' }[K.name] || 'soldado', s = e.add.sprite(p.x, p.y - 3, tex, 0).setOrigin(.5, 1).setDepth(.74).setScale(.84).setFlipX(d < 0), y1 = altura(p.x) + 1, t0 = e.t; let f = 0;
    while (f < 1) { f = Math.min(1, (e.t - t0) / 560); const l = Math.round(40 + 215 * f); s.setTint(l << 16 | l << 8 | l).setScale(.84 + .16 * f).setPosition(p.x + d * 7 * f, p.y - 3 + (y1 - p.y + 3) * f).setFrame(tex === 'soldado' ? (f * 5 | 0) % 8 : [1, 2, 3, 2][(f * 4 | 0) % 4]); if (f > .55) s.setDepth(4.9); await e.espera(16); }
    s.destroy(); if (e.fin) return; const o = e.pon(K, p.x + d * 7, null, { frase: SAQUEO[Math.random() * SAQUEO.length | 0] }); o.dir = d; o.setFlipX(d < 0); o.dePuerta = true; if (i) o.saludo = true; }
}
Object.assign(SONIDOS, {
  puerta: (S, o, t) => { [0, .11, .2, .33].forEach((d, i) => S.tabla(o, t + d, .09 + i * .02, 150 + i * 14)); }, // alguien empuja desde dentro
  portazo: (S, o, t) => { S.tabla(o, t, .3, 105); S.tambor(o, t, .26, 80); S.soplo(o, t, { v: .16, f: 900, f2: 240, q: .6, d: .1 }); S.soplo(o, t + .03, { v: .05, f: 420, f2: 700, q: 6, a: .05, d: .16 }); }
});
