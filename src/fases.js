// Motor común de las fases 2 a 5. Aprovecha las reglas del nivel 1 (Cid, golpes, enemigos, muñecos) sobre mapas hechos con datos.
// Un mapa es una lista de suelos. Macizo: terreno. Fino: plataforma que se atraviesa desde abajo y se baja con escudo y salto.
const GRAFICOS_FASES = {}, VERSION_DIBUJOS = '?v=my8w38cc'; // demo.sh pone aquí la versión, para que el navegador no use dibujos viejos
// Hojas con varios cuadros; lo demás son imágenes sueltas
const CUADROS_FASES = { cidmas: 12, zombi: 12, zombifraile: 12, aragones: 12, aryelmo: 12, gemelo: 16, gemelogolpes: 3, arpaves: 6, ararquero: 6, ararquero2: 6, lanzapiedra: 6, lanzaolla: 6, sancho: 12, blanca: 8, babieca: 12, jinetes: 12, carro: 4, babiecasola: 8, rapto: 8, remate: 4, reyfin: 4 };
const Fases = { claves: [], orden: [],
  // Los dibujos de cada fase se piden al entrar en ella, para que el título salga igual de rápido
  async carga(ps) { await Promise.all(ps.map(p => PAQUETES[p].hecho ||= Promise.all(PAQUETES[p].dibujos.map(async k => { if (IMAGENES[k]) return; const i = new Image(); i.src = `img/fases/${k}.png${VERSION_DIBUJOS}`; await i.decode(); IMAGENES[k] = i; GRAFICOS_FASES[k] = true; })).catch(e => { PAQUETES[p].hecho = null; throw e; }))); },
  texturas(e) { Object.keys(GRAFICOS_FASES).forEach(k => { const i = IMAGENES[k], n = CUADROS_FASES[k]; if (!i || e.textures.exists(k)) return; if (!n) return e.textures.addImage(k, i); e.textures.addSpriteSheet(k, i, { frameWidth: i.width / n, frameHeight: i.height }); }); },
  para() { ['nivel1', ...this.claves].forEach(k => juego.scene.stop(k)); },
  // Entra en una escena de fase desde los menús
  async entra(k, d = {}) { UI.cerrar(); Bocadillos.limpia(); const C = document.createElement('div'); C.id = 'cargafase'; C.innerHTML = '<i></i><span>Cargando la fase…</span>'; $('#marco').append(C);
    try { await this.carga(this.escenas[k].paquetes); this.para(); juego.scene.start(k, d); } catch (err) { console.warn(err); titulo(); UI.aviso('No se ha podido cargar la fase. Prueba otra vez', 4000); } finally { C.remove(); } },
  escenas: {},
  registra(k, K, paquetes) { this.claves.push(k); this.escenas[k] = { K, paquetes }; juego.scene.add(k, class extends K { constructor() { super(k); } }); } };

class Mapa {
  // ancho y alto en casillas. suelos: { p: [[x, y, 'e'?], ...], fino, piel, curva }. La 'e' hace que el tramo que empieza ahí sea una escalera
  constructor({ ancho, alto = 30, suelos, muros = [], calle = false, hojas = false }) { Object.assign(this, { ancho, alto, muros, calle, hojas, ref: -9999, holgura: 22 }); this.suelos = suelos.map(s => ({ ...s, a: s.p[0][0] * TAM, b: s.p[s.p.length - 1][0] * TAM })); }
  set fino(v) { this.holgura = v; }
  alturaDe(s, px) { const x = Math.max(s.a, Math.min(s.b, px)) / TAM, p = s.p; let i = 0; while (i < p.length - 2 && x > p[i + 1][0]) i++; const [x0, y0, t] = p[i], [x1, y1] = p[i + 1], k = x1 === x0 ? 1 : (x - x0) / (x1 - x0), dy = y1 - y0;
    if (t === 'e') { const n = Math.max(1, Math.round(Math.abs(dy) * TAM / 8)); return Math.round((y0 + dy * Math.min(1, (Math.floor(k * n) + (dy < 0 ? 1 : 0)) / n)) * TAM); } // peldaños de 8 píxeles
    return Math.round((y0 + dy * (s.curva ? (1 - Math.cos(Math.PI * k)) / 2 : k)) * TAM + (s.curva ? Math.sin(x * 2.1) * 1.4 : 0)); }
  // Suelo que pisa quien está a la altura «ref»: el más alto de los que no quedan por encima de él
  altura(px, margen = 5) { let mejor = null, hondo = null; this.pisado = null; for (const s of this.suelos) { if (px < s.a - margen || px > s.b + margen || s.quitado) continue; const y = this.alturaDe(s, px); if (!s.fino) hondo = hondo === null ? y : Math.max(hondo, y); if (y >= this.ref - (s.fino ? this.holgura : 24) && (mejor === null || y < mejor)) { mejor = y; this.pisado = s; } } return mejor ?? hondo; }
  sobreFina(o) { this.ref = o.y; this.holgura = 14; this.altura(o.x); return !!(this.pisado && this.pisado.fino); }
  tipoEn(px) { this.altura(px); const s = this.pisado; return s ? { campo: 'hierba', madera: 'madera', tejado: 'teja' }[s.piel] || 'piedra' : 'piedra'; }
  // Rejilla de choques: solo el terreno macizo y los muros
  casillas() { const m = Array.from({ length: this.alto }, () => Array(this.ancho).fill(-1)); for (const s of this.suelos) if (!s.fino) for (let x = Math.floor(s.a / TAM); x < Math.min(this.ancho, Math.ceil(s.b / TAM)); x++) { let h = 0; for (let i = -9; i < 25; i++) { const q = x * TAM + i; h = Math.max(h, q < s.a ? s.p[0][1] * TAM : q > s.b ? s.p[s.p.length - 1][1] * TAM : this.alturaDe(s, q)); } /* en las puntas cuenta el pie del primer peldaño: si no, se choca con él al llegar andando */ /* 3 píxeles más abajo: sobre el suelo manda la curva, y la rejilla nunca asoma como un escalón */ for (let j = Math.ceil((h + 3) / TAM); j < Math.min(this.alto, s.hasta || this.alto); j++) m[j][x] = T.tierra; }
    for (const [a, b, y, z] of this.muros) for (let x = a; x <= b; x++) for (let j = y; j <= z; j++) if (m[j] && x < this.ancho) m[j][x] = T.piedra; return m; }
}

// Pieles del terreno: [imagen de arriba, fila donde empieza el suelo, imagen del cuerpo, desde qué fila, tinte]
const PIELES = {
  campo: () => ({ I: IMAGENES.tierra, sup: 10, C: IMAGENES.tierra, desde: 44 }),
  calle: e => ({ I: e.textures.get('empedrado').getSourceImage(), sup: 1, C: IMAGENES.tierra, desde: 44 }),
  losa: e => ({ I: e.textures.get('losas').getSourceImage(), sup: 1, C: IMAGENES.sillar, desde: 0, tinte: 'rgba(46,42,36,.6)' }),
  cripta: e => ({ I: e.textures.get('empedrado').getSourceImage(), sup: 2, C: IMAGENES.sillar, desde: 0, tinte: 'rgba(20,44,52,.72)' }),
  muro: () => ({ I: IMAGENES.muro, sup: 1, alto: 24, C: IMAGENES.muro, desde: 60 }),
  torre: e => ({ I: e.textures.get('losas').getSourceImage(), sup: 1, C: IMAGENES.sillar, desde: 0, tinte: 'rgba(60,34,34,.45)' })
};
function arteFases(e) {
  arteCalle(e);
  if (!e.textures.exists('losas')) e.lienzo('losas', 96, 14, g => { const p = lapiz(g); let s = 5; const az = n => (s = (s * 1103515245 + 12345) & 0x7fffffff) % n; p(0, 0, 96, 14, '#4a4038'); for (let x = 0; x < 96;) { const w = Math.min(96 - x, 14 + az(8)), c = ['#8a7c6a', '#94866f', '#7d7060'][az(3)]; p(x, 0, w - 1, 6, c); p(x, 0, w - 1, 1, '#b8a88c'); p(x, 5, w - 1, 1, '#5e5347'); x += w; } for (let x = -5; x < 96;) { const w = 18 + az(9); p(x, 7, w - 1, 7, '#6a5e50'); p(x, 7, w - 1, 1, '#8a7c6a'); x += w; } });
  hoja(e, 'hueso', 14, 6, [p => { p(2, 2, 10, 2, '#d8cfb4'); p(1, 1, 2, 2, '#e8e0c8'); p(1, 3, 2, 2, '#e8e0c8'); p(11, 1, 2, 2, '#e8e0c8'); p(11, 3, 2, 2, '#e8e0c8'); }]);
  if (!e.textures.exists('sombrafase')) e.lienzo('sombrafase', 96, 54, g => { const a = g.createRadialGradient(48, 26, 16, 48, 27, 62); a.addColorStop(0, '#ffffff'); a.addColorStop(.55, '#efe4e2'); a.addColorStop(1, '#7c6a88'); g.fillStyle = a; g.fillRect(0, 0, 96, 54); });
}
// Escena base de las fases. Cada una define: datos (mapa, fondos, controles…), monta(), puebla(), empieza(), zona() y propio()
class Fase extends Nivel1 {
  datos() { return {}; }
  // Phaser reutiliza la misma escena: al volver a entrar se borra todo lo que apuntó la partida anterior
  init(d) { if (!this.deSerie) this.deSerie = new Set([...Object.keys(this), 'deSerie']); else Object.keys(this).forEach(k => { if (!this.deSerie.has(k)) delete this[k]; }); super.init(d); this.trae = d.vida; this.traeExtra = d.extra; this.viene = d; }
  create() {
    Partida.escena = this.sys.settings.key; this.reinicia(); const D = this.D = this.datos(); MUNDO = this.mapa = new Mapa(D); Fases.texturas(this); arteFases(this); arteMuneco(this);
    Object.assign(this, { fondo: D.fondo || (D.alto || 30) * TAM + 30, escalas: [], trozos: [], casas: [], teas: [], faroles: [], agua: [], guardias: null, mirarLejos: 0, badajos: null, ventanas: [], ondean: [], telas: [], saqueo: { sig: 1e12, paso() { } }, saliendo: false, zonasHechas: new Set(), hablando: null, marcaTiempo: null, ajeno: false });
    const cam = this.cameras.main, W = D.ancho * TAM, H = (D.alto || 30) * TAM; cam.setBackgroundColor(D.color || '#0a060c');
    // D.aire: escena al aire libre, con los mismos fondos, plantas, bruma, sol y primer plano que el nivel 1
    if (D.aire) this.montaFondos(); else if (D.cielo) this.add.image(-6, -6, D.cielo).setOrigin(0).setDisplaySize(396, 228).setScrollFactor(0).setDepth(-10).setTint(D.cieloTinte || 0xffffff);
    // Fondos con paralaje. fx: cuánto se mueven con la cámara. Los que no caben a lo alto se colocan con y, y siguen un poco a la cámara con fy
    this.fondos = (D.fondos || []).filter(f => IMAGENES[f.k] || this.textures.exists(f.k)).map(f => { if (!this.textures.exists(f.k)) this.textures.addImage(f.k, IMAGENES[f.k]); const h = this.textures.get(f.k).getSourceImage().height; return Object.assign(this.add.tileSprite(-6, 0, 396, f.vertical ? 228 : h, f.k).setOrigin(0).setScrollFactor(0).setDepth(f.d ?? -8).setTint(f.tinte ?? 0xffffff).setAlpha(f.a ?? 1), { f }); });
    const mp = this.make.tilemap({ data: this.mapa.casillas(), tileWidth: TAM, tileHeight: TAM }); this.capa = mp.createLayer(0, mp.addTilesetImage('bloques', 'bloques', 16, 16), 0, 0).setVisible(false); this.capa.setCollision([T.tierra, T.piedra]);
    this.balcones = this.physics.add.staticGroup(); this.physics.world.setBounds(0, -400, W, H + 900); cam.setBounds(0, 0, W, H);
    this.pintaSuelos(); this.monta();
    this.controles = D.controles || [[2]]; this.cp = Math.min(this.cp, this.controles.length - 1); const alt = ([x, y]) => { MUNDO.ref = y === undefined ? -9999 : y * TAM - 20; return altura(x * TAM); };
    this.banderas = this.controles.map((c, i) => this.add.image(c[0] * TAM, alt(c) + 1, 'control', i <= this.cp ? (PASOS_COLOR - 1) * ONDAS : 0).setOrigin(.15, 1).setDepth(4.25).setVisible(i > 0));
    const c0 = this.controles[this.cp]; this.crearCid(c0[0] * TAM + 8, alt(c0)); if (this.trae) { this.cid.vida = this.trae; this.cid.extra = this.traeExtra || 0; }
    if (D.dorado) this.oro = dora(this.cid); // después de la torre, la armadura sigue siendo de oro
    this.flechas = this.physics.add.group({ allowGravity: false }); this.piedras = this.physics.add.group(); this.objetos = this.physics.add.staticGroup();
    if (D.aire) { MUNDO.ref = -9999; this.amb = new Ambiente(this, { controles: this.controles.map(([x]) => ({ x })), trastos: [], pendones: [], ...D.aire }); this.cine = null; } else {
    this.amb = { golpe: 0, pendones: [], paso() { }, tormenta() { }, escampa() { } }; if (juego.renderer.type === Phaser.WEBGL) { if (!Ambiente.lista) { juego.renderer.pipelines.addPostPipeline('Cine', Cine); Ambiente.lista = true; } cam.setPostPipeline('Cine'); const q = cam.getPostPipeline('Cine'); this.cine = Array.isArray(q) ? q[0] : q; const [som, luz, sat, con, res] = D.cine || [[.95, .91, 1.04], [1.05, 1.02, .96], 1.1, 1.08, .5]; Object.assign(this.cine, { som, luz, aj: [sat, con, res, 0], pulso: 0 }); } else this.cine = null; }
    this.fx = new Efectos(this); if (D.aire) { MUNDO.ref = -9999; this.luzDia(); this.primerPlano(D.aire.arboles || [], [], []); this.amanecer = new Amanecer(this); } else this.add.image(-6, -6, 'sombrafase').setOrigin(0).setDisplaySize(396, 228).setScrollFactor(0).setDepth(14).setBlendMode(Phaser.BlendModes.MULTIPLY).setAlpha(D.vineta ?? 1);
    if (!D.aire) this.noche = this.add.rectangle(-6, -6, 396, 228, 0x5a6f9e).setOrigin(0).setScrollFactor(0).setDepth(13.8).setBlendMode(Phaser.BlendModes.MULTIPLY).setAlpha(0);
    this.puebla();
    this.corazones = [0, 1, 2, 3].map(i => this.add.image(7 + i * 18, 6, 'corazon').setOrigin(0).setScrollFactor(0).setDepth(20)); this.extras = [0, 1, 2, 3].map(i => this.add.image(81 + i * 18, 6, 'extra').setOrigin(0).setScrollFactor(0).setDepth(20).setVisible(false));
    this.desvio = D.desvio ?? 26; cam.startFollow(this.cid, true, .12, D.lerpY ?? .1, 0, this.desvio); cam.fadeIn(600); Ambiental.calla(); if (D.musica) Musica.toca(D.musica); else if (D.musica === null) Musica.para(1.5);
    this.empieza();
  }
  monta() { } puebla() { } empieza() { } zona() { } propio() { }
  /* ---- Dibujo ---- */
  pintaSuelos() { this.mapa.suelos.forEach((s, n) => { if (s.oculto) return; if (s.fino) return this.pintaFino(s, n); const P = PIELES[s.piel || 'campo'](this), y0 = Math.min(...s.p.map(p => p[1])) * TAM - P.sup - 6, H = Math.min((s.hasta ? s.hasta * TAM : this.mapa.alto * TAM) - y0, 900);
      for (let x0 = s.a; x0 < s.b; x0 += 1024) { const w = Math.min(1024, s.b - x0); this.add.image(x0, y0, this.lienzo(`${this.sys.settings.key}s${n}_${x0}`, w, H, g => { const hc = P.C.height - P.desde, ha = P.alto || P.I.height;
          for (let x = 0; x < w; x++) { const y = this.mapa.alturaDe(s, x0 + x) - y0, X = x0 + x; for (let q = y - P.sup + ha - 2, k = 0; q < H; q += hc, k++) g.drawImage(P.C, X % P.C.width, P.desde, 1, hc, x, q, 1, hc); g.drawImage(P.I, X % P.I.width, 0, 1, ha, x, y - P.sup, 1, ha); }
          g.globalCompositeOperation = 'source-atop'; if (P.tinte) { g.fillStyle = P.tinte; g.fillRect(0, 0, w, H); } const aire = !!this.D.aire, d = g.createLinearGradient(0, aire ? 60 : 20, 0, aire ? 288 : Math.min(H, 260)); d.addColorStop(0, aire ? 'rgba(28,12,20,0)' : 'rgba(20,8,16,0)'); d.addColorStop(1, aire ? 'rgba(28,12,20,.5)' : 'rgba(20,8,16,.62)'); g.fillStyle = d; g.fillRect(0, 0, w, H);
          // Los cantos que dan a un hueco van sombreados y con filo
          g.globalCompositeOperation = 'source-over'; [[x0 === s.a && s.a > 0, 0, 1], [x0 + w === s.b && s.b < this.mapa.ancho * TAM, w - 1, -1]].forEach(([si, x, d]) => { if (si) for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(16,6,12,${i ? .42 - i * .055 : .9})`; const y = this.mapa.alturaDe(s, x0 + x) - y0; g.fillRect(x + i * d, y + 1, 1, H); } }); })).setOrigin(0).setDepth(s.prof ?? 3.6); } }); }
  pintaFino(s, n) { const w = s.b - s.a, y = Math.min(...s.p.map(p => p[1])) * TAM, t = s.piel || 'madera', h = t === 'madera' ? 13 : 16; this.add.image(s.a, y - 1, this.lienzo(`${this.sys.settings.key}f${n}`, w, h + 30, g => { const p = lapiz(g);
      if (t === 'madera') { for (let x = 0; x < w; x += 12) { const k = (x / 12 * 7 + n) % 3; p(x, 0, Math.min(11, w - x), 6, ['#8a5630', '#7a4a2a', '#96603a'][k]); p(x, 0, Math.min(11, w - x), 1, '#c08a52'); p(x + 2, 3, 6, 1, '#5b3420'); } p(0, 6, w, 2, '#2f1a14'); [4, w - 9].forEach(x => { p(x, 8, 5, 5, '#5b3420'); for (let i = 0; i < 9; i++) p(x + (x < w / 2 ? -4 + i : 8 - i) * 1, 13 + i, 3, 1, '#4a2a1a'); }); }
      else { const im = IMAGENES.sillar; for (let x = 0; x < w; x++) { const b = 10 + Math.round(2.2 * Math.sin(x * .5 + n) + 1.6 * Math.sin(x * 1.3)), q = Math.min(1, Math.min(x, w - 1 - x) / 5); g.drawImage(im, (x + n * 31) % im.width, 3, 1, 12, x, 0, 1, Math.max(4, b * (.5 + .5 * q))); } g.globalCompositeOperation = 'source-atop'; g.fillStyle = t === 'cripta' ? 'rgba(20,44,52,.6)' : 'rgba(40,24,30,.3)'; g.fillRect(0, 0, w, 30); g.fillStyle = t === 'cripta' ? '#8fa8a0' : '#e0b48c'; g.fillRect(0, 0, w, 1); g.globalCompositeOperation = 'source-over'; contorno(g, w, h + 30); } })).setOrigin(0).setDepth(s.prof ?? 3.4); }
  prop(k, x, y, d = 1.2, o = {}) { if (!this.textures.exists(k)) return null; MUNDO.ref = -9999; const im = this.add.image(x, y ?? altura(x) + 2, k).setOrigin(.5, 1).setDepth(d); if (o.espejo) im.setFlipX(true); if (o.escala) im.setScale(o.escala); if (o.tinte) im.setTint(o.tinte); return im; }
  // Hachón de pie, clavado en el suelo. Donde el fondo se mueve a otro ritmo (criptas, muralla) no se puede colgar nada de la pared
  hachon(tx, ty) { MUNDO.ref = ty === undefined ? -9999 : ty * TAM - 12; MUNDO.fino = 14; const x = tx * TAM, y = altura(x); if (y === null) return; this.teas.push(Object.assign(this.add.image(x, y + 2, 'tedero').setOrigin(.5, 1).setDepth(1.6), { f: x * .37 })); this.faroles.push(this.add.image(x, y - 38, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(1.65).setScale(.95)); }
  antorcha(x, y, gira) { const m = gira ? -1 : 1; this.teas.push(Object.assign(this.add.image(x, y, 'tea').setDepth(1.3).setFlipX(!!gira), { f: x * .37 })); this.faroles.push(this.add.image(x + 4 * m, y - 12, 'halo').setBlendMode(Phaser.BlendModes.ADD).setDepth(1.4).setScale(.85)); }
  escala(x, y0, y1) { const X = x * TAM, a = y0 * TAM, b = y1 * TAM; this.escalas.push({ x: X, a, b }); return this.add.image(X, a - 10, this.lienzo('escala' + x + '_' + y0, 36, b - a + 12, g => { const p = lapiz(g), H = b - a + 12; for (let y = 6; y < H; y += 8) { p(3, y, 30, 3, '#7a4a2a'); p(3, y, 30, 1, '#b07a4a'); } [1, 31].forEach(q => { p(q, 0, 4, H, '#6b3f26'); p(q, 0, 1, H, '#a8714a'); }); contorno(g, 36, H); })).setOrigin(.5, 0).setDepth(3.3); }
  /* ---- Gente ---- */
  pone(K, tx, extra = {}, ty) { MUNDO.ref = ty === undefined ? -9999 : ty * TAM - 12; MUNDO.fino = 14; const y = altura(tx * TAM); return y === null ? null : this.pon(K, tx * TAM, y + 1, extra); }
  figura(k, x, f, d = 4.6, y) { MUNDO.ref = y ?? -9999; return this.add.sprite(x, y ?? altura(x) + 1, k, f).setOrigin(.5, 1).setDepth(d); }
  async di(q, t, ms, habla) { Bocadillos.di(this, q, t, ms, q === this.cid ? 54 : q.alto || 50); const h = this.t + ms; let sale = false; this.espera(ms + 120, true).then(() => sale = true); while (!sale) { if (habla) habla(this.t < h - 500 && (this.t / 170 | 0) % 2 === 1); await this.espera(16); } if (habla) habla(false); }
  async camina(x, tope = 6000) { const c = this.cid, d = Math.sign(x - c.x) || 1; if (Math.abs(x - c.x) > 4) { this.mando = d; await this.hasta(() => (x - c.x) * d <= 2, tope); } this.mando = 0; c.setVelocityX(0); }
  /* ---- Aura divina: silueta encendida que late alrededor del Cid (y de Babieca, si la monta), resplandor y chispas de oro que suben ---- */
  auraDivina() { if (this.divina) return; const c = this.cid, ADD = Phaser.BlendModes.ADD, capa = (e, a, col) => Object.assign(this.add.image(c.x, c.y, c.texture.key, c.frame.name).setBlendMode(ADD).setAlpha(0), { e, a, col }), capas = [capa(1.2, .3, 0xff9a2a), capa(1.1, .5, 0xffd45a)], halo = this.add.image(c.x, c.y, 'halo').setBlendMode(ADD).setAlpha(0).setTint(0xffc860);
    const motas = this.add.particles(0, 0, 'px', { frequency: CALMA ? 160 : 34, lifespan: { min: 500, max: 1100 }, x: { onEmit: () => c.x + (Math.random() - .5) * Math.min(74, c.frame.realWidth * .62) }, y: { onEmit: () => c.y - Math.random() * 30 }, speedY: { min: -58, max: -20 }, speedX: { min: -8, max: 8 }, scale: { start: 1, end: .3 }, alpha: { start: .95, end: 0 }, tint: [0xfff6d0, 0xffe08a, 0xffb83a], blendMode: ADD }), t0 = this.t;
    this.divina = () => { const k = Math.min(1, (this.t - t0) / 700), ve = c.visible && c.alpha > .05, late = CALMA ? 0 : Math.sin(this.t / 150) * .025 + Math.sin(this.t / 61) * .012, d = c.depth, H = c.frame.realHeight; capas.forEach((q, i) => { const e = q.e + late * (i ? 1 : 1.6); q.setTexture(c.texture.key, c.frame.name).setOrigin(c.originX, c.originY).setFlipX(c.flipX).setRotation(c.rotation).setPosition(c.x, c.y + (e - 1) * 22).setScale(e).setDepth(d - .02 + i * .005).setTintFill(q.col).setAlpha(ve ? q.a * k * (.85 + late * 5) : 0); });
      halo.setPosition(c.x, c.y - 22).setScale((H > 80 ? 2.3 : 1.7) + late * 3).setDepth(d - .03).setAlpha(ve ? .42 * k : 0); motas.setDepth(d + .02); motas.emitting = ve; }; }
  /* ---- La canción cierra el mapa: remata(ms) la lleva a su final para que el último golpe caiga cuando acabe la escena; golpeFinal() espera a ese golpe. Se puede volver a llamar si el jugador salta un diálogo ---- */
  remata(ms) { this.tFinal = this.t + ms; Musica.cierra(ms).catch(e => console.warn('Sin cierre:', e)); }
  faltan() { const f = Musica.falta(); return f === null ? this.tFinal - this.t : f * 1000; }
  golpeFinal(antes = 0) { return this.hasta(() => this.faltan() <= antes, Math.max(0, this.tFinal - this.t) + 3500); }
  mirar(d) { const c = this.cid; c.dir = d; c.setFlipX(d < 0); }
  // Tropa escogida: para más golpes, se repone antes y los que tiran sueltan dos o tres flechas seguidas
  elite(o) { if (!o || o instanceof Campeon) return; if (o.T) o.T = { ...o.T, para: Math.min(.86, o.T.para * 1.45 + .18), guarda: 1100, alza: o.T.alza * .9 }; if (o instanceof Arquero) o.rafaga = o instanceof Arquero2 ? 3 : 2; else if (o instanceof Ballestero) { const n = o instanceof Pavesero ? 3 : 2, e = this; o.suelta = function (x, y, tiro) { for (let i = 0; i < n; i++) i ? e.time.delayedCall(i * 270, () => { if (this.active && this.est !== 'muerto' && !this.reac) tiro(x, y); }) : tiro(x, y); }; } }
  // Cambia de escena con fundido, conservando la vida
  async sale(k, d = {}) { if (this.saliendo) return; this.saliendo = true; this.escena = true; const c = this.cid; const f = Musica.falta('fin'), ms = f === null ? 700 : Math.max(700, Math.min(4200, f * 1000)); /* si la canción está dando su último acorde, el fundido dura lo que él */ this.cameras.main.fadeOut(ms > 1500 ? ms * .8 : 700); await this.espera(ms + 60); Bocadillos.limpia(); $('#aviso').classList.remove('ver'); const falta = Fases.escenas[k].paquetes.filter(p => !PAQUETES[p].hecho); if (falta.length) UI.aviso('Cargando…', 1500); await Fases.carga(Fases.escenas[k].paquetes); this.scene.start(k, { vida: Math.max(1, c.vida), extra: c.extra, ...d }); }
  /* ---- Cada cuadro ---- */
  update(_, d) {
    if (this.helado > 0) { this.helado -= d; if (this.helado > 0) return; this.helado = 0; this.physics.world.resume(); }
    d = this.d = Math.min(d, 40); this.t += d; if (!this.fin) Partida.t += d; const c = this.cid, cam = this.cameras.main; MUNDO = this.mapa;
    this.esperas.slice().forEach(q => { if (q.si()) { this.esperas.splice(this.esperas.indexOf(q), 1); q.ok(); } }); if (!this.sys.isActive()) return;
    if (!this.cerrada && !this.camaraSuelta) { const meta = this.mirarLejos || -c.dir * (Math.abs(c.body.velocity.x) > 40 ? 30 : 14); this.miraX = (this.miraX || 0) + (meta - (this.miraX || 0)) * .035; cam.setFollowOffset(Math.round(this.D.quietaX ? 0 : this.miraX), this.desvio); }
    if (!this.escena && Ent.tomar('codice') && !this.fin) return this.leer(ok => UI.codice(ok));
    apoya(c); if (!this.fin || this.escena) { if (!this.trepa(c)) this.mueve(c); }
    this.fijos = this.fijos.filter(e => e.active); this.fijos.forEach(e => { if (e.y > this.fondo + 60 && e.est !== 'muerto') e.destroy(); }); this.vecinos = this.vecinos.filter(v => v.active); this.vecinos.forEach(v => { MUNDO.ref = v.y; v.paso(this, d); }); this.toneles = this.toneles.filter(t => t.est !== 'roto'); this.toneles.slice().forEach(t => { MUNDO.ref = t.y; t.paso(d); }); if (this.oleadas) this.oleadas.paso(); this.pedradas(); this.recoge(); this.pasoFijos(); this.pasoFlechas(); this.pasoTrozos(d); MUNDO.ref = c.y; MUNDO.fino = 14;
    if (this.D.aire) { this.mueveFondos(); this.pasoLuz(); MUNDO.ref = -9999; this.amb.paso(d); MUNDO.ref = c.y; }
    this.fondos.forEach(q => { const f = q.f; q.tilePositionX = cam.scrollX * (f.fx ?? .3) + (f.viento || 0) * this.t; if (f.vertical) q.tilePositionY = cam.scrollY * f.fy; else q.y = Math.round((f.y ?? 0) - cam.scrollY * (f.fy ?? 0)); });
    this.corazones.forEach((k, i) => k.setFrame(i < c.vida ? 0 : 1)); this.extras.forEach((k, i) => k.setVisible(i < c.extra)); this.faroles.forEach((h, i) => h.setAlpha(CALMA ? .7 : .62 + .14 * Math.sin(this.t / 260 + i * 1.9))); if (!CALMA) this.teas.forEach(q => q.setFrame((this.t / 110 + q.f | 0) % 5));
    if (this.cine) { this.amb.golpe = Math.max(0, this.amb.golpe - d / 420); const mal = c.vida === 1 && !c.extra && !this.fin; this.cine.pulso += ((this.amb.golpe * 1.5 + (mal ? .55 + .3 * Math.sin(this.t / 210) : 0)) - this.cine.pulso) * .25; if (Musica.suena) Musica.filtro(UI.abierto ? 650 : mal ? 2100 : this.D.filtro || 20000); }
    Bocadillos.paso(this); if (!c.desvanece) c.setAlpha(this.t < c.parpadeo && (this.t / 60 | 0) % 2 ? .35 : 1); this.fx.paso(c); this.sombra(); if (this.divina) this.divina(); if (this.escribe) this.escribe(); this.sigueSol(); this.ondea(c); this.regresa(); this.zonas(c); this.munecos.forEach(m => m.paso(d)); MUNDO.ref = c.y; this.propio(d);
  }
  ondea() { const v = this.cameras.main.worldView; this.banderas.forEach((b, i) => { if (b.x < v.x - 40 || b.x > v.right + 40) return; const s = i > this.cp ? 0 : b.toma ? Math.min(PASOS_COLOR - 1, 1 + (this.t - b.toma) / 130 | 0) : PASOS_COLOR - 1; b.setFrame(s * ONDAS + (CALMA ? 0 : (this.t / 120 + i * 1.3 | 0) % ONDAS)); }); }
  zonas(c) { if (this.fin) return; const x = c.x / TAM, y = c.y / TAM; this.controles.forEach(([k, z], i) => { if (i > this.cp && x >= k && x < k + 14 && (z === undefined || Math.abs(y - z) < 5)) { this.cp = i; this.tomaBandera(i); UI.aviso('Punto de control', 1400); } });
    if (!this.escena) (this.D.pistas || []).forEach(([p, t], i) => { if (!this.pistas.has(i) && x >= p && x < p + 8) { this.pistas.add(i); UI.aviso(t, 4200); } }); this.zona(c, x, y); }
  // Una sola vez al cumplirse algo
  una(k, si, f) { if (!si || this.zonasHechas.has(k)) return; this.zonasHechas.add(k); f(); }
  /* ---- Escalas de mano: se sube con el salto y se baja con el escudo ---- */
  trepa(c) { const E = window.EntReal, L = this.escalas.find(l => Math.abs(c.x - l.x) < 15 && c.y > l.a - 3 && c.y <= l.b + 8), listo = !this.escena && !c.hundido && this.t > c.gol + 260;
    if (!c.sube) { if (!L || !listo || c.carga || c.esp || this.t < (c.sinEscala || 0)) return false; const arriba = E.salto && c.y > L.a + 10, abajo = E.abajo && c.y < L.b - 10 && c.y <= L.a + 4; if (!arriba && !abajo) return false; if (abajo && !E.tomar('abajo', 400)) return false; E.tomar('salto', 1e4); c.sube = L; c.rec = 0; this.postura(false); c.body.setAllowGravity(false); c.body.setGravityY(0); c.baja = this.t + 200; if (abajo) c.y += 6; }
    const l = c.sube, fuera = () => { c.sube = null; c.body.setAllowGravity(true); c.setTexture('cid', 0); this.postura(false); c.suelo = -999; c.sinEscala = this.t + 250; return false; };
    if (!listo) return fuera(); c.setVelocityX(0); c.x += (l.x - c.x) * .3; const v = E.salto ? -66 : E.abajo ? 78 : 0; c.setVelocityY(v); c.baja = this.t + 60;
    if ((E.izq || E.der) && !E.salto && !E.abajo) { this.mirar(E.der ? 1 : -1); c.setVelocityX(c.dir * 70); return fuera(); }
    if (c.y <= l.a + 1 && v < 0) { c.y = l.a; c.setVelocityY(0); c.baja = 0; fuera(); c.setVelocityY(-60); c.suelo = this.t; E.salto = false; return true; } if (c.y >= l.b - 1 && v > 0) { c.baja = 0; return fuera(); }
    c.rec += Math.abs(v) * this.d / 1000; const f = (c.rec / 7 | 0) % 4; if (f !== c.fEscala) { c.fEscala = f; if (v && f % 2 === 0) son('paso_madera', c.x, .7); } if (this.textures.exists('cidmas')) { c.setTexture('cidmas', f); c.body.setSize(12, 34, false).setOffset(34, 29); } else c.setTexture('cid', 6); c.setFlipX(false); return true; }
  // Postura suelta de la hoja nueva (arrodillado, patada, colgado…)
  gestoMas(n) { const c = this.cid; if (n == null) { c.posturaFija = null; c.setTexture('cid', 0); this.postura(false); return; } c.posturaFija = n; if (this.textures.exists('cidmas')) { c.setTexture('cidmas', n); c.body.setSize(12, 34, false).setOffset(34, 29); } }
  mueve(c) { if (c.posturaFija != null) { c.setVelocityX(0); return; } super.mueve(c); }
  /* ---- Trozos sueltos: huesos, miembros, cascotes ---- */
  trozo(k, x, y, vx, vy, o = {}) { const im = this.add.image(x, y, k, o.f).setDepth(o.d ?? 4.7); if (o.tinte) im.setTint(o.tinte); if (o.escala) im.setScale(o.escala); this.trozos.push({ im, vx, vy, g: 560, giro: (Math.random() - .5) * 12, r: o.r ?? 3, t0: this.t, dura: o.dura ?? 5200, ruido: o.ruido }); return im; }
  pasoTrozos(ms) { const s = ms / 1000; this.trozos = this.trozos.filter(q => { const e = this.t - q.t0; if (!q.quieto) { q.vy += q.g * s; q.im.x += q.vx * s; q.im.y += q.vy * s; q.im.rotation += q.giro * s; MUNDO.ref = q.im.y; MUNDO.fino = 12; const h = altura(q.im.x, 0); if (h !== null && q.im.y > h - q.r && q.vy > 0 && q.im.y < h + 30) { q.im.y = h - q.r; if (q.ruido) son(q.ruido, q.im.x, Math.min(1, q.vy / 260)); q.vy *= -.35; q.vx *= .55; q.giro *= .4; if (Math.abs(q.vy) < 26) { q.quieto = true; q.im.rotation = Math.round(q.im.rotation / Math.PI) * Math.PI; } } } if (e > q.dura) q.im.alpha -= s; if (q.im.alpha <= 0 || q.im.y > this.fondo + 200) { q.im.destroy(); return false; } return true; }); }
  /* ---- Cinemáticas a pantalla completa: ilustración con texto abajo. Se pasan con saltar o atacar ---- */
  lamina(k, textos, o = {}) { return this.vinetas([[k, textos, o]], o); }
  // Varias seguidas: cada una entra encima de la anterior y el juego no asoma hasta el final. lista: [dibujo, [[texto, ms, boca]], { de, a, reserva }]
  async vinetas(lista, fin = {}) { const nada = () => this.corazones.concat(this.extras), velo = this.add.rectangle(-6, -6, 396, 228, 0x0a060c).setOrigin(0).setScrollFactor(0).setDepth(51).setAlpha(0); nada().forEach(q => q.setAlpha(0)); UI.jefe(null); $('#aviso').classList.remove('ver'); Bocadillos.limpia(); this.tweens.add({ targets: velo, alpha: 1, duration: 420 }); let im = null, n = 0;
    for (const [k0, textos, o = {}] of lista) { const k = this.textures.exists(k0) ? k0 : o.reserva || 'cielo', previa = im; im = this.add.image(192, 108, k).setScrollFactor(0).setDepth(52 + n++ * .01).setAlpha(0).setScale(o.de ?? 1.14); this.tweens.add({ targets: im, alpha: 1, delay: previa ? 0 : 260, duration: previa ? 520 : 620 }); this.tweens.add({ targets: im, scale: o.a ?? 1.02, duration: textos.reduce((a, t) => a + (t[1] || 3200), 900), ease: 'Sine.easeInOut' }); if (o.son) son(o.son); await this.espera(previa ? 560 : 760); if (previa) previa.destroy();
      for (const [t, ms = 3200, boca] of textos) { let caja; if (fin.remata !== undefined) { const v = lista.findIndex(q => q[1] === textos), dura = L => L.reduce((a, q) => a + (q[1] || 3200) + 20, 0); this.remata(dura(textos.slice(textos.findIndex(q => q[0] === t))) + lista.slice(v + 1).reduce((a, q) => a + 580 + dura(q[1]), 0) + (fin.queda ? 0 : 740) + fin.remata); } if (boca) { const v = this.cameras.main.worldView; Bocadillos.di(this, { x: v.x + boca[0], y: v.y + boca[1], active: true }, t, ms - 150, 0); } else { caja = document.createElement('div'); caja.className = 'pieCine'; caja.textContent = t; $('#marco').append(caja); requestAnimationFrame(() => caja.classList.add('ver')); } await this.espera(ms, true); if (caja) { caja.classList.remove('ver'); setTimeout(() => caja.remove(), 300); } } }
    if (fin.antesDeVolver) fin.antesDeVolver(); if (fin.queda) return; this.tweens.add({ targets: im, alpha: 0, duration: 450 }); this.tweens.add({ targets: velo, alpha: 0, delay: 200, duration: 500 }); await this.espera(720); im.destroy(); velo.destroy(); nada().forEach(q => q.setAlpha(1)); }
  // Cartel con el nombre del lugar
  rotulo(t, sub = '') { const el = document.createElement('div'); el.className = 'rotuloFase'; el.innerHTML = `<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}`; $('#marco').append(el); setTimeout(() => el.classList.add('ver'), 60); setTimeout(() => { el.classList.remove('ver'); setTimeout(() => el.remove(), 700); }, 3400); }
  // Arena de minijefe: cierra la pantalla sobre él y la abre al vencerlo
  async combate(o, nombre, x0, yc) { this.cierra(x0, yc); await this.hasta(() => o.est === 'muerto' || !o.active); UI.jefe(null); await this.espera(1300); this.abre(); }
  victoriaFase(n) { Guardado.d.nivel = Math.max(n, Guardado.d.nivel); Guardado.guardar(); }
}
// Minijefe provisional: el hombre de armas, más duro y con barra de vida
class Campeon extends Macero {
  constructor(e, x, y) { super(e, x, y); this.vida = this.max = 15; this.nombre = 'El Campeón'; }
  paso() { if (this.nombre && Math.abs(this.scene.cid.x - this.x) < 250) UI.jefe(this.nombre, this.vida / this.max); super.paso(); if (this.est === 'quieto' && this.cubre > this.scene.t + 1500) this.cubre = this.scene.t + 1500; }
  // Se cubre por reflejo más de la mitad de las veces, y vuelve a cubrirse antes. El ataque cargado sigue abriéndole la guardia, y tras fallar un mazazo está vendido
  golpeado(n, fuerte) { const e = this.scene, c = e.cid; if (this.est === 'cubre' && this.dt > 1400) this.cubre = Math.min(this.cubre, e.t + 1200); if (this.est === 'quieto' && !fuerte && Math.sign(c.x - this.x || 1) === this.dir && Math.random() < .6) { this.pon('cubre'); this.t0 -= 600; this.setVelocityX(0); this.setFrame(10); } return super.golpeado(n, fuerte); }
  morir(f) { UI.jefe(null); son('vencejefe'); this.nombre = null; super.morir(f); }
}
