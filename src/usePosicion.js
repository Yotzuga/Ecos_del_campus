import { useCallback, useEffect, useRef, useState } from 'react'
import { useEcos } from './store'
import { distancia } from './lib'
import { CENTRO_CAMPUS, RADIO_CAMPUS_M } from './data/lugares'

/** Ubicación en vivo del celular (GPS). Necesita HTTPS (GitHub Pages lo tiene). */
export function usePosicion(activo = true) {
  const [pos, setPos] = useState(null)
  const [error, setError] = useState(null)
  const watch = useRef(null)

  const iniciar = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Tu navegador no permite usar la ubicación.')
      return
    }
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
    watch.current = navigator.geolocation.watchPosition(
      (p) => {
        setPos([p.coords.latitude, p.coords.longitude])
        setError(null)
      },
      (e) => setError(e.code === 1 ? 'Activa el permiso de ubicación para ver dónde estás.' : 'No pudimos obtener tu ubicación.'),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    )
  }, [])

  useEffect(() => {
    if (activo) iniciar()
    return () => {
      if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
    }
  }, [activo, iniciar])

  return { pos, error, reintentar: iniciar }
}

/**
 * Ubicación que usa la app: la real (GPS) o la simulada del modo de prueba.
 * fuera = true si está lejos del campus (no mostramos distancias).
 */

export function useUbicacion() {
  const { sim } = useEcos()
  const real = usePosicion(!sim.activo)
  const base = sim.activo ? { pos: sim.pos, error: null, simulada: true, reintentar: () => {} } : { ...real, simulada: false }
  const fuera = !!base.pos && distancia(base.pos, CENTRO_CAMPUS) > RADIO_CAMPUS_M
  return { ...base, fuera }
}
