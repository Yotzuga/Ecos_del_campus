// Ecos de ejemplo para que ningún lugar esté vacío al lanzar la app.
// Son historias ficticias o vivencias de ejemplo (no son testimonios reales).
// Cada historia es una cadena de partes; cada parte está anclada a un lugar.
// Para las pruebas de usabilidad, cada uno de los 17 lugares tiene al menos una historia de
// dos partes que EMPIEZA ahí y cuyo siguiente lugar está cerca (ver HISTORIA_DE_PRUEBA).

const p = (historiaId, n, datos) => ({ id: `${historiaId}-p${n}`, fecha: '2026-11-20', ...datos })

export const HISTORIAS_SEMILLA = [
  {
    id: 'cafe-parcial',
    titulo: 'El café que me salvó el primer parcial',
    partes: [
      p('cafe-parcial', 1, {
        autor: { seudonimo: 'Café_y_código', etapa: 'veterano' },
        lugar: 'f2',
        tipo: 'vivencia',
        texto:
          'Mi primer parcial de Cálculo era a las 8 a. m. y llegué a la cafetería sin dormir. La señora del mostrador me vio temblar, me sirvió un café y me dijo: «Respira, ya estudiaste». Repasé junto a la ventana y aprobé con 15. Antes de irme, dejé una nota escondida en la Biblioteca para el próximo cachimbo nervioso.',
      }),
      p('cafe-parcial', 2, {
        autor: { seudonimo: 'Lechuza_azul', etapa: 'veterano' },
        lugar: 'e3',
        tipo: 'relato',
        titulo: 'La nota del tercer piso',
        texto:
          'Encontré la nota de Café_y_código dos ciclos después, dentro de un libro de Cálculo del 3.er piso. Decía: «Si llegaste hasta aquí, ya sabes dónde tomar café antes de un examen». Esa semana pensaba cambiarme de carrera. Me quedé estudiando hasta el cierre y, al salir, dejé mi propia nota.',
      }),
    ],
  },
  {
    id: 'butacas-fila-7',
    titulo: 'Las butacas de la fila 7',
    partes: [
      p('butacas-fila-7', 1, {
        autor: { seudonimo: 'Nube_gris', etapa: 'veterano' },
        lugar: 'l1',
        tipo: 'relato',
        texto:
          'En el Centro Cultural hay una función que nadie recuerda haber programado. Cada fin de ciclo, a las 7:07 p. m., las luces bajan solas y en la fila 7 aparecen siete programas de mano con nombres de estudiantes que todavía no se gradúan. Yo encontré el mío. Debajo decía: «Te esperamos en la cafetería del O».',
      }),
      p('butacas-fila-7', 2, {
        autor: { seudonimo: 'Café_y_código', etapa: 'veterano' },
        lugar: 'o2',
        tipo: 'relato',
        titulo: 'Siete programas',
        texto:
          'Fui a la cafetería del O con el programa en el bolsillo. La chica de la caja lo miró y, sin decir nada, me dio un vaso con un 7 escrito con plumón. Dentro del vaso había una entrada para el Auditorio. En la fecha decía: «cuando estés listo».',
      }),
      p('butacas-fila-7', 3, {
        autor: { seudonimo: 'Grillo_08', etapa: 'cachimbo' },
        lugar: 'h',
        tipo: 'relato',
        titulo: 'La fila 7',
        texto:
          'Llevé la entrada al Auditorio el día de mi primera exposición. La fila 7 estaba vacía, salvo por un asiento con un café todavía caliente. Expuse mirando ese asiento. Cuando terminé, alguien aplaudió desde ahí, pero cuando volteé ya no había nadie.',
      }),
    ],
  },
  {
    id: 'ensayo-general',
    titulo: 'Ensayo general',
    partes: [
      p('ensayo-general', 1, {
        autor: { seudonimo: 'Nube_gris', etapa: 'veterano' },
        lugar: 'h',
        tipo: 'vivencia',
        texto:
          'Mi primer ensayo con el coro fue en el Auditorio un sábado sin nadie. Desafiné tanto que la directora se rió conmigo, no de mí. Ese día aprendí que el escenario se siente enorme solo la primera vez. Si te toca exponer aquí, sube un rato antes y mira las butacas vacías: ayuda.',
      }),
      p('ensayo-general', 2, {
        autor: { seudonimo: 'Polilla_9', etapa: 'cachimbo' },
        lugar: 'i2',
        tipo: 'vivencia',
        titulo: 'Antes de exponer',
        texto:
          'Hice lo que decía Nube_gris: antes de mi exposición subí al escenario del Auditorio y miré las butacas vacías. Después esperé mi turno en el I, repasando en voz baja. Cuando me tocó, el escenario ya no se sentía tan grande.',
      }),
    ],
  },
  {
    id: 'banca-martes',
    titulo: 'La banca de los martes',
    partes: [
      p('banca-martes', 1, {
        autor: { seudonimo: 'Grillo_08', etapa: 'cachimbo' },
        lugar: 'jardin',
        tipo: 'vivencia',
        texto:
          'Mi primera semana no conocía a nadie y almorzaba solo en una banca del jardín. Al tercer día, un chico de otra carrera se sentó a mi lado porque no había más sitio. Hoy almorzamos ahí todos los martes. Si ves a alguien solo en esa banca, siéntate: así empiezan las cosas.',
      }),
      p('banca-martes', 2, {
        autor: { seudonimo: 'Zorro_de_papel', etapa: 'veterano' },
        lugar: 'j',
        tipo: 'vivencia',
        titulo: 'El otro lado de la banca',
        texto:
          'Yo fui el que se sentó en esa banca «porque no había sitio». En realidad sí había: lo vi solo y me acordé de mí en primer ciclo. Ahora, cuando el jardín está lleno, nos vamos al J y siempre guardamos un asiento extra por si alguien más lo necesita.',
      }),
    ],
  },
  {
    id: 'monedas-pileta',
    titulo: 'Lo que guarda la pileta',
    partes: [
      p('monedas-pileta', 1, {
        autor: { seudonimo: 'Lechuza_azul', etapa: 'veterano' },
        lugar: 'pileta',
        tipo: 'relato',
        texto:
          'Dicen que las monedas de la pileta no son deseos, sino promesas. Cada una es de alguien que prometió volver el día de su graduación para sacarla. Yo tiré la mía en primer ciclo. Si un día ves a alguien con toga metiendo la mano al agua, no lo detengas: está cumpliendo.',
      }),
      p('monedas-pileta', 2, {
        autor: { seudonimo: 'Café_y_código', etapa: 'veterano' },
        lugar: 'j',
        tipo: 'relato',
        titulo: 'La moneda de vuelta',
        texto:
          'El día de mi graduación volví a la pileta y saqué una moneda; no sé si era la mía. La llevé al J, donde llevé mi primer curso, y la dejé pegada debajo de una carpeta con una nota: «Promesa cumplida. Ahora te toca a ti».',
      }),
    ],
  },
  {
    id: 'aula-a1',
    titulo: 'La fila de atrás del A1',
    partes: [
      p('aula-a1', 1, {
        autor: { seudonimo: 'Nube_gris', etapa: 'veterano' },
        lugar: 'a1',
        tipo: 'vivencia',
        texto:
          'En el A1 llevé Matemática Básica, como casi todos los cachimbos. Las primeras semanas me sentaba en la fila de atrás para pasar desapercibido, hasta que un jefe de práctica me dijo: «Adelante se escucha mejor y nadie te va a juzgar por preguntar». Me cambié de sitio y aprobé. Si estás empezando aquí, siéntate adelante aunque te dé roche.',
      }),
      p('aula-a1', 2, {
        autor: { seudonimo: 'Grillo_08', etapa: 'cachimbo' },
        lugar: 'b',
        tipo: 'vivencia',
        titulo: 'Primera fila',
        texto:
          'Me senté adelante en el A1, como decía Nube_gris, y le hice al profesor una pregunta que creía tonta. Al salir, un compañero me alcanzó en el B para decirme que tenía la misma duda. Desde ese día estudiamos juntos.',
      }),
    ],
  },
  {
    id: 'mesa-esquina',
    titulo: 'La mesa de la esquina',
    partes: [
      p('mesa-esquina', 1, {
        autor: { seudonimo: 'Tiza_roja', etapa: 'veterano' },
        lugar: 'f2',
        tipo: 'vivencia',
        texto:
          'En la cafetería del F2 hay una mesa en la esquina donde siempre hay alguien explicando algo en una servilleta. Ahí un compañero de octavo me explicó derivadas con un lapicero y un sobre de azúcar. Guardé esa servilleta en mi cuaderno… y el cuaderno lo olvidé en el G.',
      }),
      p('mesa-esquina', 2, {
        autor: { seudonimo: 'Grillo_08', etapa: 'cachimbo' },
        lugar: 'g',
        tipo: 'relato',
        titulo: 'El cuaderno del G',
        texto:
          'Encontré un cuaderno olvidado en una carpeta del G. Entre las hojas había una servilleta llena de flechas y una frase: «Si no entiendes, pregunta; alguien ya pasó por lo mismo». Lo entregué en objetos perdidos, pero antes copié la frase en mi celular.',
      }),
    ],
  },
  {
    id: 'boleto-funcion',
    titulo: 'El boleto de la primera función',
    partes: [
      p('boleto-funcion', 1, {
        autor: { seudonimo: 'Lluvia_fina', etapa: 'veterano' },
        lugar: 'l1',
        tipo: 'vivencia',
        texto:
          'Mi primera vez en el Centro Cultural fue por obligación: un curso pedía ver una obra. Llegué tarde y me senté en el suelo del pasillo. Al final, la actriz agradeció «a los que llegaron tarde y se quedaron igual». Desde ese día vengo a todas las funciones que puedo.',
      }),
      p('boleto-funcion', 2, {
        autor: { seudonimo: 'Polilla_9', etapa: 'cachimbo' },
        lugar: 'pileta',
        tipo: 'relato',
        titulo: 'Lo que quedó en el borde',
        texto:
          'Salí de una función pensando en esa frase y me senté en el borde de la pileta. Alguien había dejado un boleto doblado como barquito flotando en el agua. Tenía escrito: «Para el que llegue tarde». Lo saqué, lo sequé y hoy lo uso de separador.',
      }),
    ],
  },
  {
    id: 'cola-1250',
    titulo: 'La cola de las 12:50',
    partes: [
      p('cola-1250', 1, {
        autor: { seudonimo: 'Mate_frío', etapa: 'veterano' },
        lugar: 'o2',
        tipo: 'vivencia',
        texto:
          'A las 12:50 la cola de la cafetería del O llega casi a la puerta. Un día, mientras esperaba, el chico de adelante me preguntó si sabía dónde quedaba la Capilla. No tenía idea. Salimos de la cola, fuimos juntos a buscarla y llegamos tarde a clase.',
      }),
      p('cola-1250', 2, {
        autor: { seudonimo: 'Ancla_7', etapa: 'cachimbo' },
        lugar: 'capilla',
        tipo: 'vivencia',
        titulo: 'El camino corto',
        texto:
          'Leí esa historia y caminé desde el O hasta la Capilla para ver si era tan difícil. No lo es: son un par de minutos. Ahora, cuando alguien pregunta en la cola, ya sé indicarle el camino corto.',
      }),
    ],
  },
  {
    id: 'piso-silencio',
    titulo: 'El piso del silencio',
    partes: [
      p('piso-silencio', 1, {
        autor: { seudonimo: 'Lechuza_azul', etapa: 'veterano' },
        lugar: 'e3',
        tipo: 'vivencia',
        texto:
          'En la Biblioteca aprendí que cada piso tiene su propio ruido: abajo se conversa y arriba solo se escucha pasar páginas. En mi primer ciclo estudiaba abajo y no avanzaba nada. Cuando subí, entendí por qué los de último ciclo desaparecían en época de parciales.',
      }),
      p('piso-silencio', 2, {
        autor: { seudonimo: 'Zorro_de_papel', etapa: 'veterano' },
        lugar: 'j',
        tipo: 'relato',
        titulo: 'El descanso del J',
        texto:
          'Después de dos horas de silencio en la Biblioteca necesité aire y salí hacia el J. En una banca había un pósit pegado: «Descansa cinco minutos y vuelve, el silencio te espera». Respiré, conté hasta trescientos y volví a subir.',
      }),
    ],
  },
  {
    id: 'escaleras-g',
    titulo: 'Las escaleras del G',
    partes: [
      p('escaleras-g', 1, {
        autor: { seudonimo: 'Tiza_roja', etapa: 'veterano' },
        lugar: 'g',
        tipo: 'relato',
        texto:
          'Dicen que si subes las escaleras del G contando los escalones en voz baja, el número nunca te sale igual dos veces. Lo intenté tres veces antes de un examen y me salieron tres números distintos. Aprobé igual. Desde entonces lo hago antes de cada final, por si acaso.',
      }),
      p('escaleras-g', 2, {
        autor: { seudonimo: 'Polilla_9', etapa: 'cachimbo' },
        lugar: 'h',
        tipo: 'relato',
        titulo: 'El número del Auditorio',
        texto:
          'Conté los escalones del G antes de mi primera exposición en el Auditorio. Me salió 7. Al entrar, la única butaca libre era de la fila 7. No sé si fue casualidad, pero esa tarde me fue bien.',
      }),
    ],
  },
  {
    id: 'ventana-i2',
    titulo: 'La ventana del I',
    partes: [
      p('ventana-i2', 1, {
        autor: { seudonimo: 'Nube_gris', etapa: 'veterano' },
        lugar: 'i2',
        tipo: 'vivencia',
        texto:
          'Desde una ventana del pabellón I se ve pasar a medio campus. En primer ciclo me sentaba ahí entre clases para no sentirme solo: ver gente caminando me hacía sentir parte de algo. Un día vi a una chica perderse tres veces buscando el Auditorio.',
      }),
      p('ventana-i2', 2, {
        autor: { seudonimo: 'Lluvia_fina', etapa: 'veterano' },
        lugar: 'h',
        tipo: 'vivencia',
        titulo: 'La que se perdía',
        texto:
          'Yo era la que se perdía. Llegué al Auditorio tarde y sin aire, y un chico que lo había visto todo desde la ventana me había guardado un sitio. Hoy somos amigos y nos reímos de eso cada vez que pasamos por aquí.',
      }),
    ],
  },
  {
    id: 'enchufe-e1',
    titulo: 'El enchufe del E1',
    partes: [
      p('enchufe-e1', 1, {
        autor: { seudonimo: 'Mate_frío', etapa: 'veterano' },
        lugar: 'e1',
        tipo: 'vivencia',
        texto:
          'En el E1 hay un enchufe que todos los veteranos conocen y nadie te dice dónde está. Lo descubrí en sexto ciclo, con el celular al 2 % y un trabajo por entregar. Desde entonces se lo cuento a todo cachimbo que veo buscando dónde cargar su laptop.',
      }),
      p('enchufe-e1', 2, {
        autor: { seudonimo: 'Grillo_08', etapa: 'cachimbo' },
        lugar: 'e3',
        tipo: 'vivencia',
        titulo: 'Batería llena',
        texto:
          'Gracias a ese dato cargué mi laptop en el E1 y llegué con batería a la Biblioteca para terminar mi primer trabajo grupal. Lo entregamos dos minutos antes del cierre. Ahora soy yo quien le pasa el dato a otros.',
      }),
    ],
  },
  {
    id: 'pared-m',
    titulo: 'La pared del M',
    partes: [
      p('pared-m', 1, {
        autor: { seudonimo: 'Zorro_de_papel', etapa: 'veterano' },
        lugar: 'm',
        tipo: 'relato',
        texto:
          'Cerca del M hay una pared donde, según los de último ciclo, cada semestre aparece un dibujo nuevo que nadie vio pintar. El de mi primer ciclo fue un zorro de papel, y por eso elegí este seudónimo. Si pasas por aquí, mira bien: quizá el de este ciclo es para ti.',
      }),
      p('pared-m', 2, {
        autor: { seudonimo: 'Ancla_7', etapa: 'cachimbo' },
        lugar: 'pileta',
        tipo: 'relato',
        titulo: 'Un ancla en el agua',
        texto:
          'Fui a mirar la pared del M y no encontré ningún zorro. Pero en el fondo de la pileta había un ancla dibujada con tiza que el agua no borraba. Ahí elegí mi seudónimo. Todavía no sé si es el mismo truco.',
      }),
    ],
  },
  {
    id: 'paraguas-j',
    titulo: 'El paraguas del J',
    partes: [
      p('paraguas-j', 1, {
        autor: { seudonimo: 'Lluvia_fina', etapa: 'veterano' },
        lugar: 'j',
        tipo: 'vivencia',
        texto:
          'En Lima casi no llueve, pero el día que garuó fuerte yo estaba en el J sin nada con qué taparme. Una chica me prestó su paraguas y se fue corriendo antes de que pudiera devolvérselo. Lo guardé dos ciclos esperando encontrarla.',
      }),
      p('paraguas-j', 2, {
        autor: { seudonimo: 'Polilla_9', etapa: 'cachimbo' },
        lugar: 'e3',
        tipo: 'relato',
        titulo: 'Devuelto',
        texto:
          'Un día de garúa vi un paraguas apoyado en la entrada de la Biblioteca con una nota: «Para quien lo necesite; a mí también me lo prestaron». Lo usé para cruzar el campus y lo dejé en el mismo sitio.',
      }),
    ],
  },
  {
    id: 'pausa-capilla',
    titulo: 'Cinco minutos en la Capilla',
    partes: [
      p('pausa-capilla', 1, {
        autor: { seudonimo: 'Nube_gris', etapa: 'veterano' },
        lugar: 'capilla',
        tipo: 'vivencia',
        texto:
          'En semana de finales entraba a la Capilla cinco minutos solo para estar en silencio. Era el único lugar del campus donde nadie hablaba de notas. Salía más tranquilo y caminaba hacia el Centro Cultural para despejarme antes de volver a estudiar.',
      }),
      p('pausa-capilla', 2, {
        autor: { seudonimo: 'Mate_frío', etapa: 'veterano' },
        lugar: 'l1',
        tipo: 'vivencia',
        titulo: 'La segunda pausa',
        texto:
          'Copié esa ruta en mi peor semana: cinco minutos en la Capilla y después una vuelta por el Centro Cultural, donde ensayaba una banda. Me quedé escuchando una canción entera. Volví a estudiar con otra cara.',
      }),
    ],
  },
  {
    id: 'picnic-parque',
    titulo: 'Picnic de fin de ciclo',
    partes: [
      p('picnic-parque', 1, {
        autor: { seudonimo: 'Café_y_código', etapa: 'veterano' },
        lugar: 'parque',
        tipo: 'vivencia',
        texto:
          'Cada fin de ciclo mi grupo hace un picnic en el Parque Cruz del Sur con lo que sobró de las loncheras. La primera vez éramos tres; el último ciclo llegamos a quince, la mitad cachimbos que se sumaron porque nos vieron reír.',
      }),
      p('picnic-parque', 2, {
        autor: { seudonimo: 'Grillo_08', etapa: 'cachimbo' },
        lugar: 'capilla',
        tipo: 'vivencia',
        titulo: 'Los que se sumaron',
        texto:
          'Yo fui uno de los que se sumaron. Después del picnic caminamos todos hasta la Capilla porque una del grupo quería prender una vela por su abuela. Fue la primera vez que sentí que tenía un grupo en la U.',
      }),
    ],
  },
  {
    id: 'proyector-a2',
    titulo: 'El proyector que no prendía',
    partes: [
      p('proyector-a2', 1, {
        autor: { seudonimo: 'Tiza_roja', etapa: 'veterano' },
        lugar: 'a2',
        tipo: 'vivencia',
        texto:
          'En el A2 di mi primera clase como jefa de práctica y el proyector no prendía. Un cachimbo de la primera fila se levantó, movió un cable y lo arregló. Le dije que tenía un punto extra por salvar la clase, y todos aplaudieron.',
      }),
      p('proyector-a2', 2, {
        autor: { seudonimo: 'Polilla_9', etapa: 'cachimbo' },
        lugar: 'a1',
        tipo: 'vivencia',
        titulo: 'Levantar la mano',
        texto:
          'Leí esto y me acordé de mí en el A1, sin atreverme a decir que el micrófono del profesor no funcionaba. A la semana siguiente sí levanté la mano. No me dieron punto extra, pero el profesor me agradeció delante de todos.',
      }),
    ],
  },
  {
    id: 'consejo-b',
    titulo: 'El consejo del pasillo B',
    partes: [
      p('consejo-b', 1, {
        autor: { seudonimo: 'Zorro_de_papel', etapa: 'veterano' },
        lugar: 'b',
        tipo: 'vivencia',
        texto:
          'En el pasillo del B, en semana de matrícula, siempre hay alguien preguntando qué profesor tomar. Un día respondí yo, con toda la seguridad de un veterano, y le recomendé un curso difícil pero bueno. Ciclos después me lo crucé y me dijo que fue el mejor que llevó.',
      }),
      p('consejo-b', 2, {
        autor: { seudonimo: 'Ancla_7', etapa: 'cachimbo' },
        lugar: 'a1',
        tipo: 'vivencia',
        titulo: 'El consejo',
        texto:
          'A mí me dieron el mismo consejo en el B, y llevé ese curso en el A1. Las primeras semanas lo odié. Al final del ciclo entendí por qué alguien me lo había recomendado con tanta seguridad.',
      }),
    ],
  },
]

/** Ideas para empezar (se insertan en el texto) */
export const IDEAS_INICIO = [
  'La primera vez que vine a este lugar…',
  'Aquí una vez…',
  'Si pasas por aquí, imagina que…',
  'Nadie sabe que en este lugar…',
]

export const IDEAS_CONTINUAR = [
  'La nota me trajo hasta aquí…',
  'Cuando llegué a este lugar…',
  'Lo que nadie contó es que…',
  'Años después, aquí mismo…',
]

/** Seudónimos ya usados por los ecos de ejemplo */
export const SEUDONIMOS_RESERVADOS = [
  'Café_y_código', 'Lechuza_azul', 'Grillo_08', 'Nube_gris', 'Tiza_roja', 'Lluvia_fina',
  'Mate_frío', 'Zorro_de_papel', 'Polilla_9', 'Ancla_7',
]

/** Historia que usa el moderador en cada lugar durante la prueba (tareas T1 a T4 y T6) */
export const HISTORIA_DE_PRUEBA = {
  f2: 'mesa-esquina', o2: 'cola-1250', e3: 'piso-silencio', h: 'ensayo-general',
  jardin: 'banca-martes', pileta: 'monedas-pileta', l1: 'boleto-funcion', a1: 'aula-a1',
  a2: 'proyector-a2', b: 'consejo-b', g: 'escaleras-g', i2: 'ventana-i2', e1: 'enchufe-e1',
  m: 'pared-m', j: 'paraguas-j', capilla: 'pausa-capilla', parque: 'picnic-parque',
}
