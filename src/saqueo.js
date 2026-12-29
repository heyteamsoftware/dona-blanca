// La villa está siendo saqueada: columnas de humo al fondo, ventanas en llamas, pavesas y soldados que salen de las casas sin avisar, como en las recreativas de barrio.
// Nada de esto hace daño salvo los soldados. Las puertas las elige el azar: cada partida es distinta.
const PUERTAS = { casas1: [[114, 137, 40], [345, 366, 40]], casas2: [[247, 271, 46], [345, 366, 40]], casas3: [[191, 211, 40], [266, 292, 45]] }; // [x inicial y final en la lámina, alto]
const FUEGOS = [[4, 35, 133], [7, 34, 108], [11, 30, 108], [23, 71, 86], [22, 91, 86]]; // [casa, x, altura de la ventana sobre la base]
const SAQUEO = ['¡Esta casa ya está vacía!', '¡Aquí no queda ni pan!', '¿Quién va ahí fuera?', '¡Deja algo para los demás!', '¡Suelta la espada y vete!', '¡Lo que hay aquí es del rey!'];

function arteSaqueo(e) { const T = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // Humo lejano: bocanadas que suben, se ensanchan y se deshacen con el viento. Seis cuadros que enlazan sin salto
  if (!e.textures.exists('humareda')) { const W = 104, H = 118, N = 44, C = 6, t = e.textures.createCanvas('humareda', W * C, H), az = i => { const q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); };
    for (let c = 0; c < C; c++) { const im = t.context.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let d = 0, luz = 0; for (let i = 0; i < N; i++) { const u = (i + c / C) / N, r = 3.4 + u * 15 + az(i) * u * 6, X = 11 + u ** 1.4 * 52 + (az(i + 40) - .5) * 9 * u, Y = H - 3 - u ** .92 * (H - 20), q = Math.hypot(x - X, (y - Y) * 1.15) / r; if (q < 1) { const k = (1 - q * q) * Math.min(1, (1 - u) * 1.5) * (.75 + .25 * az(i + 9)); d = d + k * .5 * (1 - d); luz += k * ((X - x) / r * .7 + (y - Y) / r * .5); } }
        const v = Math.floor(d * 6 + T[(y & 3) * 4 + (x & 3)] / 16 - .25); if (v > 0) im.data.set([...(luz > .16 ? [126, 78, 92] : luz > -.1 ? [80, 54, 76] : [50, 36, 58]), Math.min(235, v * 42)], (y * W + x) * 4); } t.context.putImageData(im, c * W, 0); t.add(c, 0, c * W, 0, W, H); } t.refresh(); }
  if (!e.textures.exists('hollin')) e.lienzo('hollin', 34, 40, g => { for (let y = 0; y < 40; y++) for (let x = 0; x < 34; x++) { const k = y / 40, v = Math.max(0, 1 - Math.abs(x - 17) / (9 + (1 - k) * 8)) * (.25 + k * .85); if (v * 16 > T[(y & 3) * 4 + (x & 3)] + 1) { g.fillStyle = 'rgba(24,12,20,.62)'; g.fillRect(x, y, 1, 1); } } });
}

class Saqueo {
  constructor(e) { this.e = e; arteSaqueo(e); const M = Phaser.BlendModes; this.salen = [];
    this.lejos = e.villa.flatMap((v, i) => [[64, -12, 0], [318, -8, 3]].map(([x, y, f]) => ({ v, x: i % 2 ? 448 - x : x, y, f, im: e.add.sprite(0, 0, 'humareda', 0).setOrigin(.106, 1).setScrollFactor(0).setDepth(-9.2).setAlpha(.85), luz: e.add.image(0, 0, 'halo').setScrollFactor(0).setDepth(-9.15).setBlendMode(M.ADD).setTint(0xff8a3a).setScale(.24) })));
    this.fuegos = FUEGOS.map(([n, x, h], i) => { const c = e.casas[n], X = c.x + x, Y = c.y - h; e.add.image(X, Y - 8, 'hollin').setOrigin(.5, 1).setDepth(.5); return { X, Y, f: i * 1.7, im: e.add.sprite(X, Y + 9, 'incendio', 0).setOrigin(.5, 1).setDepth(.6), luz: e.add.image(X, Y - 4, 'halo').setBlendMode(M.ADD).setDepth(1.35).setTint(0xffa050).setScale(.85) }; });
    this.humo = e.add.particles(0, 0, 'mota', { emitting: false, lifespan: { min: 1900, max: 3200 }, speedX: { min: 3, max: 14 }, speedY: { min: -30, max: -17 }, scale: { start: 1, end: 4.2 }, alpha: { start: .42, end: 0 }, tint: [0x3a2834, 0x4f3a46, 0x5f4854] }).setDepth(.66);
    this.pavesas = e.add.particles(0, 0, 'px', { emitting: false, lifespan: { min: 2200, max: 4200 }, speedX: { min: 5, max: 20 }, speedY: { min: -16, max: 9 }, scale: { start: .8, end: .3 }, alpha: { start: .95, end: 0 }, tint: [0xffc255, 0xff7a2a, 0x8a4a3a] }).setDepth(7.07);
    this.puertas = EDIFICIOS.flatMap(([k, a0, b0, , , , espejo], n) => (PUERTAS[k] || []).filter(([x0, x1]) => x0 >= a0 && x1 <= b0).map(([x0, x1, alto]) => { const c = e.casas[n], w = x1 - x0, x = c.x + (espejo ? Math.min(b0, IMAGENES[k].width) - x1 : x0 - a0); return { k, x0, w, alto, espejo, x: x + w / 2, y: c.y, n }; }));
    this.sig = 2000 + Math.random() * 4000; this.sigHumo = 0; }
  // Solo se abre una puerta si la calle está tranquila: nunca en las plazas, ni en una escena, ni con otro grupo encima, ni mientras un vecino da su corazón
  puede() { const e = this.e, c = e.cid; if (e.tregua || e.escena || e.gritando || e.fin || e.oleadas || e.alcaide || e.arena || this.salen.length || c.vida < 2 || e.bodeguero && e.bodeguero.active && Math.abs(e.bodeguero.x - c.x) < 420) return false;
    const suelo = altura(c.x); if (suelo === null || Math.abs(c.y - suelo) > 70) return false; if ((e.ventanas || []).some(v => ['asoma', 'tira', 'mira'].includes(v.est) && Math.abs(v.x - c.x) < 220)) return false;
    return e.fijos.filter(o => o instanceof Enemigo && o.active && o.est !== 'muerto' && !o.tejado && Math.abs(o.x - c.x) < 260).length < 1; }
  paso() { const e = this.e, t = e.t, v = e.cameras.main.worldView, c = e.cid, q = CALMA ? 0 : t;
    this.lejos.forEach(h => { const x = h.v.x + h.x, y = h.v.y + h.y, ve = x > -110 && x < 440 && c.x > 84 * TAM; /* en el campo, el castillo se ve limpio; el humo siempre queda por detrás de él */ h.im.setVisible(ve); h.luz.setVisible(ve); if (!ve) return; h.im.setPosition(x, y + 10).setFrame((q / 210 + h.f | 0) % 6); h.luz.setPosition(x, y + 6).setAlpha(.5 + .2 * Math.sin(q / 130 + h.f * 2)); });
    this.fuegos.forEach(h => { if (Math.abs(h.X - v.centerX) > 260) return; h.im.setFrame((q / 105 + h.f | 0) % 5); h.luz.setAlpha(.5 + .16 * Math.sin(q / 70 + h.f) * Math.sin(q / 31)); });
    if (t > this.sigHumo) { this.sigHumo = t + 190; this.fuegos.forEach(h => { if (Math.abs(h.X - v.centerX) > 260) return; this.humo.emitParticleAt(h.X + Phaser.Math.Between(-4, 4), h.Y - 14, 1); if (Math.random() < .5) this.pavesas.emitParticleAt(h.X + Phaser.Math.Between(-6, 6), h.Y - 10, 1); }); const T = c.x / TAM; if (T > 84 && T < 358 && Math.random() < .3 && !CALMA) this.pavesas.emitParticleAt(v.x + Math.random() * 360, v.y + 20 + Math.random() * 110, 1); }
    if (t > this.sig && this.puede()) { const l = this.puertas.filter(p => !p.usada && t > (p.pasa || 0) && Math.abs(p.x - c.x) > 44 && Math.abs(p.x - c.x) < 160 && p.x > v.x + 24 && p.x < v.right - 24); if (l.length) { const p = l[Math.random() * l.length | 0]; if (Math.random() < .8) this.abre(p); else p.pasa = t + 14000; } } }
  // La puerta tiembla, se abre de golpe y el soldado sale de lo oscuro
  async abre(p) { const e = this.e; p.usada = true; this.salen.push(p); this.sig = e.t + 6000 + Math.random() * 9000; const x0 = p.x - p.w / 2, y0 = p.y - p.alto, k = 'hoja' + p.k + p.x0 + (p.espejo ? 'e' : '');
    if (!e.textures.exists(k)) e.lienzo(k, p.w, p.alto, g => { const im = IMAGENES[p.k]; if (p.espejo) { g.translate(p.w, 0); g.scale(-1, 1); } g.drawImage(im, p.x0, im.height - p.alto, p.w, p.alto, 0, 0, p.w, p.alto); });
    const hueco = e.add.rectangle(x0, y0, p.w, p.alto, 0x140a12).setOrigin(0).setDepth(.71), luz = e.add.image(p.x, p.y - 14, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(.72).setTint(0xff9a4a).setScale(.4).setAlpha(0), hoja_ = e.add.image(x0, y0, k).setOrigin(0).setDepth(.76).setTint(0xdccdd2);
    son('puerta', p.x); e.tweens.add({ targets: hoja_, x: x0 + 1, duration: 45, yoyo: true, repeat: 4 }); await e.espera(520);
    son('portazo', p.x); e.fx.polvo(p.x, p.y, 4); e.tweens.add({ targets: hoja_, scaleX: .2, duration: 130, ease: 'Cubic.easeOut' }); e.tweens.add({ targets: luz, alpha: .55, duration: 200 });
    const n = e.cid.vida >= 3 && Math.random() < .22 ? 2 : 1; for (let i = 0; i < n; i++) { if (i) await e.espera(1500); await this.sale(p, i); }
    this.salen.splice(this.salen.indexOf(p), 1); await e.espera(1600); e.tweens.add({ targets: luz, alpha: 0, duration: 300 }); son('ventana', p.x); e.tweens.add({ targets: hoja_, scaleX: 1, duration: 260, onComplete: () => { hueco.destroy(); luz.destroy(); hoja_.destroy(); } }); }
  async sale(p, i) { const e = this.e, d = e.cid.x < p.x ? -1 : 1, s = e.add.sprite(p.x, p.y - 3, 'soldado', 0).setOrigin(.5, 1).setDepth(.74).setScale(.84).setFlipX(d < 0), y1 = altura(p.x) + 1, t0 = e.t; let f = 0;
    while (f < 1) { f = Math.min(1, (e.t - t0) / 560); const l = Math.round(40 + 215 * f); s.setTint(l << 16 | l << 8 | l).setScale(.84 + .16 * f).setPosition(p.x + d * 7 * f, p.y - 3 + (y1 - p.y + 3) * f).setFrame((f * 5 | 0) % 8); if (f > .55) s.setDepth(4.9); await e.espera(16); }
    s.destroy(); if (e.fin) return; const o = e.pon(Caballero, p.x + d * 7, null, { frase: SAQUEO[Math.random() * SAQUEO.length | 0] }); o.dir = d; o.setFlipX(d < 0); o.dePuerta = true; if (i) o.saludo = true; }
}
Object.assign(SONIDOS, {
  puerta: (S, o, t) => { [0, .11, .2, .33].forEach((d, i) => S.tabla(o, t + d, .09 + i * .02, 150 + i * 14)); }, // alguien empuja desde dentro
  portazo: (S, o, t) => { S.tabla(o, t, .3, 105); S.tambor(o, t, .26, 80); S.soplo(o, t, { v: .16, f: 900, f2: 240, q: .6, d: .1 }); S.soplo(o, t + .03, { v: .05, f: 420, f2: 700, q: 6, a: .05, d: .16 }); }
});
