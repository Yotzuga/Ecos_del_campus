// Ecos de ejemplo para que ningún lugar esté vacío al lanzar la app.
// Son historias ficticias o vivencias de ejemplo (no son testimonios reales).
// Cada historia es una cadena de partes; cada parte está anclada a un lugar.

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
export const SEUDONIMOS_RESERVADOS = ['Café_y_código', 'Lechuza_azul', 'Grillo_08', 'Nube_gris']
