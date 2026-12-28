// Los golpes básicos del Cid. Cada uno tiene dos dibujos en la hoja 'golpes' (preparación e impacto) y su propia estela.
// estela: arco [ángulo inicial, final (grados, 0 = delante, -90 = arriba), aplastado] o estocada [altura, inclinación]. fin: vale para rematar la tanda
const GOLPES = [
  { n: 'Tajo cruzado', arco: [-125, 38, 1] }, { n: 'Tajo ascendente', arco: [70, -100, 1] }, { n: 'Revés', arco: [-165, -8, .45] }, { n: 'Hachazo', arco: [-100, 30, 1], fin: true, avanza: 60 },
  { n: 'Estocada alta', punta: [-27, 0] }, { n: 'Estocada a fondo', punta: [-23, 0], fin: true, avanza: 95 }, { n: 'Estocada en dos pasos', punta: [-26, 0], avanza: 40 }, { n: 'Estocada tras el escudo', punta: [-26, 0], avanza: 50 },
  { n: 'Golpe de escudo', empuje: 26, fin: true, avanza: 90 }, { n: 'Pomazo', empuje: 34, avanza: 45 }, { n: 'Mazazo a dos manos', arco: [-150, 42, 1], fin: true }, { n: 'Patada', empuje: 24, fin: true },
  { n: 'Tajo con giro', arco: [-190, -4, .4], fin: true, avanza: 40 }, { n: 'Barrido', arco: [165, 14, .3], baja: 14 }, { n: 'Golpe a la carrera', arco: [-115, 34, 1], fin: true, avanza: 80 }, { n: 'Tajo a la inversa', arco: [-170, -6, .35] },
  { n: 'Caída con tajo', arco: [-130, 48, 1], aire: true }, { n: 'Picado', punta: [-20, .2], aire: true }, { n: 'Giro en el aire', arco: [-195, -8, .4], aire: true }, { n: 'Tajo ascendente en el aire', arco: [80, -115, 1], aire: true }
];
const Tanda = { bolsas: {}, n: 0, ultimo: -1, hasta: 0,
  // Baraja sin repetir: hasta que no salen todos los de un tipo no vuelve ninguno
  saca(tipo, vale) { let b = this.bolsas[tipo]; if (!b || !b.length) { b = this.bolsas[tipo] = GOLPES.map((g, i) => i).filter(i => vale(GOLPES[i]) && !GOLPES[i].quitado); b.sort(() => Math.random() - .5); if (b[b.length - 1] === this.ultimo) b.reverse(); } return this.ultimo = b.pop(); },
  // El tercero de una tanda es siempre un remate
  elige(t, aire) { this.n = t < this.hasta ? this.n + 1 : 1; this.hasta = t + 780; if (aire) return this.saca('aire', g => g.aire); if (this.n % 3 === 0) return this.saca('fin', g => g.fin); return this.saca('suelo', g => !g.aire && !g.fin); } };
Object.assign(Nivel1.prototype, {
  // Cambia de hoja sin que se mueva el cuerpo, aunque los cuadros midan distinto
  viste(c, tex, f) { const w = c.frame.realWidth; c.setTexture(tex, f); if (c.frame.realWidth !== w) this.postura(c.agacha); },
  empiezaGolpe(c, suelo) { const i = Tanda.elige(this.t, !suelo), G = GOLPES[i]; c.golpe = i; c.dGolpe = c.dir; son(G.empuje ? 'empuje' : G.punta ? 'estocada' : 'tajo', undefined, .85 + (Tanda.n % 3 === 0 ? .3 : 0)); },
  // Pequeño avance del cuerpo, si hay suelo delante y nadie pegado
  avance(c, dt) { const G = GOLPES[c.golpe]; if (!G || !G.avanza || dt < 60 || dt > 170 || !this.hayPiso(c.x + c.dir * 16, c.y + 4)) return 0; return this.fijos.some(e => e instanceof Enemigo && e.est !== 'muerto' && Math.abs(e.x - c.x - c.dir * 14) < 13 && Math.abs(e.y - c.y) < 40) ? 0 : c.dir * G.avanza; },
  estelaGolpe(c) { const g = this.estelaG ||= this.add.graphics().setDepth(6.3).setBlendMode(Phaser.BlendModes.ADD), dt = this.t - c.at, G = GOLPES[c.golpe]; g.clear(); if (!G || dt < 45 || dt > 270) return; const d = c.dGolpe, cx = c.x + d * 3, cy = c.y - 23 + (G.baja || 0), cab = Math.min(1, (dt - 45) / 95), cola = Math.max(0, (dt - 110) / 160); if (cola >= 1) return;
    if (G.arco) { const [a0, a1, s] = G.arco, N = 14, P = (u, r) => { const a = (a0 + (a1 - a0) * u) * Math.PI / 180; return { x: cx + d * Math.cos(a) * r, y: cy + Math.sin(a) * r * s }; }, u0 = cola * cab, vela = (r0, col, al) => { for (let i = 0; i < N; i++) { const f = i / N, h = (i + 1) / N, u = u0 + (cab - u0) * f, v = u0 + (cab - u0) * h; g.fillStyle(col, al * h * (1 - cola)); g.fillPoints([P(u, 39), P(v, 39), P(v, 39 - (39 - r0) * h), P(u, 39 - (39 - r0) * f)], true); } }; vela(24, 0x9fc4ff, .34); vela(34, 0xffffff, .7); }
    else if (G.punta) { const [h, m] = G.punta, x0 = cx + d * (6 + 26 * cola), x1 = cx + d * (14 + 36 * cab), y = c.y + h, Y = x => y + Math.abs(x - cx) * m; [[5, 0x9fc4ff, .22], [2, 0xffffff, .75]].forEach(([w, col, al]) => g.lineStyle(w, col, al * (1 - cola)).lineBetween(x0, Y(x0), x1, Y(x1))); }
    else { const r = 6 + 9 * cab, x = cx + d * 25, y = c.y - G.empuje; for (let i = -2; i <= 2; i++) { const a = i * .5; g.lineStyle(i ? 1 : 2, 0xfff0c8, .8 * (1 - cola)).lineBetween(x + d * Math.cos(a) * r, y + Math.sin(a) * r, x + d * Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6)); } } }
});
// Tonel que rueda de canto, como un barril de Donkey Kong: gravedad, rebote según la altura de la caída y velocidad según la cuesta
class Tonel extends Phaser.GameObjects.Sprite {
  constructor(e, x, y, dir, v, sube = -60) { super(e, x, y, 'rueda', 0); e.add.existing(this); this.setDepth(5.5); Object.assign(this, { dir, vx: v * dir, vy: sube, R: 11, giro: 0, bote: Math.random() < .35 ? .74 : .57, est: 'rueda', t0: e.t, vuelta: 0 }); this.body = { enable: true, destroy() { } }; e.toneles.push(this); }
  getCuerpo() { return new Phaser.Geom.Rectangle(this.x - 9, this.y - 9, 18, 19); }
  paso(d) { const e = this.scene, G = 640; if (Math.abs(this.x - e.cid.x) > 560 || e.t - this.t0 > 16000) return this.rompe(true);
    for (let n = 0; n < 2; n++) { const s = d / 2000; this.vy += G * s; this.x += this.vx * s; this.y += this.vy * s; const h = altura(this.x); if (h === null) return this.rompe(true); const a = altura(this.x - 6) ?? h, b = altura(this.x + 6) ?? h, m = (b - a) / 12, L = Math.hypot(1, m), nx = m / L, ny = -1 / L; // normal de la cuesta
      const hondo = this.y + this.R - h; if (hondo < 0) { this.suelo = false; continue; } this.y -= hondo; const vn = this.vx * nx + this.vy * ny;
      if (vn < -62) { const k = -vn * (1 + this.bote); this.vx += nx * k * .5; this.vy += ny * k; const f = Math.min(1, -vn / 330); son('tonel', this.x, .3 + f * .8); e.fx.polvo(this.x, h, 2 + (f * 6 | 0)); if (f > .6 && !CALMA && Math.abs(this.x - e.cid.x) < 200) e.cameras.main.shake(60, .002); this.suelo = false; } // bota
      else { const tx = -ny, ty = nx, vt = this.vx * tx + this.vy * ty + G * ty * .66 * s * 1.6; this.vx = tx * vt; this.vy = ty * vt; this.suelo = true; } } // rueda pegado al suelo y la cuesta lo acelera
    const v = Math.abs(this.vx), min = 68, max = 145; if (this.suelo && (v < min || this.vx * this.dir < 0)) this.vx += (this.dir * min - this.vx) * Math.min(1, d / 260); if (v > max) this.vx = Math.sign(this.vx) * max;
    this.giro += this.vx * d / 1000 / this.R; this.rotation = Math.round(this.giro / (Math.PI / 8)) * (Math.PI / 8); // gira lo que avanza, a pasos de pixel art
    const c = e.cid; if (Phaser.Geom.Intersects.RectangleToRectangle(this.getCuerpo(), c.getCuerpo()) && e.herir(1, this.x, true) === 'dano') this.rompe(); }
  // Aros de hierro: la espada rebota. Hay que saltarlo o romperlo con el ataque cargado
  golpeado() { const e = this.scene, c = e.cid; son('tonel', this.x); son('bloqueo', this.x, .4); e.fx.astillas(this.x, this.y); c.retro = e.t + 120; c.vRetro = this.dir * 90; return false; }
  rompe(callado) { if (this.est === 'roto') return; this.est = 'roto'; this.body.enable = false; if (!callado) { son('tonelroto', this.x); this.scene.fx.vino(this.x, this.y, 16); this.scene.fx.astillas(this.x, this.y); } this.destroy(); }
}
// El tonel visto por la tapa: duelas, travesaño y aro. El travesaño deja ver cómo gira
function arteTonel(esc) { if (esc.textures.exists('rueda')) return; const N = 25, t = esc.textures.createCanvas('rueda', N, N), g = t.context, c = 12; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x - c, Y = y - c, r = Math.hypot(X, Y); if (r > 12.2) continue; let k; if (r > 11.2) k = '#1c0c14'; else if (r > 8.9) k = r > 10.2 ? '#4a4552' : '#8d8794'; else if (r > 8) k = '#3b2018'; else { const q = Math.floor((X + 20) / 4) % 2; k = X % 4 === 0 ? '#5a3320' : q ? '#a86c3e' : '#8f5932'; if (Math.abs(Y) <= 1) k = Math.abs(Y) === 1 ? '#6b3f26' : '#d09a5e'; if (Math.hypot(X - 3, Y + 4) < 1.6) k = '#4a1024'; } g.fillStyle = k; g.fillRect(x, y, 1, 1); } [[-10, 0], [10, 0], [0, -10], [0, 10]].forEach(([a, b]) => { g.fillStyle = '#d6d2dc'; g.fillRect(c + a, c + b, 1, 1); }); t.refresh(); }
