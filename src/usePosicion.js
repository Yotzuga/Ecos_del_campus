import { useCallback, useEffect, useRef, useState } from 'react'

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
