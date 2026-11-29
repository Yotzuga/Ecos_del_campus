// Lugares del campus con su pabellón real (letras del mapa de la U).
// Coordenadas tomadas de los edificios en OpenStreetMap. Si alguna no calza,
// ajústala en el campus con la ruta #/calibrar
// y pega aquí el resultado que te muestra esa pantalla.
//
// codigo = código corto que va impreso debajo de cada QR (plan B si la cámara falla).

// ⬇️ Pega aquí lo que copia la pantalla #/calibrar
export const COORDS = {
  f2: [-12.084253, -76.970856],
  o2: [-12.085489, -76.969945],
  e3: [-12.085395, -76.971954],
  h: [-12.084279, -76.97025],
  jardin: [-12.084884, -76.971553],
  pileta: [-12.085447, -76.971408],
  l1: [-12.085689, -76.971204],
}

export const LUGARES = [
  { id: 'f2', nombre: 'Cafetería', pab: 'F2', codigo: 'F2CAFE', coords: COORDS.f2, etiqueta: 'arriba' },
  { id: 'o2', nombre: 'Cafetería', pab: 'O2', codigo: 'O2CAFE', coords: COORDS.o2 },
  { id: 'e3', nombre: 'Biblioteca', pab: 'E3', codigo: 'E3BIBL', coords: COORDS.e3 },
  { id: 'h', nombre: 'Auditorio', pab: 'H', codigo: 'PHAUDI', coords: COORDS.h },
  { id: 'jardin', nombre: 'Jardín central', pab: null, codigo: 'JCJARD', coords: COORDS.jardin, etiqueta: 'arriba' },
  { id: 'pileta', nombre: 'Pileta', pab: null, codigo: 'ZEPILE', coords: COORDS.pileta, etiqueta: 'arriba' },
  { id: 'l1', nombre: 'Centro Cultural', pab: 'L1', codigo: 'L1CULT', coords: COORDS.l1 },
]

const NB = ' '

/** "Cafetería · Pab. F2" (sin saltos de línea dentro) */
export function nombreLugar(l) {
  if (!l) return ''
  return l.pab ? `${l.nombre}${NB}·${NB}Pab.${NB}${l.pab}` : l.nombre
}

/** Etiqueta corta para el mapa: "Cafetería F2" */
export function nombreMapa(l) {
  return l.pab ? `${l.nombre}${NB}${l.pab}` : l.nombre
}

/** "Pab. F2" o el nombre si no tiene pabellón */
export function nombreCorto(l) {
  if (!l) return ''
  return l.pab ? `Pab.${NB}${l.pab}` : l.nombre
}

/** "F2-CAFE" para mostrar el código impreso */
export function codigoVisible(l) {
  return `${l.codigo.slice(0, 2)}-${l.codigo.slice(2)}`
}
