// Pantallas más anchas que 16:9 (casi todos los móviles). El juego sigue contando con 384 píxeles de ancho, pero se pintan LADO píxeles más de mundo a cada lado.
// La cámara conserva su ventana de 384 (worldView, scrollX y todo lo que depende de ellos no cambia); solo se amplía hasta dónde se dibuja. Lo que sobra queda fuera de la pantalla.
const LADO = 60, FONDO_X = -6 - LADO, FONDO_W = 396 + 2 * LADO;
// Cuántos de esos píxeles se ven de verdad en esta pantalla
const ladoVisto = () => Math.max(0, Math.min(LADO, Math.ceil((innerWidth / innerHeight * 216 - 384) / 2)));
{ const R = Phaser.Renderer.WebGL.WebGLRenderer.prototype, C = Phaser.Cameras.Scene2D.BaseCamera.prototype;
  // Al dibujar, la cámara ocupa todo el lienzo: así ni el recorte ni los fundidos se quedan en los 384 del centro
  ['preRenderCamera', 'postRenderCamera'].forEach(k => { const f = R[k]; R[k] = function (c) { if (c._x !== LADO || c._width !== 384) return f.call(this, c); c._x = 0; c._width = 384 + 2 * LADO; try { return f.call(this, c); } finally { c._x = LADO; c._width = 384; } }; });
  // En los extremos del mapa la cámara se para antes, para no enseñar lo que hay más allá. Los mapas de una sola pantalla se quedan como están
  const b = C.setBounds; C.setBounds = function (x, y, w, h, m) { const v = this._x === LADO ? Math.min(ladoVisto(), Math.max(0, (w - 384) / 2)) : 0; return b.call(this, x + v, y, w - 2 * v, h, m); }; }
