// Todo el contenido histórico del juego vive aquí. Para corregir o ampliar un texto, solo hay que tocar este archivo.
// tipo de frase: 'cita' = consta en una fuente; 'atribuida' = la tradición se la atribuye.
// basico = lo que se lee en el pergamino, durante la partida. texto + mas = lo que cuenta el códice.
// Los versos del Cantar siguen la edición de R. Menéndez Pidal (Poema de mio Cid, Clásicos Castellanos).
const VERSION_SPEEDRUN = '0.19'; // la del modo speedrun, que va aparte: solo sube cuando cambia algo de ese modo. De ella dependen los fantasmas, el top y tener que actualizar para correr
const VERSION_JUEGO = '0.19'; // la que sale abajo en la portada y la que lleva el APK (herramientas/apk.sh)
const ANNO = 1286; // año en que ocurre el juego: sale en los carteles y en el códice
const ADELANTO = ANNO === 1286 ? '' : ` El juego lo adelanta a ${ANNO}.`;
const LUGARES = {
  villa: { basico: `Una muralla con puertas guardaba la villa. En ${ANNO} aún no se llamaba «de Aragón».`,
    mas: ["Hacia 1139, Manrique de Lara se convirtió en el primer señor de Molina. El señorío se mantuvo aparte de Castilla y de Aragón más de siglo y medio, y tuvo su propio fuero: el libro de leyes de la villa.","El castillo nació de un alcázar andalusí. Alfonso I de Aragón tomó la plaza en 1129, y los Lara lo fueron ampliando hasta hacer de él el mayor de los que quedan en Guadalajara.","También es tierra de hielo: el 28 de enero de 1952 el termómetro bajó a 28,2 grados bajo cero."],
    clase: 'La villa', titulo: `Molina, ${ANNO}`, sub: 'Torre y puerta de la muralla', dibujo: 'villa', dato: 'Entonces no era «de Aragón». Acércate al cartel y verás su nombre antiguo.',
    texto: ['Una muralla rodeaba toda la villa. Se entraba por puertas con nombre propio: la de Medinaceli, la de Baños, la de Valencia y la del Puente. Otras, como la de Hogalobos o la de la Traición, eran del castillo.', 'El apellido «de Aragón» llegó después de 1369, cuando la villa se entregó al rey aragonés Pedro IV. Volvió a Castilla en 1375, pero el nombre se quedó.'],
    licencia: 'El rótulo de la puerta empieza con el nombre de hoy y cambia a Molina de los Caballeros, el que tenía antes de ser «de Aragón». La torre se inspira en una que sigue en pie.', fuente: 'Wikipedia (Molina de Aragón y su castillo); spain.info' },
  tiendas: { basico: "Los artesanos trabajaban en el bajo, abierto a la calle, y vivían arriba. La calle aún existe.",
    mas: ["Muchas tiendas se cerraban con un tablero abatible: de día se bajaba y hacía de mostrador; de noche se subía y hacía de puerta.","A la villa acudían a comprar y vender los vecinos de las aldeas. Molina repartía sus tierras en cuatro distritos llamados sexmas: Campo, Sabinar, Pedregal y Sierra."],
    clase: 'La calle', titulo: 'Calle de las Tiendas', sub: 'Casco histórico', dibujo: 'tiendas', dato: 'Sigue existiendo con ese nombre, y desemboca en la plaza de San Pedro, como aquí.',
    texto: ['Es una calle real, larga y estrecha. En las calles de artesanos medievales se trabajaba en el bajo, abierto a la calle con un mostrador, y se vivía arriba.', 'Muy cerca está la calle de los Tejedores: los oficios solían agruparse y daban nombre a las calles.'],
    licencia: 'Las casas y los talleres son imaginados. La piedra abajo, el yeso de colores y las vigas a la vista sí son propios de Molina.', fuente: 'Google Maps; Carta de España' },
  sanpedro: { basico: "Su espadaña de ladrillo lleva dos campanas. Llamaban a misa, a fuego y a tomar las armas.",
    mas: ["Las guías no coinciden en su edad: algunas la dan por obra del siglo XVI y llaman mudéjar a su torre.","El mudéjar mezcla formas cristianas e islámicas, casi siempre en ladrillo, yeso y madera. Lo levantaron tanto artesanos musulmanes que vivían en tierra cristiana como cristianos que aprendieron su oficio."],
    clase: 'La iglesia', titulo: 'San Pedro', sub: 'Plaza de San Pedro', dibujo: 'sanpedro', dato: 'Su espadaña de ladrillo, con dos campanas, se ve desde media villa.',
    texto: ['La iglesia se remonta al siglo XIII, aunque lo que hoy se ve es en buena parte posterior.', 'Una espadaña es una pared con huecos para las campanas. Cuesta menos que una torre y avisa igual: a misa, a fuego o a rebato, que era el toque para tomar las armas.'],
    licencia: 'La batalla de la plaza es inventada. Las campanas, no: siguen ahí.', fuente: 'Guías de viaje; documentación del proyecto; fotografía de la iglesia' },
  alcaide: { basico: "El alcaide guardaba el castillo de su señor. Entregarlo a otro era traición.",
    mas: ["Las Siete Partidas, el gran código de leyes de Alfonso X, dedican un título entero a los castillos y a quienes los guardan. Traicionar a un señor en su castillo se castigaba tan duramente como matarlo.","Si el alcaide tenía que marcharse, debía dejar en su puesto a otra persona de confianza.","En Molina, Doña Blanca fundó en 1284 una hermandad de veinticinco ballesteros, con San Sebastián como patrón. Años después, la reina María de Molina la amplió a cincuenta."],
    clase: 'El cargo', titulo: 'El alcaide', sub: 'Has vencido al Alcaide de Molina', dibujo: 'alcaide', dato: '',
    texto: ['Un alcaide guardaba un castillo en nombre de su señor. Juraba defenderlo y no entregarlo a nadie más; hacerlo era traición.', 'La honda era arma de pastores y también de guerra. Una piedra bien lanzada abollaba un yelmo, y la munición salía gratis del río.'],
    licencia: 'No sabemos quién mandaba aquí, ni que Castilla y León tomara la villa. Lo documentado es que Sancho IV encarceló a Doña Blanca en 1286.' + ADELANTO, fuente: 'Partida II, título XVIII; J. de Santiago Fernández (2013); Wikipedia' },
  sanmiguel: { basico: "Fue iglesia y hoy es una casa particular, pero conserva su portada de piedra.",
    mas: ["Molina llegó a tener muchas parroquias para ser una villa pequeña. De San Martín, que era románica, solo quedan ruinas en pleno casco histórico. San Gil y San Felipe siguen en pie.","Un edificio que cambia de uso se salva muchas veces del derribo. Por eso todavía se puede ver esta portada."],
    clase: 'La iglesia', titulo: 'San Miguel', sub: 'Antigua iglesia, junto al Puente Viejo', dibujo: 'sanmiguel', dato: 'Hoy es una casa particular, pero conserva su portada.',
    texto: ['La antigua iglesia de San Miguel está a un paso del Puente Viejo. Dejó de ser templo y hoy es una vivienda.', 'Mira la portada: arco, columnas y dos medallones con cabezas. Una guía local describe en la plaza de San Miguel una portada renacentista con San Pedro y San Pablo, de finales del siglo XVI.'],
    licencia: `En ${ANNO} esa portada no existía: es tres siglos más joven. La hemos dejado porque es la que verás si vienes.`, fuente: 'Guías de viaje; Ruta del Señorío de Molina' },
  vino: { basico: "El vino se bebía a diario, a menudo con agua, y pagaba impuestos al entrar en la villa.",
    mas: ["No había botellas con corcho como las de hoy, así que el vino se estropeaba pronto y se procuraba beber en el año.","Hacer toneles era un oficio aparte, el del cubero: doblaba las tablas con fuego y las apretaba con aros.","También se jugaba a los dados, y mucho. Las casas de juego se llamaban tafurerías. Alfonso X encargó al maestre Roldán unas leyes solo para ellas, el Ordenamiento de las Tafurerías, hacia 1276: castigaban los dados trucados, las peleas y las blasfemias."],
    clase: 'El oficio', titulo: 'El vino y la taberna', sub: 'Has vencido al Bodeguero', dibujo: 'vino', dato: '',
    texto: ['En la Edad Media el vino se bebía a diario, a menudo rebajado con agua. Era alimento, medicina y parte de la misa.', 'Los toneles viajaban en carro y pagaban impuestos al entrar en la villa. Rodarlos era la forma más rápida de moverlos… y la más peligrosa.'],
    licencia: 'La Casa de juego y vino, el vino Chirichi y su bodeguero son inventados.', fuente: 'Ordenamiento de las Tafurerías (hacia 1276); conocimiento general sobre la época' },
  bano: { basico: 'Puerta de la muralla, al final de la judería. Aquí se vigilaba quién entraba y quién salía.',
    mas: ['De la muralla medieval solo quedan algunos lienzos. Muchas torres y puertas desaparecieron, y sus piedras se aprovecharon para levantar otros edificios.', 'La Puerta del Baño aún da nombre a un rincón de Molina: una placita al final del barrio judío, con restos de la vieja muralla.', 'Las puertas de una villa medieval se cerraban de noche. De día servían para saber quién llegaba y para cobrar impuestos a las mercancías.'],
    clase: 'La puerta', titulo: 'Puerta del Baño', sub: 'Muralla de la villa', dibujo: 'bano', dato: 'Aquí acaba la muralla. Todo el que cruzaba pasaba el control.',
    texto: ['Era una de las puertas de la muralla que rodeaba la villa. Estaba al final de la judería, el barrio de los judíos de Molina, que se extendía desde la parte baja del castillo hasta aquí.', 'En ella se controlaba el paso. A su lado se levanta la torre de Medinaceli, que guardaba el camino hacia Castilla.'],
    licencia: 'La torre que ves es imaginada, hermana de la de la entrada. La puerta real está junto a la judería, y no justo antes del Puente Viejo. No hemos encontrado ninguna fuente que explique por qué se llama así.', fuente: 'MonumentalNet; guías Viajes y Rutas y Rutas por España; Wikipedia' },
  puente: { basico: "Tres arcos de piedra rosada sobre el río Gallo. Lo llaman romano, pero es medieval.",
    mas: ["El Gallo es afluente del Tajo. Quien dominaba el puente dominaba el paso entre la villa y los caminos del otro lado.","Al cruzar se llega a San Francisco, el convento que Doña Blanca fundó en 1284."],
    clase: 'El puente', titulo: 'El Puente Viejo', sub: 'Has vencido al Lancero', dibujo: 'puente', dato: '',
    texto: ['Tres arcos de arenisca rosada, el central mayor, unen la villa con el arrabal de San Francisco. Hay quien lo llama «romano», pero es medieval, de los siglos XII o XIII.', 'Sus machones cuadrados aguantan las crecidas del Gallo. En muchos puentes se cobraba el pontazgo: un impuesto por cruzar.'],
    licencia: 'La barrera, su guardián y el hermano Enrique son inventados. El basilisco sale de los bestiarios medievales: aquí vive por el nombre del río.', fuente: 'Waymarking; Wikipedia; documentación del proyecto' }
};
const PERSONAJES = {
  blanca: {
    basico: "Gobernó Molina entre dos reinos que la codiciaban. En 1286 el rey la encarceló.",
    mas: ["Era nieta del rey Alfonso IX de León y hermana, por parte de padre, de la reina María de Molina. Se casó con Alfonso Fernández, llamado el Niño, hijo del rey Alfonso X.","Heredó el señorío en 1272 y mejoró varias veces el fuero de la villa. Fundó el convento de San Francisco y dio fuerza a una hermandad de cien jinetes, que desde entonces se llamaron los Caballeros de Doña Blanca.","En 1285 las tropas aragonesas saquearon sus tierras. Ella las atacó cuando se retiraban y les quitó el botín.","Quedó libre tras aceptar que el rey eligiera el marido de su hija Isabel. Al morir Blanca, en 1293, el señorío pasó a su hermana María, la reina."],
    nombre: 'Doña Blanca de Molina', sub: 'Hacia 1243 – 1293 · Quinta señora de Molina',
    texto: ['Gobernó el señorío hasta su muerte, entre dos reinos que lo codiciaban: Castilla y Aragón. Amplió el castillo donde hoy una torre lleva su nombre.',
      'En 1286 su cuñado, el rey Sancho IV, la encarceló en el Alcázar de Segovia para impedir que casara a su hija con el rey de Aragón.'],
    tipo: 'atribuida', cita: '«Mi fin, mi bien y el vuestro»',
    moderno: 'La tradición cuenta que la mandó pintar en su torre. Aún quedan unas letras, pero los expertos las fechan a finales del siglo XV.',
    licencia: 'Estuvo presa de verdad en 1286, pero en Segovia. Aquí la encierran en su propio castillo.' + ADELANTO + ' La invocación a los héroes es inventada.',
    fuente: 'J. de Santiago Fernández, Documenta & Instrumenta 11 (2013); Wikipedia (Blanca Alfonso de Molina)'
  },
  cid: {
    basico: "Caballero desterrado por su rey. Acabó siendo señor de Valencia, y un cantar lo hizo leyenda.",
    mas: ["«Cid» viene del árabe sidi, «mi señor». «Campeador» es el experto en batallas campales.","En un documento de 1098 él mismo firmó en latín: «ego Rudericus Campidoctor». De ahí sale el grito con el que empieza el juego.","Tomó Valencia en 1094 y la gobernó hasta su muerte. Su esposa, Jimena, la mantuvo hasta 1102.","En el Cantar, cuando entra desterrado en Burgos, la gente se asoma a verle: «burgeses e burgesas por las finiestras son». Y todos dicen lo mismo: «¡Dios, qué buen vassallo, si oviesse buen señor!» (vv. 17 y 20). De ahí salen los vecinos que os hablan desde las ventanas."],
    nombre: 'Rodrigo Díaz, el Cid', sub: 'Hacia 1048 – 1099 · Caballero castellano',
    texto: ['Desterrado por el rey Alfonso VI, luchó al servicio de cristianos y musulmanes y acabó siendo señor de Valencia.',
      'Un siglo después, el Cantar de mio Cid lo convirtió en leyenda. En él, Molina es la tierra de su amigo Abengalbón.'],
    tipo: 'cita', cita: '«Albricia, Álvar Fáñez, ca echados somos de tierra»',
    moderno: '«¡Buenas noticias, Álvar Fáñez, que nos han desterrado!» · Cantar de mio Cid, v. 14',
    licencia: 'Murió casi 150 años antes de que naciera Blanca. Solo un cantar puede reunirlos.',
    fuente: 'Cantar de mio Cid; Wikipedia (Rodrigo Díaz de Vivar)'
  },
  garci: {
    basico: "Conde de Nájera y gran enemigo del Cid en el Cantar.",
    mas: ["El Cantar lo pinta ridículo y cobarde, pero fue uno de los nobles más importantes de su tiempo y gobernó La Rioja casi treinta años.","Murió en 1108 en la batalla de Uclés, al parecer intentando proteger al infante Sancho, el único hijo varón del rey."],
    nombre: 'Garcí Ordóñez', sub: 'Siglo XI – 1108 · Conde de Nájera',
    texto: ['Noble de confianza de Alfonso VI. El Cid lo apresó en el castillo de Cabra, y en el Cantar es su gran enemigo en la corte.',
      'Allí el Cid presume de haberle tirado de la barba, una ofensa gravísima que las leyes castigaban con multas.'],
    tipo: 'cita', cita: '«Dexóla crecer e luenga trae la barba; los unos le han miedo e los otros espanta»',
    moderno: 'Se burla de la barba del Cid: «La dejó crecer y larga la lleva; a unos da miedo y a otros espanta» · vv. 3273-3274',
    licencia: 'Su regreso como el Mesturero es fantasía. «Mestureros» llama el Cantar a los calumniadores.',
    fuente: 'Cantar de mio Cid, ed. Menéndez Pidal'
  },
  abengalbon: {
    basico: "Señor musulmán de Molina en el Cantar y amigo leal del Cid.",
    mas: ["Quizá haya una persona real detrás del nombre. El historiador árabe Ibn al-Atir habla de un caíd Ibn Galbun que defendió Córdoba frente a Alfonso VII, medio siglo después de la muerte del Cid.","Si es él, el poeta juntó en la misma historia a dos hombres de épocas distintas. Es lo mismo que hace este juego."],
    nombre: 'Abengalbón', sub: 'Siglo XI · Señor musulmán de Molina',
    texto: ['En el Cantar gobierna Molina y es amigo leal del Cid: aloja y escolta a su esposa y a sus hijas camino de Valencia.',
      'Los infantes de Carrión, yernos del Cid, planearon matarlo para robarle. Lo descubrió, los llamó traidores a la cara y los dejó marchar por respeto al Cid.'],
    tipo: 'cita', cita: '«¿Dezidme, qué vos fiz, ifantes de Carrión? Yo sirviéndovos sin art, e vos conssejastes míe muort»',
    moderno: '«Decidme, ¿qué os hice? Yo os servía con lealtad y vosotros tramasteis mi muerte» · vv. 2675-2676',
    licencia: 'Su amistad con el Cid solo consta en el Cantar, que es una obra literaria. Ninguna crónica de la época la menciona.',
    fuente: 'Cantar de mio Cid, ed. Menéndez Pidal'
  }
};

// Menú de niveles. listo: ya se puede jugar. Se desbloquean al terminar el anterior y quedan guardados
const NIVELES = [
  { titulo: 'El Puente Viejo', sub: 'De la ribera al puente', dibujo: 'villa', listo: true,
    // Pantalla de antes de empezar. ruta: puntos sobre el mapa (708 x 398); salida y meta: textos de los extremos
    // voz: narración de Javier Rojas (ElevenLabs). frases: segundo en que empieza cada frase del texto, en orden; al cambiar el texto hay que grabarla de nuevo y medirlo
    prologo: { voz: 'voz_prologo', frases: [0, 3.35, 6.95, 11.05, 15.95, 21.55], fin: 27.2, texto: ['Molina, año de 1286. Doña Blanca, señora de la villa, ha desaparecido. Desde anoche, soldados con las armas del rey guardan las calles. Un viejo cantar despierta a un caballero: Rodrigo Díaz, el Cid.',
        'El sacerdote de Molina sabe cómo entrar al castillo, y lo tienen retenido en San Francisco. Pero para llegar hay que cruzar el puente del río Gallo, y hay una criatura que lo custodia…'],
      ruta: [[694, 262], [660, 256], [606, 250], [540, 258], [470, 262], [392, 264], [310, 262], [240, 258], [176, 240], [96, 233], [14, 246]], salida: 'Estás aquí', peligro: [90, 233, 'Puente Viejo'], meta: 'San Francisco' } },
  { titulo: 'La Morería', sub: 'San Francisco, las criptas y la Morería', dibujo: 'convento', listo: true, entrada: 'convento' },
  { titulo: 'La muralla', sub: 'Castilla contra Aragón', dibujo: 'muralla', listo: true, entrada: 'muralla' },
  { titulo: 'La Torre de Aragón', sub: 'La subida', dibujo: 'torre', listo: true, entrada: 'torre' },
  { titulo: 'El rescate', sub: 'Tras el rey Sancho', dibujo: 'rescate', listo: true, entrada: 'persecucion' }
];
// Partes de cada nivel, para entrar directamente en cualquiera: [rótulo, escena, datos]
const PARTES = [
  [['Desde el principio'], ['San Pedro', 'nivel1', { cp: 1 }], ['Plaza Mayor', 'nivel1', { cp: 2 }], ['San Miguel', 'nivel1', { cp: 3 }], ['Puerta del Baño', 'nivel1', { cp: 4 }], ['El Basilisco', 'nivel1', { cp: 5 }]],
  [['Extramuros', 'convento'], ['La iglesia', 'iglesia'], ['Las criptas', 'cripta'], ['Criptas: final', 'cripta', { cp: 3 }], ['La Morería', 'moreria'], ['El Campeón', 'moreria', { cp: 3 }]],
  [['La muralla', 'muralla'], ['Llega Aragón', 'muralla', { cp: 1 }], ['La batalla', 'muralla', { cp: 2 }], ['La Tarasca', 'muralla', { cp: 4 }], ['Los gemelos', 'muralla', { cp: 5 }]],
  [['La subida', 'torre'], ['Media torre', 'torre', { cp: 2 }], ['La puerta', 'torre', { cp: 4 }], ['Sancho te derriba', 'alcoba'], ['La luz sagrada', 'alcoba', { parte: 1 }]],
  [['La tirolina', 'persecucion', { tirolina: true }], ['A caballo', 'persecucion', { hechos: ['tirolina'] }], ['El carro del rey', 'persecucion', { hechos: ['tirolina', 'carro'] }], ['Duelo final', 'duelo'], ['Duelo: combate', 'duelo', { parte: 1 }], ['Duelo: canta Blanca', 'duelo', { parte: 2 }], ['Duelo: rayo dorado', 'duelo', { parte: 3 }], ['Duelo: golpe final', 'duelo', { parte: 4 }]]
];
