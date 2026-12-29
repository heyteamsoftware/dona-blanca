// Mandos en pantalla para móvil. Cada mano tiene su zona: el dedo no hace falta que acierte justo en el botón y puede deslizarse de uno a otro.
const TACTIL = matchMedia('(pointer:coarse)').matches || /MolinaApp/.test(navigator.userAgent) || /[?&]tactil/.test(location.search); // ?tactil: para probarlo en el ordenador
const APP = /MolinaApp/.test(navigator.userAgent); // dentro de la app de Android
const clave = (teclado, toque) => TACTIL ? toque : teclado; // textos distintos según se juegue con teclado o con los dedos
const Tactil = { dedos: new Map(), puesto: {},
  // Botón más cercano al dedo dentro de su zona. Al empezar tiene que caer cerca; después, vale el más próximo
  cerca(zona, x, y, margen) { let mejor = null, d = margen; zona.querySelectorAll('button').forEach(b => { const r = b.getBoundingClientRect(), q = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / (r.width / 2); if (q < d) { d = q; mejor = b.dataset.t; } }); return mejor; },
  aplica() { const hay = new Set(); this.dedos.forEach(f => f.k.forEach(k => hay.add(k))); ['izq', 'der', 'abajo', 'salto', 'ataque'].forEach(k => { const v = hay.has(k); if (v !== !!this.puesto[k]) { this.puesto[k] = v; Ent.set(k, v); document.querySelector(`#tactil [data-t=${k}]`).classList.toggle('puesto', v); } }); },
  suelta() { this.dedos.clear(); this.aplica(); },
  inicia() { document.body.classList.toggle('tactil', TACTIL);
    document.querySelectorAll('#tactil .mano').forEach(z => {
      z.addEventListener('pointerdown', e => { e.preventDefault(); const k = this.cerca(z, e.clientX, e.clientY, 1.6); if (!k) return; this.dedos.set(e.pointerId, { k: [k] }); try { z.setPointerCapture(e.pointerId); } catch { } this.aplica(); });
      z.addEventListener('pointermove', e => { const f = this.dedos.get(e.pointerId); if (!f) return; const k = this.cerca(z, e.clientX, e.clientY, 9); if (!k || k === f.k[f.k.length - 1]) return; f.k = k === 'ataque' && f.k.includes('salto') ? ['salto', 'ataque'] : [k]; this.aplica(); }); // de saltar a atacar sin levantar el pulgar: el salto no se corta
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(v => z.addEventListener(v, e => { if (this.dedos.delete(e.pointerId)) this.aplica(); })); });
    $('#tactil [data-t=codice]').addEventListener('click', () => { Ent.pulsado.codice = performance.now(); });
    $('#tactil [data-t=sonido]').addEventListener('click', () => cambiaSonido());
    addEventListener('contextmenu', e => { if (TACTIL) e.preventDefault(); });
    // Si llaman por teléfono o se cambia de aplicación, al volver espera con el códice abierto
    if (TACTIL) document.addEventListener('visibilitychange', () => { this.suelta(); if (!document.hidden && !UI.abierto) Ent.pulsado.codice = performance.now() + 400; }); }
};
Tactil.inicia();
// Botón Atrás de Android. Devuelve 'salir' solo en la portada
window.atras = () => { if ($('.portada')) return 'salir'; if (!UI.abierto) { Ent.pulsado.codice = performance.now(); return ''; } if (UI.alEscape) UI.alEscape(); else if (UI.avanzar) UI.avanzar(); return ''; };

// La app avisa cuando ha bajado una versión nueva: sale un botón en la portada. Si no se pulsa, se usará al volver a abrir la app
let versionNueva = false;
window.hayVersion = () => { versionNueva = true; ofreceVersion(); };
function ofreceVersion() { const b = $('.portada .botones'); if (!versionNueva || !b || $('#aversion')) return; b.insertAdjacentHTML('beforeend', '<button class="b nueva" id="aversion">Nueva versión: actualizar</button>'); $('#aversion').onclick = ev => { ev.stopPropagation(); ev.target.textContent = 'Actualizando…'; fetch('_/aplica').catch(() => { }); }; }
