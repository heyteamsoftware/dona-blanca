// Terreno ondulado: cada tramo es una curva suave entre puntos [casilla x, altura en casillas].
// El recorrido sigue el orden real de Molina: calle de las Tiendas, San Pedro, plaza Mayor (hoy de España), San Miguel y Puente Viejo.
const TERRENO = [
  // Campo de la ribera, seguido y sin huecos: aquí se cruza a los que huyen
  [[0, 24], [5, 23.7], [10, 23], [15, 23.8], [20, 23.5], [25, 24], [30, 23.7], [35, 23.1], [40, 22.8], [46, 23.4], [51, 24.1], [56, 23.7], [62, 24]],
  [[72.5, 23], [75, 22.7], [80, 22.8], [86, 22.4], [92, 21.9], [99, 22], [105, 21.1], [112, 21.1], [118, 20.2], [124, 20.3], [130, 19.3], [136, 19], [142, 18.3], [147, 18.6], [152, 18.2], [157, 18.5], [162, 18.2], [167, 18.4], [172, 18.15], [177, 18.4], [182, 18], [187, 17.4], [192, 17.6], [198, 16.9], [203, 16.9], [209, 16.6], [215, 17.1], [221, 16.7], [227, 17]],
  // Segunda mitad de la villa, hasta la Puerta del Baño, y campo hasta el puente. Va aparte para que ningún dibujo pase de 4096 píxeles
  [[227, 17], [233, 16.5], [239, 16.9], [245, 16.7], [250, 16.5], [256, 16.8], [262, 16.5], [268, 16.8], [273, 16.7], [280, 16.4], [286, 15.8], [292, 15.4], [297, 15.7], [302, 15.2], [306, 15.4], [311, 14.6], [316, 13.9], [320, 13.7], [325, 14.2], [331, 14.6], [337, 14.2], [343, 14.5], [349, 14.1], [354, 14.4], [360, 14.4], [366, 14.9], [372, 14.6], [381, 15.1], [386, 15.7], [390, 15.9]],
  [[453, 15], [457, 15.1], [462, 14.6], [468, 14.9], [473, 14.5], [481, 14.7]]
];
const UNIDOS = [[0, 0], [0, 1], [1, 1], [1, 1]]; // extremos que no son orilla, porque siguen en el puente o en el borde del mundo
const CALLE = [74, 364]; // tramo empedrado, en casillas
let MUNDO = null; // mapa de la fase en curso (fases.js). Sin él, manda el terreno del nivel 1
const enCalle = px => MUNDO ? !!MUNDO.calle : px > CALLE[0] * 16 && px < CALLE[1] * 16;
// Lomo del Puente Viejo: sube hasta el centro y baja; el último tercio es llano para el duelo con el basilisco
const LOMO = [[390, 15.9], [397, 15.2], [404, 14.5], [410, 14.2], [416, 14.5], [423, 14.9], [428, 15], [454, 15]];
const RIO = 288; // altura del río crecido bajo el puente
const enPuente = px => !MUNDO && px >= LOMO[0][0] * 16 - 5 && px <= LOMO[7][0] * 16;
// Altura del suelo en píxeles, o null si ahí no hay terreno
function altura(px, margen = 5) {
  if (MUNDO) return MUNDO.altura(px, margen);
  for (let n = 0; n <= TERRENO.length; n++) { const s = TERRENO[n] || LOMO, a = s[0][0] * 16, b = s[s.length - 1][0] * 16; if (px < a - margen || px > b + margen) continue;
    const x = Math.max(a, Math.min(b, px)) / 16; let i = 0; while (i < s.length - 2 && x > s[i + 1][0]) i++;
    const [x0, y0] = s[i], [x1, y1] = s[i + 1], k = (x - x0) / (x1 - x0), u = (1 - Math.cos(Math.PI * k)) / 2, y = (y0 + (y1 - y0) * u) * 16;
    if (s === LOMO) return Math.round(y);
    const [ui, ud] = UNIDOS[n], borde = Math.min(1, (x * 16 - a) / 24, (b - x * 16) / 24), e = Math.min(a && !ui ? x * 16 - a : 99, ud ? 99 : b - x * 16), caida = e < 18 ? 11 * (1 - e / 18) ** 2 : 0; // el borde cae redondeado hacia el hueco
    return Math.round(caida + y + Math.sin(x * 2.1) * (enCalle(x * 16) ? 1 : 1.6) * borde); }
  return null;
}
// Posa un personaje sobre la curva. pegado = iba andando, así que baja las cuestas sin saltitos
function apoya(o) {
  if (MUNDO) { MUNDO.ref = o.y; if (o.baja && o.scene && o.scene.t < o.baja) { o.enCurva = o.pegado = false; return; } MUNDO.fino = o.body.velocity.y >= 0 && !o.pegado ? 9 : 22; }
  const h = altura(o.x), v = o.body.velocity.y; o.enCurva = false;
  if (h !== null && v >= 0) { const d = o.y - h - 1; if (d <= 22 && d >= (o.pegado ? -9 : 0)) { o.y = h + 1; o.setVelocityY(0); o.body.blocked.down = true; o.enCurva = true; } }
  o.pegado = o.enCurva;
}

/* ---- Dibujo de orillas ---- */
// Cuánto sobresale (+) o se hunde (-) la orilla a d píxeles por debajo del borde; D es la distancia hasta el agua
function perfilOrilla(d, D, tope, s) { const k = Math.min(1.2, d / D); const v = -5 * Math.sin(Math.PI * Math.min(1, k * 2.4)) + tope * k ** 1.5 + 1.8 * Math.sin(d * .33 + s) + 1.4 * Math.sin(d * .12 + s * 2.3); return Math.round(Math.min(tope + 2, v * Math.min(1, d / 5))); }
function pedrusco(g, cx, cy, r) { const ry = Math.round(r * .68); for (let y = -ry; y <= ry; y++) { const w = Math.round(Math.sqrt(1 - (y / (ry + .5)) ** 2) * r); for (let x = -w; x <= w; x++) { const b = Math.abs(x) === w || Math.abs(y) === ry, l = -x / r - y / ry * 1.3 + ((x * 7 + y * 13) % 5) * .07; g.fillStyle = b ? '#2a1a20' : l > .75 ? '#b09478' : l > 0 ? '#7f6a5e' : '#54444a'; g.fillRect(cx + x, cy + y, 1, 1); } } }
// Orilla de un extremo: x = columna del borde en el lienzo, lado = 1 (derecha) o -1 (izquierda)
function dibujaOrilla(g, L, S, x, lado, yBorde, yAgua, alto, tope, s, hueco) {
  const medio = Math.ceil(hueco / 2); // en los ríos estrechos, los dos lados se juntan abajo y forman el lecho
  const D = Math.max(30, yAgua - yBorde), px = i => lado > 0 ? x + i : x - 1 - i;
  for (let y = yBorde + 3; y < alto; y++) { const bajo = y - yAgua - 2, o = Math.min(medio, perfilOrilla(y - yBorde - 3, D, tope, s) + (bajo > 0 ? Math.min(26, Math.round(bajo * .75 + Math.sqrt(bajo) * 1.5)) : 0)), // bajo el agua, el lecho avanza en pendiente
      fila = y - yBorde - 30, sy = fila < 0 ? 40 + fila : fila % S.height; // misma veta que la columna vecina
    if (o < 0) for (let i = o; i < 0; i++) g.clearRect(px(i), y, 1, 1); else if (o) { const sx = 20 + (s * 17 | 0) % 60; g.drawImage(fila < 0 ? L : S, sx, sy, o, 1, lado > 0 ? x : x - o, y, o, 1); }
    if (o < medio) for (let i = 1; i <= 9; i++) { g.fillStyle = 'rgba(28,12,20,' + (i === 1 ? .8 : .42 - i * .04) + ')'; g.fillRect(px(o - i), y, 1, 1); } }
  for (let i = -6; i < 6; i++) { const y = yBorde - 10 + (i > 0 ? Math.round(i * i * .45) : 0), h = 24 - Math.abs(i) * 2 + (i * 5 & 3); g.drawImage(L, 50 + i * lado, 0, 1, h, px(i), y, 1, h); } // mata de hierba que cuelga
  if (hueco < 70) { pedrusco(g, px(tope - 4), yAgua + 2, 5); pedrusco(g, px(tope + 2), yAgua + 5, 3); } else { pedrusco(g, px(tope - 3), yAgua, 7); pedrusco(g, px(tope - 13), yAgua + 3, 9); pedrusco(g, px(tope + 5), yAgua + 4, 4); }
}
