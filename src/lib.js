// Utilidades sin estado

export const COLORES_AUTOR = [
  { color: '#186A85', suave: '#DBE4E3' }, // petróleo
  { color: '#2D5FB6', suave: '#DEE3EA' }, // azul
  { color: '#7E47AF', suave: '#EADFE9' }, // violeta
  { color: '#626716', suave: '#E6E4D3' }, // oliva
  { color: '#AA316E', suave: '#F0DCE0' }, // frambuesa
]

const FIJOS = { 'Café_y_código': 0, Lechuza_azul: 1, 'Búho_nocturno': 2, Grillo_08: 3, Nube_gris: 4 }

/** Cada autor tiene siempre el mismo color, así se distinguen las partes de una historia. */
export function colorAutor(seudonimo = '') {
  if (seudonimo in FIJOS) return COLORES_AUTOR[FIJOS[seudonimo]]
  let h = 0
  for (const ch of seudonimo) h = (h * 31 + ch.codePointAt(0)) >>> 0
  return COLORES_AUTOR[h % COLORES_AUTOR.length]
}

/** Distancia en metros entre dos [lat, lng] */
export function distancia(a, b) {
  if (!a || !b) return null
  const R = 6371000
  const rad = (x) => (x * Math.PI) / 180
  const dLat = rad(b[0] - a[0])
  const dLng = rad(b[1] - a[1])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

export const formatoMetros = (m) => (m == null ? '' : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`)
export const minutosAPie = (m) => Math.max(1, Math.round(m / 80))

/** Todas las partes ancladas en un lugar: [{ historia, parte, idx }] */
export function partesEnLugar(historias, lugarId) {
  const out = []
  for (const historia of historias)
    historia.partes.forEach((parte, idx) => {
      if (parte.lugar === lugarId) out.push({ historia, parte, idx })
    })
  return out
}

/** ¿Escaneó un QR hace poco? (para anclar lo que publique) */
export const QR_VIGENCIA_MS = 15 * 60 * 1000
export const qrReciente = (ultimoQR) => (ultimoQR && Date.now() - ultimoQR.t < QR_VIGENCIA_MS ? ultimoQR.lugar : null)

/**
 * Saca el id del lugar de lo que leyó la cámara o escribió el usuario.
 * - Enlace del QR: "...#/lugar/f2?c=F27HGA" (el código debe coincidir)
 * - Código del letrero: "F2-7HGA"
 */
export function resolverLectura(texto, lugares) {
  if (!texto) return null
  const limpiar = (x) => x.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const corto = texto.match(/#\/q\/([A-Za-z0-9-]+)/)
  if (corto) return lugares.find((l) => l.codigo === limpiar(corto[1]))?.id ?? null
  const m = texto.match(/#\/lugar\/([a-z0-9]+)\?(?:.*&)?c=([A-Za-z0-9-]+)/i)
  if (m) {
    const l = lugares.find((x) => x.id === m[1].toLowerCase())
    return l && l.codigo === limpiar(m[2]) ? l.id : null
  }
  const codigo = limpiar(texto)
  return lugares.find((l) => l.codigo === codigo)?.id ?? null
}

/** ¿El usuario ya leyó todas las partes? (las propias cuentan como leídas) */
export const historiaLeida = (h, leidas) => h.partes.every((p) => p.propia || leidas.includes(p.id))
export const partesPorLeer = (h, leidas) => h.partes.filter((p) => !p.propia && !leidas.includes(p.id)).length
/** ¿La historia ya pasa por este lugar? */
export const pasaPor = (h, lugarId) => h.partes.some((p) => p.lugar === lugarId)

export const SEUDONIMO_RE = /^[\p{L}\p{N}_]{3,20}$/u

/** Se puede leer una parte si es tuya, ya la leíste o escaneaste el QR de su punto hace poco. */
export const puedeLeer = (parte, ultimoQR, leidas) =>
  !!parte && (parte.propia || leidas.includes(parte.id) || qrReciente(ultimoQR) === parte.lugar)

/**
 * Dónde se dibuja cada eco alrededor de su punto: en la ubicación exacta donde se escribió
 * (si se guardó) o, si no, repartidos en un anillo de ~14 m alrededor del letrero.
 */
export function posicionesOrbita(lugar, partes) {
  const sinPos = partes.filter((x) => !x.parte.pos)
  return partes.map((x) => {
    if (x.parte.pos) return x.parte.pos
    const i = sinPos.indexOf(x)
    const ang = (2 * Math.PI * i) / Math.max(sinPos.length, 1) - Math.PI / 2
    const m = 14
    return [lugar.coords[0] + (m * Math.sin(ang)) / 111320, lugar.coords[1] + (m * Math.cos(ang)) / 108860]
  })
}

/* Historia que el usuario está siguiendo (sobrevive a abrir el QR con la cámara del celular). */
const CLAVE_SIGUIENDO = 'ecos-siguiendo'
export function guardarSiguiendo(h, parte) {
  try {
    localStorage.setItem(CLAVE_SIGUIENDO, JSON.stringify({ h, parte, t: Date.now() }))
  } catch {
    /* sin almacenamiento: no pasa nada */
  }
}
export function leerSiguiendo() {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE_SIGUIENDO))
    return s && Date.now() - s.t < 2 * 60 * 60 * 1000 ? s : null
  } catch {
    return null
  }
}
export function olvidarSiguiendo() {
  try {
    localStorage.removeItem(CLAVE_SIGUIENDO)
  } catch {
    /* nada */
  }
}
