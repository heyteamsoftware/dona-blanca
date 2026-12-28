// La villa: puerta, calle de las Tiendas, plazas, San Miguel y sus rótulos. Las casas tienen cimientos, así que siempre asientan en el suelo aunque ondule.
// [lámina, x inicial y final en la lámina, x en el mundo, plataformas [tipo, x0, x1, altura sobre la base]]
const H1 = [['toldo', 8, 92, 52], ['alero', 3, 92, 119], ['cumbre', 6, 90, 152]], H2 = [['balcon', 6, 131, 68], ['alero', 2, 131, 154], ['cumbre', 6, 128, 186]], H3 = [['toldo', 3, 97, 52], ['alero', 2, 98, 129], ['cumbre', 4, 96, 163]], H4 = [['balcon', 4, 124, 69], ['alero', 2, 126, 161], ['cumbre', 5, 122, 197]];
const H5 = [['balcon', 4, 130, 67], ['alero', 2, 130, 118], ['cumbre', 6, 126, 152]], H6 = [['toldo', 7, 84, 52], ['alero', 1, 87, 127], ['cumbre', 3, 85, 162]], H7 = [['balcon', 3, 109, 84], ['alero', 2, 111, 148], ['cumbre', 4, 108, 184]], H8 = [['toldo', 40, 115, 52], ['alero', 2, 121, 118], ['cumbre', 6, 118, 151]];
const TABERNA = 5090;
const EDIFICIOS = [
  ['torre', 0, 169, 1188, []],
  ['casas1', 0, 95, 1362, H1], ['casas1', 95, 228, 1456, H2], ['casas1', 228, 328, 1588, H3], ['casas1', 328, 456, 1686, H4], ['casas2', 0, 132, 1812, H5], ['casas2', 132, 220, 1942, H6], ['casas2', 220, 333, 2028, H7], ['casas2', 333, 456, 2139, H8],
  ['sanpedro', 0, 197, 2662, []],
  ['casas3', 101, 225, 2914, [['toldo', 6, 79, 53], ['alero', 2, 122, 127], ['cumbre', 4, 120, 159]]], ['casas3', 225, 332, 3038, [['balcon', 1, 105, 83], ['alero', 1, 106, 149], ['cumbre', 3, 103, 184]]], ['casas3', 332, 456, 3145, [['toldo', 8, 111, 52], ['alero', 2, 121, 118], ['cumbre', 5, 118, 152]]],
  ['ayuntamiento', 0, 435, 3944, []],
  ['sanmiguel', 0, 252, 4408, []], ['sanmiguel', 252, 334, 4658, []], ['sanmiguel', 334, 456, 4962, []],
  ['taberna', 0, 118, TABERNA, [], , , TABERNA], // Casa de juego y vino, en tres lienzos que comparten base
  // Casas en espejo (último valor): alargan la calle y arropan la plaza de San Pedro
  ['casas1', 328, 456, 2260, H4, , true], ['casas1', 0, 95, 2386, H1, , true], ['casas1', 95, 228, 2479, H2, , true],
  ['casas1', 228, 328, 4738, [], , true], ['casas3', 332, 456, 4836, [], , true],
  // Calle nueva entre San Pedro y la plaza Mayor
  ['casas2', 0, 132, 3271, H5], ['casas1', 95, 228, 3403, H2, , true], ['casas2', 132, 220, 3540, H6], ['casas2', 220, 333, 3628, H7, , true], ['casas1', 0, 95, 3741, H1], ['casas3', 225, 332, 3836, [['balcon', 1, 105, 83], ['alero', 1, 106, 149], ['cumbre', 3, 103, 184]]],
  // De la taberna a la Puerta del Baño, donde acaba la muralla
  ['taberna', 118, 236, TABERNA + 118, [], , , TABERNA], ['taberna', 236, 356, TABERNA + 236, [], , , TABERNA], ['casas1', 0, 95, 5447, H1, , true], ['torre', 0, 169, 5632, [], , true]
];
EDIFICIOS.forEach(e => { e[4] = e[4].map(([t, a, b, h]) => [t, a, b, t === 'cumbre' ? h - 8 : h]); /* se pisa dentro de las tejas, no sobre la línea del cielo */ if (e[6]) e[4] = e[4].map(([t, a, b, h]) => [t, e[2] - e[1] - b, e[2] - e[1] - a, h]); });
const GRADAS = []; // escalones macizos, en casillas (ninguno: tapaban la iglesia)
const PUESTOS = [[191, 'rojo']]; // tenderetes a los que subirse
const ROTULOS = [ // [textos, x, altura sobre el suelo, ancho]
  [['MOLINA DE', 'ARAGON'], 1245, 78, 62, 'villa', ['MOLINA DE LOS', 'CABALLEROS']], [['CALLE DE LAS', 'TIENDAS'], 1987, 62, 57, 'tiendas'], [['PLAZA DE', 'SAN PEDRO'], 2825, 93, 47], [['PLAZA MAYOR'], 4037, 23, 55], [['SAN MIGUEL'], 4455, 73, 49, 'sanmiguel'], [['PUERTA DEL', 'BAÑO'], 5744, 78, 50, 'bano']
];
const BALCONADA = [96, 322, 112]; // x inicial y final en la lámina del ayuntamiento, y altura sobre la base
const ARBOLES = [['platano', 2628, .75, .62], ['platano', 2896, .75, .62], ['chopo', 2645, .1, 1.15], ['chopo', 2876, .1, 1.1], ['encina', 1172, .1], ['chopo', 6020, .1, 1.1], ['encina', 6082, .1], ['encina', 7352, .1], ['chopo', 7457, .1, 1.1], ['olmo', 7552, .1], ['encina', 5588, .1], ['chopo', 5872, .1, 1.15], ['olmo', 5944, .1]]; // [árbol, x, profundidad, escala]
const LETRAS = { J: ['011', '001', '001', '101', '010'], V: ['101', '101', '101', '101', '010'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], A: ['010', '101', '111', '101', '101'], L: ['100', '100', '100', '100', '111'], E: ['111', '100', '110', '100', '111'], D: ['110', '101', '101', '101', '110'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], I: ['1', '1', '1', '1', '1'], N: ['1001', '1101', '1011', '1001', '1001'], 'Ñ': ['1111', '0000', '1101', '1011', '1001'], M: ['10001', '11011', '10101', '10001', '10001'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'], R: ['110', '101', '110', '101', '101'], G: ['011', '100', '101', '101', '011'], U: ['101', '101', '101', '101', '011'], Z: ['111', '001', '010', '100', '111'], Y: ['101', '101', '010', '010', '010'], H: ['101', '101', '111', '101', '101'], ' ': ['00', '00', '00', '00', '00'] };
const anchoRotulo = t => [...t].reduce((a, l) => a + LETRAS[l][0].length + 1, -1);
function rotulo(p, texto, cx, y, c) { let x = Math.round(cx - anchoRotulo(texto) / 2); for (const ch of texto) { const l = LETRAS[ch]; l.forEach((f, n) => [...f].forEach((b, k) => b === '1' && p(x + k, y + n, 1, 1, c))); x += l[0].length + 1; } }
const esPlaca = e => (t, w) => { const k = 'placa' + t.join(''), h = 7 + t.length * 6; hoja(e, k, w, h, [p => { p(1, 1, w - 2, h - 2, '#d2c4a8'); p(1, 1, w - 2, 1, '#e6dac0'); p(1, h - 2, w - 2, 1, '#9c8c72'); [[2, 2, w - 4, 1], [2, h - 3, w - 4, 1], [2, 2, 1, h - 4], [w - 3, 2, 1, h - 4]].forEach(q => p(...q, '#5b6c8e')); t.forEach((s, n) => rotulo(p, s, w / 2, 4 + n * 6, '#34476e')); }]); return k; };
// Escudo de Molina: dos ruedas de molino. Tapa el reloj que Gemini puso en el ayuntamiento, que en 1286 no existía
const escudoVilla = p => { p(2, 1, 15, 12, '#2f5fb3'); p(3, 13, 13, 3, '#2f5fb3'); p(5, 16, 9, 2, '#2f5fb3'); p(8, 18, 3, 1, '#2f5fb3'); p(2, 8, 15, 2, '#dfe6ee'); [[9, 4], [9, 13]].forEach(([x, y]) => { p(x - 2, y - 1, 5, 3, '#dfe6ee'); p(x - 1, y - 2, 3, 5, '#dfe6ee'); p(x, y, 1, 1, '#2f5fb3'); }); };
function arteCalle(esc) {
  if (!esc.textures.exists('empedrado')) { const W = 96, t = esc.textures.createCanvas('empedrado', W, 15), g = t.context, p = lapiz(g); p(0, 1, W, 14, '#4a3630'); let s = 11; const az = n => (s = (s * 1103515245 + 12345) & 0x7fffffff) % n; const tonos = [['#8d7266', '#a98d7c', '#6a5049'], ['#96695a', '#b18370', '#6f4a42'], ['#85705f', '#a08a76', '#64524a']]; // cantos gastados, del color de la calle
    [[0, 5, 0], [5, 4, -4], [9, 4, -2]].forEach(([y, h, o]) => { for (let x = o; x < W + 8;) { const w = 5 + az(5), [a, b, c] = tonos[az(3)]; for (const d of [0, W]) { p(x - d + 1, y + 1, w - 2, h - 2, a); p(x - d, y + 2, w, Math.max(1, h - 3), a); p(x - d + 1, y + 1, w - 2, 1, b); p(x - d + 1, y + h - 1, w - 2, 1, c); } x += w + 1; } }); for (let x = 0; x < W; x++) if (az(3)) p(x, 0, 1, 1, '#a98d7c'); t.refresh(); }
  ['rojo', 'verde'].forEach((c, v) => hoja(esc, 'puesto' + c, 62, 60, [p => { const [a, b, s] = v ? ['#5d8a55', '#d9ccb0', '#3f6540'] : ['#a8402f', '#d9ccb0', '#7a2d26']; [6, 53].forEach(x => { p(x, 12, 3, 47, '#6b3f26'); p(x, 12, 1, 47, '#94603a'); }); p(4, 38, 54, 4, '#7a4a2c'); p(4, 38, 54, 1, '#b07a4a'); p(5, 42, 52, 15, '#53301e'); for (let x = 8; x < 55; x += 8) p(x, 43, 1, 13, '#3b2218');
    for (let i = 0; i < 56; i++) { const f = (i / 7 | 0) % 2; p(3 + i, 5, 1, 9, f ? b : a); p(3 + i, 14, 1, i % 7 < 2 || i % 7 > 4 ? 1 : 3, f ? '#b5a88c' : s); } p(3, 5, 56, 1, v ? '#8fb884' : '#d06a52'); for (let i = 0; i < 6; i++) { p(9 + i * 8, 33 + i % 2, 6, 5 - i % 2, ['#c98a45', '#a8322a', '#d9ab4e'][i % 3]); p(10 + i * 8, 33 + i % 2, 3, 1, '#f0cf90'); } }]));
}
// Base de un edificio: el punto más bajo del suelo bajo su fachada
function cimiento(x, w) { let y = 0; for (let i = 0; i <= w; i += 4) y = Math.max(y, altura(x + i) ?? 0); return y + 4; }
function montaCalle(e) {
  arteCalle(e); e.balcones = e.physics.add.staticGroup(); e.casas = [];
  const planta = (x0, x1, y, tipo) => { const z = e.balcones.create((x0 + x1) / 2, y + 4, 'px').setVisible(false); z.setDisplaySize(x1 - x0, 8).refreshBody(); Object.assign(z.body.checkCollision, { down: false, left: false, right: false }); z.tipo = { toldo: 'tela', puesto: 'tela', balcon: 'madera', alero: 'teja', cumbre: 'teja' }[tipo]; return z; };
  EDIFICIOS.forEach(([k, a0, b0, x, plats, fondo, espejo, base], n) => { let im = IMAGENES[k], a = a0, b = b0; if (!im) return; if (espejo) { const o = im; im = document.createElement('canvas'); im.width = o.width; im.height = o.height; const g = im.getContext('2d'); g.translate(o.width, 0); g.scale(-1, 1); g.drawImage(o, 0, 0); b = o.width - a0; a = b - (Math.min(b0, o.width) - a0); } const w = Math.min(b, im.width) - a, y = base ? cimiento(base, im.width) : cimiento(x, w), H = im.height, tinte = k === 'sanpedro' ? 0xd2bcc4 : 0xdccdd2;
    e.add.image(x, y - H, e.lienzo('casa' + n, w, H + 26, g => { g.drawImage(im, a, 0, w, H, 0, 0, w, H); g.drawImage(im, a, H - 14, w, 12, 0, H - 1, w, 28); g.globalCompositeOperation = 'source-atop'; const d = g.createLinearGradient(0, H - 40, 0, H + 6); d.addColorStop(0, 'rgba(34,14,24,0)'); d.addColorStop(1, 'rgba(34,14,24,.38)'); g.fillStyle = d; g.fillRect(0, H - 40, w, 70); })).setOrigin(0).setDepth(fondo ?? .2 + n * .01).setTint(tinte);
    e.casas.push({ k, x, w, y, H });
    plats.forEach(([tipo, p0, p1, alto]) => { planta(x + p0, x + p1, y - 4 - alto, tipo);
      // Delante del Cid va la barandilla de la propia casa, con sus mismos píxeles; por los huecos claros se le ven las piernas
      if (tipo === 'balcon') { const arriba = H - 3 - alto - 19; e.add.image(x, y - H + arriba, e.lienzo('barandilla' + n, w, 21, g => { g.drawImage(im, a, arriba, w, 21, 0, 0, w, 21); const d = g.getImageData(0, 0, w, 21); for (let q = 0; q < d.data.length; q += 4) if (d.data[q] * .3 + d.data[q + 1] * .59 + d.data[q + 2] * .11 > 112) d.data[q + 3] = 0; g.putImageData(d, 0, 0); })).setOrigin(0).setDepth(6.4).setTint(tinte); } }); });
  PUESTOS.forEach(([x, c]) => { const px = x * TAM, y = cimiento(px, 62) - 3; e.add.image(px, y, 'puesto' + c).setOrigin(0, 1).setDepth(1.2); planta(px + 4, px + 58, y - 54, 'puesto'); });
  // Letras pintadas en la tabla de la taberna, y la luz que sale de sus arcos y sus faroles
  { const c = e.casas[17], y = c.y - c.H; e.add.image(c.x + 178, y + 113, e.lienzo('letrasvino', 60, 15, g => { const p = lapiz(g); [['CASA DE JUEGO', 0], ['Y VINO', 7]].forEach(([t, q]) => { rotulo(p, t, 30, q + 2, '#2f1a14'); rotulo(p, t, 30, q + 1, '#f6dfa6'); }); })).setDepth(.58);
    e.lucesTaberna = [[72, 146, 1.05], [282, 146, 1.05], [136, 149, .7], [219, 149, .7]].map(([x, h, s]) => [c.x + x, y + h, s]); }
  const placa = esPlaca(e); e.letreros = ROTULOS.map(([t, x, alto, w, id, viejo]) => { const im = e.add.image(x, cimiento(x - 20, 40) - alto, placa(t, w)).setOrigin(.5, 1).setDepth(.6).setTint(0xdccdd2), l = { im, id, viejo };
    if (viejo) { // se deshace píxel a píxel en el nombre antiguo
      const A = e.textures.get(placa(t, w)).getSourceImage(), B = e.textures.get(placa(viejo, w)).getSourceImage(), W = A.width, H = A.height, lee = o => { const q = document.createElement('canvas'); q.width = W; q.height = H; const g = q.getContext('2d'); g.drawImage(o, 0, 0); return g.getImageData(0, 0, W, H); }, a = lee(A), b = lee(B); let s = 7; const azar = Array.from({ length: W * H }, () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      e.lienzo('placaviva', W, H, g => g.putImageData(a, 0, 0)); im.setTexture('placaviva'); l.funde = k => { const tx = e.textures.get('placaviva'), m = new ImageData(new Uint8ClampedArray(a.data), W, H); azar.forEach((u, i) => { if (u <= k) for (let c = 0; c < 4; c++) m.data[i * 4 + c] = b.data[i * 4 + c]; }); tx.context.putImageData(m, 0, 0); tx.refresh(); }; }
    return l; });
  // Balconada de madera bajo las ventanas altas: desde ahí tira el alcaide, fuera del alcance del Cid
  { const a = e.casas.find(c => c.k === 'ayuntamiento'), im = IMAGENES.ayuntamiento, X = BALCONADA[0], W = BALCONADA[1] - X, r = a.H - 69, y = a.y - BALCONADA[2];
    e.add.image(a.x + X, y, e.lienzo('balconada', W, 26, g => { const p = lapiz(g); p(0, 0, W, 5, '#6b3f26'); p(0, 0, W, 1, '#a8714a'); p(0, 5, W, 2, '#2f1a18'); for (let x = 3; x < W; x += 9) p(x, 1, 1, 4, '#4f2e1c'); for (let x = 6; x < W - 8; x += 30) for (let i = 0; i < 14; i++) p(x, 7 + i, 5, 1, i % 2 ? '#5a3522' : '#6b3f26'), i < 11 && p(x + 5, 7 + i, 11 - i, 1, '#4f2e1c'); g.fillStyle = 'rgba(28,12,20,.3)'; g.fillRect(0, 7, W, 6); })).setOrigin(0).setDepth(.7).setTint(0xdccdd2);
    e.add.image(a.x + X, y - 15, e.lienzo('baranda', W, 17, g => { g.drawImage(im, X, r, W, 17, 0, 0, W, 17); const d = g.getImageData(0, 0, W, 17); for (let q = 0; q < d.data.length; q += 4) if (d.data[q] * .3 + d.data[q + 1] * .59 + d.data[q + 2] * .11 > 96) d.data[q + 3] = 0; g.putImageData(d, 0, 0); })).setOrigin(0).setDepth(.9).setTint(0xdccdd2); }
  // Donde Gemini puso un reloj, que en 1286 no existía, va el escudo de la villa: dos ruedas de molino
  const ay = e.casas.find(c => c.k === 'ayuntamiento'); if (ay) { hoja(e, 'escudovilla', 19, 21, [escudoVilla]); e.add.image(ay.x + 153, ay.y - ay.H + 42, 'escudovilla').setDepth(.62).setTint(0xdccdd2); }
}
