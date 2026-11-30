import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { nombreLugar, nombreMapa } from '../data/lugares'

// Mapa real con Leaflet + teselas públicas de OpenStreetMap (sin clave).
const TESELAS = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const CREDITO = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

const SVG = {
  eco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>',
  leido: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  candado: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>',
  bandera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4"/><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1"/></svg>',
}

function iconoLugar(l, estado, { seleccionado, etiqueta, numero, insignia }) {
  const icono =
    numero != null
      ? `<b>${numero}</b>`
      : estado === 'siguiente'
        ? SVG.bandera
        : estado === 'leido'
          ? SVG.leido
          : estado === 'vacio'
            ? SVG.mas
            : SVG.eco
  const halo = estado === 'nuevo' || estado === 'siguiente' ? '<span class="pin-halo"></span>' : ''
  return L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<div class="pin pin--${estado}${seleccionado ? ' pin--sel' : ''}${l.etiqueta === 'arriba' ? ' pin--arriba' : ''}">${halo}<span class="pin-punto">${icono}</span>${insignia ? `<span class="pin-insignia" aria-label="${insignia} ecos nuevos">${insignia}</span>` : ''}<span class="pin-etiqueta">${etiqueta ?? nombreMapa(l)}</span></div>`,
  })
}

const iconoTu = (sim) =>
  L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="pin-tu${sim ? ' pin-tu--sim' : ''}"><span>Tú</span></div>` })

/**
 * props:
 *  lugares, estadoDe(l) -> 'nuevo' | 'leido' | 'siguiente' | 'tenue'
 *  seleccionado, onSelect(id), etiquetaDe(l)
 *  pos [lat,lng] del usuario, linea [[lat,lng],[lat,lng]] punteada
 *  arrastrable + onArrastrar(id, [lat,lng]) (para calibrar)
 *  encuadre: lista de [lat,lng] para encuadrar
 */
export default function CampusMap({
  lugares,
  estadoDe = () => 'nuevo',
  seleccionado,
  onSelect,
  etiquetaDe,
  numeroDe,
  insigniaDe, // número de ecos sin leer en el punto
  pos,
  posSimulada = false,
  onMapClick,
  linea,
  arrastrable = false,
  onArrastrar,
  encuadre,
  orbita, // [{ id, coords, color, bloqueado, activo }] ecos alrededor del punto elegido
  onOrbitaClick,
  zona, // { coords, radio } círculo alrededor del letrero
  margenAbajo = 480, // espacio que tapa la hoja inferior
  className = '',
  centrarEn,
}) {
  const divRef = useRef(null)
  const mapRef = useRef(null)
  const capaLugares = useRef(null)
  const capaTu = useRef(null)
  const capaLinea = useRef(null)
  const capaOrbita = useRef(null)

  // Crear el mapa una sola vez
  useEffect(() => {
    const map = L.map(divRef.current, {
      zoomControl: false,
      attributionControl: true,
      maxZoom: 20,
      minZoom: 15,
      zoomSnap: 0.25,
    })
    L.tileLayer(TESELAS, { attribution: CREDITO, maxZoom: 20, maxNativeZoom: 19 }).addTo(map)
    map.attributionControl.setPrefix(false)
    const b = L.latLngBounds(lugares.map((l) => l.coords))
    map.fitBounds(b, { paddingTopLeft: [16, 70], paddingBottomRight: [16, 150], maxZoom: 19 })
    map.setMaxBounds(b.pad(2.5))
    capaLugares.current = L.layerGroup().addTo(map)
    capaTu.current = L.layerGroup().addTo(map)
    capaLinea.current = L.layerGroup().addTo(map)
    capaOrbita.current = L.layerGroup().addTo(map)
    mapRef.current = map
    // Las etiquetas solo se ven de cerca (con 16 puntos se tapan entre sí)
    const etiquetas = () => divRef.current?.classList.toggle('zoom-lejos', map.getZoom() < 17.75)
    map.on('zoomend', etiquetas)
    etiquetas()
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(divRef.current)
    return () => {
      ro.disconnect()
      try {
        map.stop()
        map.off()
        map.remove()
      } catch {
        /* el mapa se cerró a mitad de una animación */
      }
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Pines de lugares
  useEffect(() => {
    const capa = capaLugares.current
    if (!capa) return
    capa.clearLayers()
    for (const l of lugares) {
      const estado = estadoDe(l)
      const m = L.marker(l.coords, {
        icon: iconoLugar(l, estado, { seleccionado: seleccionado === l.id, etiqueta: etiquetaDe?.(l), numero: numeroDe?.(l), insignia: insigniaDe?.(l) }),
        draggable: arrastrable,
        keyboard: true,
        title: nombreLugar(l).replace(/ /g, ' '),
        zIndexOffset: estado === 'siguiente' || seleccionado === l.id ? 1000 : 0,
      })
      if (onSelect) m.on('click', () => onSelect(l.id))
      if (arrastrable && onArrastrar)
        m.on('dragend', () => {
          const { lat, lng } = m.getLatLng()
          onArrastrar(l.id, [+lat.toFixed(6), +lng.toFixed(6)])
        })
      m.addTo(capa)
    }
  }, [lugares, estadoDe, seleccionado, onSelect, etiquetaDe, numeroDe, insigniaDe, arrastrable, onArrastrar])

  // Toques en el mapa (para mover la ubicación simulada)
  useEffect(() => {
    const map = mapRef.current
    if (!map || !onMapClick) return
    const h = (e) => onMapClick([+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)])
    map.on('click', h)
    return () => {
      map.off('click', h)
    }
  }, [onMapClick])

  // "Tú"
  useEffect(() => {
    const capa = capaTu.current
    if (!capa) return
    capa.clearLayers()
    if (pos) L.marker(pos, { icon: iconoTu(posSimulada), interactive: false, zIndexOffset: 2000 }).addTo(capa)
  }, [pos, posSimulada])

  // Línea punteada (siguiente lugar o "cómo llegar")
  useEffect(() => {
    const capa = capaLinea.current
    if (!capa) return
    capa.clearLayers()
    const puntos = (linea ?? []).filter(Boolean)
    if (puntos.length >= 2) L.polyline(puntos, { color: '#9A5B12', weight: 4, dashArray: '2 10', lineCap: 'round' }).addTo(capa)
  }, [JSON.stringify(linea ?? null)])

  // Órbita: ecos alrededor del punto elegido + zona del letrero
  useEffect(() => {
    const capa = capaOrbita.current
    if (!capa) return
    capa.clearLayers()
    if (zona)
      L.circle(zona.coords, { radius: zona.radio, color: '#9A5B12', weight: 1.5, dashArray: '4 6', fillColor: '#E3A33B', fillOpacity: 0.08, interactive: false }).addTo(capa)
    for (const e of orbita ?? []) {
      if (zona) L.polyline([zona.coords, e.coords], { color: e.color, weight: 1.5, opacity: 0.5, interactive: false }).addTo(capa)
      const m = L.marker(e.coords, {
        icon: L.divIcon({
          className: '',
          iconSize: [0, 0],
          html: `<div class="eco-orbita${e.activo ? ' eco-orbita--activo' : ''}" style="--c:${e.color}">${e.bloqueado ? SVG.candado : ''}</div>`,
        }),
        zIndexOffset: 1500,
      })
      if (onOrbitaClick) m.on('click', () => onOrbitaClick(e.id))
      m.addTo(capa)
    }
  }, [JSON.stringify(orbita ?? null), JSON.stringify(zona ?? null), onOrbitaClick])

  // Encuadrar puntos
  const claveEncuadre = encuadre ? JSON.stringify(encuadre) : ''
  useEffect(() => {
    const map = mapRef.current
    const pts = (encuadre ?? []).filter(Boolean)
    if (!map || !pts.length) return
    if (pts.length === 1) map.setView(pts[0], Math.max(map.getZoom(), 18), { animate: false }) // un solo punto
    else map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [90, 90], paddingBottomRight: [90, margenAbajo], maxZoom: 19, animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveEncuadre])

  useEffect(() => {
    if (centrarEn && mapRef.current) mapRef.current.setView(centrarEn.coords, Math.max(mapRef.current.getZoom(), 18))
  }, [centrarEn])

  return <div ref={divRef} className={`h-full w-full ${className}`} role="application" aria-label="Mapa del campus" />
}
