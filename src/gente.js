// Bocadillos, vecinos y pequeñas escenas. Nada de esto detiene el juego salvo las escenas, que quitan el mando un momento.
// Lo que gritan los soldados al atacar. En 1286 reinaban en Castilla y León, unidas desde 1230, Sancho IV y María de Molina, hermana de Doña Blanca
const VIVAS = ['¡Por Castilla!', '¡Viva el rey Sancho!', '¡Por la reina María!', '¡Castilla, Castilla!', '¡Por Sancho y María!', '¡Larga vida a los reyes!', '¡Castilla no se rinde!', '¡Por el rey y por Castilla!', '¡Viva doña María, nuestra reina!', '¡Gloria a Castilla!'];
const FRASES = {
  centinela: ['¡La ciudad está cerrada! ¡Nadie puede entrar!'],
  puerta: ['¡Alto en nombre del rey!'],
  calle: ['¡Por el rey Sancho!', '¡Que nadie salga de su casa!', '¡Ese lleva espada! ¡A él!', '¡La villa es ahora del rey!', '¡Cerrad los talleres!', '¿Quién te ha dado paso, forastero?'],
  terraza: ['¡Te veo, forastero!', '¡Desde aquí no fallo!', '¡Flechas para el barbudo!', '¡Quieto ahí abajo!'],
  tejado: ['¡Anda por los tejados!', '¡Aquí arriba no hay escondite!', '¡Baja de ahí o te bajo yo!'],
  plaza: ['¡Rodeadlo!', '¡A la plaza, a la plaza!', '¡Doña Blanca ya no manda aquí!', '¡Orden del rey: nadie pasa!', '¡Cerradle la salida!'],
  puente: ['¡El puente está cerrado!', '¡Paga el pontazgo o vuelve al monte!']
};
const alAzar = (l, e) => l[(Math.floor(e.t / 137) + l.length * 7) % l.length];

const Bocadillos = { lista: [],
  di(e, quien, texto, ms = 2400, alto = 52, clase = '') { this.lista.filter(b => b.quien === quien).forEach(b => b.fuera = true); const el = document.createElement('div'); el.className = 'bocadillo ' + clase; el.textContent = texto; $('#bocadillos').append(el); el.style.visibility = 'hidden'; this.lista.push({ el, quien, ms, tope: e.t + 5000, hasta: 0, alto, clase }); this.paso(e); return el; },
  paso(e) { const cam = e.cameras.main, puestos = []; this.lista = this.lista.filter(b => { const v = cam.worldView, dentro = b.quien.x > v.x + 8 && b.quien.x < v.right - 8 && b.quien.y > v.y + 6 && b.quien.y - b.alto * .6 < v.bottom && b.quien.visible !== false; if (dentro && !b.hasta && !b.fuera) b.hasta = e.t + b.ms; // el tiempo empieza al verse
      if (b.fuera || (b.hasta ? e.t > b.hasta : e.t > b.tope) || b.quien.active === false) { b.el.remove(); return false; }
      const x = (b.quien.x - cam.worldView.x) * cam.zoom / 384, y = (b.quien.y - b.alto - cam.worldView.y) * cam.zoom / 216; const P = $('#bocadillos'), an = b.el.offsetWidth / P.offsetWidth * 100, al = b.el.offsetHeight / P.offsetHeight * 100, m = an / 2 + 1.5, xq = x * 100, yq = y * 100, pon = (X, abajo) => { b.el.style.left = X + '%'; b.el.style.top = abajo + '%'; b.el.style.visibility = dentro ? 'visible' : 'hidden'; puestos.push([X - an / 2, abajo - al, X + an / 2, abajo]); };
      const X = Math.max(m, Math.min(100 - m, xq)), libre = this.techo(e, X - an / 2, X + an / 2) + al; let Y = Math.max(libre, Math.min(92, yq)); // encima de quien habla; si ahí están los corazones o los botones, justo debajo de ellos
      // Hasta dónde puede bajar sin taparle la cara. Si no llega, el bocadillo va a su lado
      const tope = b.alto < 20 ? 100 : yq + Math.max(2, (b.alto - 50) / 2.16 * cam.zoom); if (Y > tope && !b.fijo) { b.clase = 'lado'; b.el.classList.add('lado'); }
      if (b.clase === 'lado') { const s = x < .5 ? 1 : -1, lx = Math.max(m, Math.min(100 - m, xq + s * (7 + an / 2))); b.el.classList.toggle('izq', s < 0); pon(lx, Math.max(this.techo(e, lx - an / 2, lx + an / 2) + al, yq + al / 2)); return true; }
      // Dos a la vez: el segundo sube, y si arriba no hay sitio se queda por debajo del otro
      for (const [a, t, d, f] of puestos) if (X - an / 2 < d + 1 && X + an / 2 > a - 1 && Y > t - 1.5 && Y - al < f + 1.5) Y = t - 1.8 >= libre ? t - 1.8 : f + al + 1.8;
      b.el.style.setProperty('--cola', Math.max(150 / an, Math.min(100 - 150 / an, 50 + (xq - X) / an * 100)) + '%'); pon(X, Y); return true; }); },
  // Hasta qué altura (en %) está ocupado lo de arriba entre a y d: corazones a la izquierda; a la derecha, los botones del móvil o el cronómetro
  techo(e, a, d) { const C = (e.corazones || []).filter(q => q.active && q.alpha > .1), n = C.length + (e.extras || []).filter(q => q.active && q.visible && q.alpha > .1).length; if (C.length && a < (9 + n * 18) / 3.84) return 10.5; if (document.body.classList.contains('tactil') && d > 91) return 19; if (Modo.speedrun && d > 86) return 8; return 2; },
  limpia() { this.lista.forEach(b => b.el.remove()); this.lista = []; } };

// Vecino neutral. modo: 'huye' (corre y desaparece), 'quieto', 'tiembla'
class Vecino extends Phaser.GameObjects.Sprite {
  constructor(e, tipo, x, modo, dir = -1, vel = 92) { super(e, x, altura(x) + 1, 'gentes', GENTES[tipo][0]); e.add.existing(this); Object.assign(this, { tipo, modo, dir, vel, x0: x }); this.setOrigin(.5, 1).setDepth(4.6).setFlipX(dir < 0); e.vecinos.push(this); if (modo === 'huye') this.setVisible(false); }
  corre(e) { const q = { mujer: 0, hombre: 4, nino: 8, anciano: 12 }[this.tipo], ciclo = (e.t + this.x0 * 7) / (8200 / this.vel); if (q === undefined) return; const f = (ciclo | 0) % 4; if (f !== this.fp) { this.fp = f; if (f % 2 === 0) e.fx.pisa(this, .22, 1); } this.setTexture('carreras', q + f); }
  paso(e, d) { const f = GENTES[this.tipo], suelo = altura(this.x);
    if (this.modo === 'huye') { if (!this.enMarcha) { // espera sin verse y entra corriendo desde fuera de la pantalla
        const borde = e.cameras.main.scrollX + 384 + 34 + ladoVisto(); if (e.cid.x < this.x - 230 || e.escena || e.gritando || e.t < (e.proximoVecino || 0) || !e.calma(this.x)) return; e.proximoVecino = e.t + 750; this.x = Math.max(this.x, borde); this.setVisible(true); this.enMarcha = true; if (this.frase) Bocadillos.di(e, this, this.frase, 2200, 46); }
      this.x += this.dir * this.vel * d / 1000; this.setFlipX(this.dir < 0); this.corre(e); if (altura(this.x) === null && !this.salto) { this.vuelo = -150; this.salto = true; }
      if (this.salto) { this.vuelo += d * .55; this.y += this.vuelo * d / 1000; if (suelo !== null && this.vuelo > 0 && this.y >= suelo) { this.salto = false; this.y = suelo + 1; } } else if (suelo !== null) this.y = suelo + 1;
      if (Math.random() < .12 && !this.salto) e.fx.polvo(this.x, this.y, 1); if (Math.abs(this.x - e.cid.x) > 330 || this.x < 6) this.destroy(); return; }
    if (this.modo === 'llega') { const q = this.meta - this.x; this.setVisible(true).setFlipX(q < 0); this.corre(e); this.x += Math.sign(q) * Math.min(Math.abs(q), this.vel * d / 1000); if (suelo !== null) this.y = suelo + 1; if (Math.abs(q) < 2) { this.modo = 'quieto'; this.x0 = this.x; } return; }
    this.setTexture('gentes', f[0]); if (suelo !== null && !this.fijoY) this.y = suelo + 1; this.setScale(1, 1 + Math.sin(e.t / 420 + this.x0) * .012); if (this.modo === 'tiembla') this.x = this.x0 + Math.sin(e.t / 26) * .7;
    if (Math.abs(e.cid.x - this.x) < 90) { if (!this.sinMirar) this.setFlipX(e.cid.x < this.x); if (this.frase && !this.dicho && e.calma(this.x)) { this.dicho = true; Bocadillos.di(e, this, this.frase, 3600, 46); } } }
}
// fotogramas de cada tipo en la lámina de gentes: [parado, corre1, corre2]
const GENTES = { mujer: [0, 1, 2], hombre: [3, 3, 4], anciano: [5], fraile: [6], nino: [7, 7, 7] };
