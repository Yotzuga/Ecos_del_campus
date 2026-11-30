// Puntos de eco FIJOS del campus. El equipo pega un letrero (QR + código) en cada uno.
// Los usuarios no crean puntos: anclan sus historias en estos.
//
// Coordenadas tomadas de los edificios en OpenStreetMap. Si alguna no calza,
// ajústala en el campus con la ruta #/calibrar y pega aquí el bloque COORDS que te da.
//
// codigo = 6 caracteres impresos en el letrero, debajo del QR (plan B si falla la cámara).
// El QR lleva el mismo código dentro del enlace (#/lugar/f2?c=F27HGA): sin código no se desbloquea.

// ⬇️ Pega aquí lo que copia la pantalla #/calibrar
export const COORDS = {
  f2: [-12.084253, -76.970856],
  o2: [-12.085489, -76.969945],
  e3: [-12.085395, -76.971954],
  h: [-12.084279, -76.97025],
  jardin: [-12.084884, -76.971553],
  pileta: [-12.085447, -76.971408],
  l1: [-12.08572, -76.97133], // Centro Cultural (pabellón L3; el id interno sigue siendo l1)
  a1: [-12.08435, -76.97283],
  a2: [-12.0847, -76.972946],
  b: [-12.0842, -76.972528],
  g: [-12.084016, -76.970588],
  i2: [-12.084568, -76.970384],
  e1: [-12.085058, -76.972008],
  m: [-12.085079, -76.971108],
  j: [-12.085332, -76.971633],
  capilla: [-12.085858, -76.97084],
  parque: [-12.086463, -76.970213],
}

const L = (id, nombre, pab, codigo, extra = {}) => ({ id, nombre, pab, codigo, coords: COORDS[id], ...extra })

export const LUGARES = [
  L('f2', 'Cafetería', 'F2', 'F27HGA', { etiqueta: 'arriba' }),
  L('o2', 'Cafetería', 'O2', 'O232ZD'),
  L('e3', 'Biblioteca', 'E3', 'E3QYG9'),
  L('h', 'Auditorio', 'H', 'PHN8TZ'),
  L('jardin', 'Jardín central', null, 'JCCHQ4', { etiqueta: 'arriba' }),
  L('pileta', 'Pileta', null, 'PI44XL', { etiqueta: 'arriba' }),
  L('l1', 'Centro Cultural', 'L3', 'L3FXQN'),
  L('a1', null, 'A1', 'A1WK3D'),
  L('a2', null, 'A2', 'A25BKM'),
  L('b', null, 'B', 'PB22SV', { etiqueta: 'arriba' }),
  L('g', null, 'G', 'PGQQT8', { etiqueta: 'arriba' }),
  L('i2', null, 'I2', 'I2ZPDN'),
  L('e1', null, 'E1', 'E1QFEF'),
  L('m', null, 'M', 'PMGZHA'),
  L('j', null, 'J', 'PJ3AU3'),
  L('capilla', 'Capilla', null, 'CAZWLC'),
  L('parque', 'Parque Cruz del Sur', null, 'PCQGPP'),
]

/** Centro aproximado del campus (para saber si el usuario está fuera) */
export const CENTRO_CAMPUS = [-12.0852, -76.9712]
export const RADIO_CAMPUS_M = 600
/** Distancia máxima para desbloquear por GPS */
export const RADIO_PROXIMIDAD_M = 40

const NB = ' '

/** "Cafetería · Pab. F2" · "Pabellón M" · "Pileta" (sin saltos de línea dentro) */
export function nombreLugar(l) {
  if (!l) return ''
  if (!l.nombre) return `Pabellón${NB}${l.pab}`
  return l.pab ? `${l.nombre}${NB}·${NB}Pab.${NB}${l.pab}` : l.nombre
}

/** Etiqueta corta para el mapa: "Cafetería F2" · "Pab. M" */
export function nombreMapa(l) {
  if (!l.nombre) return `Pab.${NB}${l.pab}`
  return l.pab ? `${l.nombre}${NB}${l.pab}` : l.nombre
}

/** "Pab. F2" o el nombre si no tiene pabellón */
export function nombreCorto(l) {
  if (!l) return ''
  return l.pab ? `Pab.${NB}${l.pab}` : l.nombre
}

/** "F2-7HGA" para mostrar el código impreso */
export function codigoVisible(l) {
  return `${l.codigo.slice(0, 2)}-${l.codigo.slice(2)}`
}
