// La partida y los fragmentos del Cantar.
const Partida = { caidas: 0, cNivel: 0, muertes: 0, tNivel: 0, mNivel: 0, frag2: [], caidos: 0, atajo: false, sierpe: false, sitios: null, t: 0, frag: [], corazones: 0, fichas: [], rotos: [], trastos: [], guardados: [], hechos: [], nueva() { this.atajo = false; /* empezó en un punto de control elegido: no cuenta para la marca */ this.sierpe = false; this.sitios = sortea(); this.t = 0; this.frag = []; this.corazones = 0; this.fichas = []; this.rotos = []; this.trastos = []; this.guardados = []; this.hechos = []; this.frag2 = []; this.caidos = 0; this.muertes = 0; this.tNivel = 0; this.mNivel = 0; this.caidas = 0; this.cNivel = 0; } };
// Comienzo del Cantar que conservamos (vv. 1-4, 6 y 14), según la edición de R. Menéndez Pidal
const VERSOS = ['De los sos ojos tan fuertemientre llorando,', 'tornava la cabeça i estávalos catando.', 'Vío puertas abiertas e uços sin cañados,', 'alcándaras vázias sin pielles e sin mantos.', 'Sospiró mio Çid, ca mucho avié grandes cuidados:', '«¡Albricia, Álvar Fáñez, ca echados somos de tierra!»'];
const VERSOS_HOY = ['Llorando de sus ojos con tanta fuerza,', 'volvía la cabeza y se quedaba mirándolos.', 'Vio puertas abiertas y postigos sin candados,', 'perchas vacías, sin pieles y sin mantos.', 'Suspiró mío Cid, pues tenía muy grandes pesares:', '«¡Buenas noticias, Álvar Fáñez, que nos han desterrado!»'];
// Dónde puede salir cada fragmento: uno por tramo del camino, en un sitio distinto en cada partida.
// [casilla, 'calle', altura] = sobre el suelo o a salto · ['casa', n, plataforma, 0-1] = toldo, balcón o tejado · [x, y] = punto exacto
const TRAMOS = [
  [[1072, 322], [77.5, 'calle', 46], [80, 'calle', 4]], // los pilares del río y la orilla: nada antes del primer salto, que es la parte de aprender
  [[88, 'calle', 46], [97, 'calle', 4], ['casa', 1, 2, .6], ['casa', 2, 0, .3], ['casa', 3, 0, .5], ['casa', 4, 2, .7]], // primera mitad de la calle
  [[119, 'calle', 46], [134, 'calle', 4], ['casa', 5, 0, .3], ['casa', 6, 0, -.05], ['casa', 7, 2, .5], ['casa', 18, 2, .5]], // segunda mitad
  [[195, 'calle', 46], [203, 'calle', 4], ['casa', 10, 0, .5], ['casa', 11, 2, .5], ['casa', 12, 0, .5], [216, 'calle', 46], [231, 'calle', 4], ['casa', 23, 0, .5], ['casa', 27, 0, .5]], // de San Pedro a la plaza Mayor
  [[277, 'calle', 46], [284, 'calle', 4], [288, 'calle', 46], [325, 'calle', 46], [379, 'calle', 4], [341, 'calle', 46], [352, 'calle', 46], [371, 'calle', 46]], // San Miguel y la cuesta
  [[395, 'calle', 46], [403, 'calle', 4], [421, 'calle', 46], [426, 'calle', 4]] // Puente Viejo
];
const sortea = () => TRAMOS.map(t => Math.floor(Azar.de('cantar') * t.length));
const sitio = (e, l) => { if (l[0] !== 'casa') return null; const c = EDIFICIOS[l[1]], p = c[4][l[2]], casa = e.casas[l[1]]; return [c[3] + p[1] + (p[2] - p[1]) * l[3], casa.y - 4 - p[3]]; };
function montaTesoros(e) {
  Partida.sitios ||= sortea(); TRAMOS.forEach((t, n) => { if (Partida.frag.includes(n)) return; const l = t[Partida.sitios[n]], s = l[1] === 'calle' ? [l[0] * TAM, altura(l[0] * TAM) - l[2]] : sitio(e, l) || l, v = e.objetos.create(s[0], s[1] - 14, 'verso').setData('q', 'verso').setData('n', n).setDepth(6.6); e.tweens.add({ targets: v, y: v.y - 4, yoyo: true, repeat: -1, duration: 700 }); const h = e.add.image(s[0], s[1] - 14, 'halo').setBlendMode(Phaser.BlendModes.ADD).setScale(.5).setAlpha(.7).setDepth(6.55); v.on('destroy', () => h.destroy()); });
}
