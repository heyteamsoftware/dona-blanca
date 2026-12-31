// Personajes, retratos y escenario vienen de Gemini (graficos.js). Los objetos pequeños se dibujan aquí por código.
const C = { borde:'#190e0c', malla:'#8d97a8', mallaS:'#5d6679', acero:'#dfe6ee', azul:'#2f5fb3', azulS:'#1f3f7d', oro:'#f2c14e', oroS:'#b57a26',
  piel:'#e0a878', pielS:'#b87a52', barba:'#3b2218', cuero:'#6b3d22', cueroS:'#43241a', rojo:'#b03a2e', rojoS:'#74222a', piedra:'#b5533c', piedraL:'#d0714d', piedraS:'#7f3431', verde:'#5f7d3a', verdeS:'#3c5530' };
function lapiz(g, dx = 0, dy = 0) { return (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); }; }
function linea(p, x0, y0, x1, y1, g, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, g, g, c); }
function contorno(g, w, h, col = [25, 14, 12]) {
  const im = g.getImageData(0, 0, w, h), a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = im.data[i * 4 + 3] > 0 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (a[i]) continue;
    if ((x && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y && a[i - w]) || (y < h - 1 && a[i + w])) { im.data.set([...col, 255], i * 4); } }
  g.putImageData(im, 0, 0);
}
function hoja(esc, clave, w, h, cuadros) {
  if (esc.textures.exists(clave)) return;
  const t = esc.textures.createCanvas(clave, w * cuadros.length, h);
  cuadros.forEach((f, i) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
    f(lapiz(g), g); contorno(g, w, h); t.context.drawImage(c, i * w, 0); t.add(i, 0, i * w, 0, w, h); });
  t.refresh();
}

/* ---- Bloques 16x16 ---- */
const T = { hierba: 0, tierra: 1, piedra: 2, piedra2: 3, losa: 4, madera: 5, agua: 6, hondo: 7, pilar: 8, cruz: 9 };
function bloques(esc) {
  if (esc.textures.exists('bloques')) return; const t = esc.textures.createCanvas('bloques', 160, 16), g = t.context; let s = 7; const az = n => (s = (s * 1103515245 + 12345) & 0x7fffffff) % n;
  const B = (i, f) => f(lapiz(g, i * 16, 0));
  const tierra = p => { p(0, 0, 16, 16, '#5c3029'); for (let i = 0; i < 9; i++) p(az(14), az(14), 2 + az(2), 1, i % 2 ? '#7a4335' : '#43212a'); };
  const sillar = (p, a, b, c, off) => { p(0, 0, 16, 16, c); [[0, 0], [8, off]].forEach(([y, o]) => { for (let x = -16 + o; x < 16; x += 16) { const x0 = Math.max(0, x), w = Math.min(16, x + 15) - x0; if (w > 0) { p(x0, y, w, 7, a); p(x0, y, w, 1, b); } } }); for (let i = 0; i < 5; i++) p(az(15), az(15), 1, 1, i % 2 ? b : c); };
  B(0, p => { tierra(p); p(0, 0, 16, 4, C.verde); p(0, 0, 16, 1, '#93a84c'); for (let x = 0; x < 16; x += 3) p(x, 4, 2, 1 + az(3), C.verdeS); });
  B(1, tierra); B(2, p => sillar(p, C.piedra, C.piedraL, C.piedraS, 8)); B(3, p => sillar(p, '#a64a38', '#c4664a', '#6f2c2d', 5));
  B(4, p => { sillar(p, C.piedra, C.piedraL, C.piedraS, 8); p(0, 0, 16, 5, '#d98a5e'); p(0, 0, 16, 1, '#f0b07c'); p(0, 5, 16, 1, C.piedraS); p(7, 1, 1, 4, C.piedra); });
  B(5, p => { p(0, 0, 16, 5, '#8a5630'); p(0, 0, 16, 1, '#c08648'); p(0, 5, 16, 1, '#3f2219'); p(2, 6, 3, 5, '#5b3422'); p(11, 6, 3, 5, '#5b3422'); });
  B(6, p => { p(0, 3, 16, 13, '#1f3a4d'); p(0, 3, 16, 1, '#e8a36a'); p(2, 5, 6, 1, '#4a7086'); p(10, 7, 4, 1, '#4a7086'); p(5, 11, 5, 1, '#2e5166'); });
  B(7, p => { p(0, 0, 16, 16, '#1a3042'); p(3, 4, 5, 1, '#264659'); p(9, 11, 5, 1, '#264659'); });
  B(8, p => sillar(p, '#6d3130', '#84413a', '#4a2029', 8));
  B(9, p => { sillar(p, C.piedra, C.piedraL, C.piedraS, 8); p(7, 2, 2, 12, C.oro); p(4, 5, 8, 2, C.oro); });
  t.refresh();
}

// Ilustraciones de las fichas (192x144), compuestas con las capas del nivel
const edificio = (g, k, a, b, x, y, s) => { const im = IMAGENES[k]; g.drawImage(im, a, 0, b - a, im.height, x, y - im.height * s, (b - a) * s, im.height * s); };
const figura = (g, k, n, i, x, y, s) => { const im = IMAGENES[k], w = im.width / n; g.imageSmoothingEnabled = false; g.drawImage(im, w * i, 0, w, im.height, x, y - im.height * s, w * s, im.height * s); };
const calzada = (g, y) => { g.fillStyle = '#5a4238'; g.fillRect(0, y, 192, 144 - y); for (let j = 0; j < 4; j++) for (let x = -(j % 2) * 7; x < 192; x += 14) { g.fillStyle = ['#8d7266', '#96695a', '#85705f'][(x + j * 5 + 21) % 3]; g.fillRect(x, y + 1 + j * 5, 12, 4); } };
const POSTALES = {
  villa: g => { const I = IMAGENES; g.drawImage(I.cielo, -30, -20); g.drawImage(I.castillo, -318, -18); g.drawImage(I.villalejos, -60, 96); edificio(g, 'torre', 0, 169, 12, 134, .62); calzada(g, 130); },
  tiendas: g => { g.drawImage(IMAGENES.cielo, -20, -30); edificio(g, 'casas1', 0, 328, -20, 134, .7); calzada(g, 130); },
  sanpedro: g => { g.drawImage(IMAGENES.cielo, -20, -10); edificio(g, 'sanpedro', 0, 197, 38, 134, .55); calzada(g, 130); },
  sanmiguel: g => { g.drawImage(IMAGENES.cielo, -20, -10); edificio(g, 'sanmiguel', 0, 252, 6, 134, .7); calzada(g, 130); },
  alcaide: g => { edificio(g, 'ayuntamiento', 0, 300, -20, 210, 1); { const x = 133 - 9, y = 210 - IMAGENES.ayuntamiento.height + 42 - 10, c = document.createElement('canvas'); c.width = 19; c.height = 21; const q = c.getContext('2d', { willReadFrequently: true }); escudoVilla(lapiz(q)); contorno(q, 19, 21); g.drawImage(c, x, y); } figura(g, 'alcaide', 4, 1, 40, 158, 2.2); },
  vino: g => { edificio(g, 'taberna', 0, 356, -150, 136, 1); figura(g, 'bodeguero', 4, 1, -6, 146, 2); calzada(g, 134); },
  muralla: g => { const I = IMAGENES; g.drawImage(I.cielo, -40, -10); g.drawImage(I.castillo, -300, -40); for (let x = 0; x < 192; x += 128) for (let y = 74; y < 144; y += 128) g.drawImage(I.sillar, x, y); for (let x = 2; x < 192; x += 26) g.drawImage(I.sillar, 0, 0, 16, 20, x, 56, 16, 20); g.fillStyle = '#e2b48f'; g.fillRect(0, 74, 192, 2); figura(g, 'yelmo', 12, 0, 60, 84, 1); figura(g, 'cid', 12, 7, 24, 78, 1); },
  torre: g => { const I = IMAGENES; g.drawImage(I.blancatorre, -150, -40); },
  rescate: g => { const I = IMAGENES; g.drawImage(I.cielo, -100, -30); g.drawImage(I.castillo, -60, -10); g.drawImage(I.arboleda, -40, 20); g.drawImage(I.tierra, 0, 112); g.drawImage(I.tierra, 128, 112); figura(g, 'grito', 8, 5, 50, 124, 1.2); },
  convento: g => { const I = IMAGENES; g.drawImage(I.cielo, -20, -10); const q = I.sanfrancisco; if (q) g.drawImage(q, 1, 15, 190, 106); else g.drawImage(I.convento, 6, 6, I.convento.width * .56, I.convento.height * .56 + 2); g.drawImage(I.tierra, 0, 118); g.drawImage(I.tierra, 128, 118); },
  bano: g => { const I = IMAGENES; g.drawImage(I.cielo, -120, -20); g.drawImage(I.castillo, -34, 8); g.drawImage(I.villalejos, -10, 104); g.save(); g.translate(192, 0); g.scale(-1, 1); edificio(g, 'torre', 0, 169, 34, 134, .62); g.restore(); calzada(g, 130); },
  puente: g => { const I = IMAGENES; g.drawImage(I.cielo, -20, -34); g.drawImage(I.castillo, -236, -34); g.drawImage(I.agua, 0, 122); g.drawImage(I.agua, 128, 122); for (const [x, k, w, h] of [[-58, 'puente', 112, 68], [54, 'puentemayor', 134, 74], [188, 'puente', 112, 68]]) g.drawImage(I[k], x, 66, w, h); }
};
// Carga las imágenes incrustadas antes de empezar
const IMAGENES = {};
const cargarGraficos = () => Promise.all(Object.entries(GRAFICOS).map(async ([k, src]) => { const i = new Image(); i.src = src; await i.decode(); IMAGENES[k] = i; }).concat((async () => { const i = new Image(); i.src = 'img/fases/sanfrancisco.png'; await i.decode(); IMAGENES.sanfrancisco = i; })().catch(() => { }), (async () => { if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r, { once: true })); /* la versión de los dibujos está en un archivo posterior */ await Promise.all(['lancerosube', 'brutosube', 'sargentosube', 'cidpuerta'].map(async k => { const i = new Image(); i.src = `img/${k}.png${VERSION_DIBUJOS}`; await i.decode(); IMAGENES[k] = i; })); })().catch(() => { }))); // esta también sale en las postales del menú y del códice
const _img = {};
function imagen(tipo, k) { if (tipo === 'r' ? PERSONAJES[k] && PERSONAJES[k].img : LUGARES[k] && LUGARES[k].img) return `img/codice/${tipo === 'r' ? 'r' : ''}${k}.png${VERSION_DIBUJOS}`; if (tipo === 'r') return GRAFICOS['r' + k]; const id = tipo + k; if (_img[id]) return _img[id]; const c = document.createElement('canvas'); c.width = 192; c.height = 144; POSTALES[k](c.getContext('2d'));
  return _img[id] = c.toDataURL(); }

function crearArte(esc) {
  Object.entries({ tedero: 5, tea: 5, incendio: 5, corazon: 2, extra: 1, copa: 1, verso: 1 }).forEach(([k, n]) => { const i = IMAGENES[k]; if (i && !esc.textures.exists(k)) esc.textures.addSpriteSheet(k, i, { frameWidth: i.width / n, frameHeight: i.height }); }); // fuego, corazones y tesoros de la lámina; van antes que los dibujos de reserva
  if (!esc.textures.exists('cid')) esc.textures.addSpriteSheet('cid', IMAGENES.cid, { frameWidth: 80, frameHeight: 56 }); if (IMAGENES.grito && !esc.textures.exists('grito')) esc.textures.addSpriteSheet('grito', IMAGENES.grito, { frameWidth: 88, frameHeight: 80 } /* 0-4 alza la espada, 5-7 en alto con la boca cerrada, a medias y abierta */); if (IMAGENES.bebe && !esc.textures.exists('bebe')) esc.textures.addSpriteSheet('bebe', IMAGENES.bebe, { frameWidth: 80, frameHeight: 56 });
  ['cielo', 'castillo', 'villalejos', 'arboleda', 'agua', 'blancatorre'].forEach(k => { if (!esc.textures.exists(k)) esc.textures.addImage(k, IMAGENES[k]); });
  Object.entries({ bruto: 12, mozo: 12, yelmo: 12, sargento: 12, virotero: 6, pavesero: 6, arquero: 6, arquero2: 6, monje: 8, andar: 16, ventanas: 8, carga: 6, golpes: 40, ballesterogolpes: 6, soldadogolpes: 6, macerogolpes: 3, lancerogolpes: 3, lancerosube: 6, brutosube: 2, sargentosube: 2, cidpuerta: 7, soldadoguardia: 2, alcaidecaido: 1, bodeguerocaido: 1, ballestero: 2, caballero: 5, soldado: 8, macero: 16, cuervo: 2, lancero: 4, basilisco: 4, gentes: 8, carreras: 16, alcaide: 4, bodeguero: 4 }).forEach(([k, n]) => { let i = IMAGENES[k]; if (!i || esc.textures.exists(k)) return; const w = i.width / n, h = i.height;
    if (i.width > 4000) { const o = i, q = Math.floor(2048 / w); i = document.createElement('canvas'); i.width = q * w; i.height = Math.ceil(n / q) * h; const g = i.getContext('2d'); for (let f = 0; f < n; f++) g.drawImage(o, f * w, 0, w, h, f % q * w, (f / q | 0) * h, w, h); } // muchos móviles no admiten texturas de más de 4096: la hoja se dobla en filas
    esc.textures.addSpriteSheet(k, i, { frameWidth: w, frameHeight: h }); });
  hoja(esc, 'virote', 16, 5, [p => { p(1, 2, 11, 1, C.cuero); p(11, 1, 4, 3, C.acero); p(1, 1, 3, 3, C.rojo); }]);
  hoja(esc, 'corazon', 13, 12, [0, 1].map(v => p => { const c = v ? '#3a1a22' : '#d83a34'; p(2, 1, 3, 2, c); p(8, 1, 3, 2, c); p(1, 2, 11, 4, c); p(2, 6, 9, 1, c); p(3, 7, 7, 1, c); p(4, 8, 5, 1, c); p(5, 9, 3, 1, c); if (!v) p(3, 3, 2, 2, '#ffb09a'); }));
  hoja(esc, 'pan', 16, 12, [p => { p(2, 4, 12, 6, '#c98a45'); p(3, 3, 10, 2, '#e8b56a'); p(5, 4, 1, 3, '#8a5630'); p(9, 4, 1, 3, '#8a5630'); }]);
  hoja(esc, 'verso', 16, 18, [p => { p(3, 2, 10, 14, '#f3e3c3'); p(1, 1, 14, 3, '#d0b58a'); p(1, 14, 14, 3, '#d0b58a'); [6, 8, 10, 12].forEach(y => p(5, y, 6, 1, C.rojo)); }]);
  arteBanderas(esc);
  if (!esc.textures.exists('px')) { const t = esc.textures.createCanvas('px', 2, 2); t.context.fillStyle = '#fff'; t.context.fillRect(0, 0, 2, 2); t.refresh(); }
  bloques(esc);
}
