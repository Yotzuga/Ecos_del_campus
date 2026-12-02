import { useCallback, useEffect, useRef, useState } from 'react'
import { useEcos } from './store'
import { distancia } from './lib'
import { CENTRO_CAMPUS, RADIO_CAMPUS_M } from './data/lugares'

// iPhone/iPad (los iPad nuevos se presentan como Mac con pantalla táctil)
const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
export const ES_IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
// Navegadores dentro de otras apps (Instagram, Facebook, TikTok…) suelen bloquear la ubicación
const EN_APP = /Instagram|FBAN|FBAV|TikTok|musical_ly|Line\//.test(ua)

/** Si el GPS da un margen mayor a esto, la ubicación es aproximada (en iPhone: "Ubicación exacta" apagada) */
const PRECISION_MAX_M = 300

const MENSAJES = {
  permiso: EN_APP
    ? 'Este navegador no permite la ubicación. Abre el enlace en Safari o Chrome (menú ··· → Abrir en el navegador).'
    : ES_IOS
      ? 'Activa la ubicación: Ajustes → Privacidad y seguridad → Localización → actívala y en «Sitios web de Safari» elige «Al usarse la app» con «Ubicación exacta». Luego recarga la página.'
      : 'Activa el permiso de ubicación del navegador (candado junto a la dirección) y recarga la página.',
  aproximada: ES_IOS
    ? 'Tu ubicación es aproximada. Activa «Ubicación exacta»: Ajustes → Privacidad y seguridad → Localización → Sitios web de Safari.'
    : 'Tu ubicación es aproximada. Activa la ubicación precisa del celular.',
  tiempo: 'Buscando tu ubicación… Si tarda, sal a un lugar abierto.',
  nodisponible: 'No pudimos obtener tu ubicación. Revisa que la ubicación del celular esté encendida.',
  sinsoporte: 'Tu navegador no permite usar la ubicación.',
}

/** Ubicación en vivo del celular (GPS). Necesita HTTPS (GitHub Pages lo tiene). */
export function usePosicion(activo = true) {
  const [pos, setPos] = useState(null)
  const [error, setError] = useState(null)
  const [aproximada, setAproximada] = useState(false)
  const watch = useRef(null)
  const tienePos = useRef(false)

  const iniciar = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError(MENSAJES.sinsoporte)
      return
    }
    const ok = (p) => {
      tienePos.current = true
      setPos([p.coords.latitude, p.coords.longitude])
      const aprox = p.coords.accuracy > PRECISION_MAX_M
      setAproximada(aprox)
      setError(aprox ? MENSAJES.aproximada : null)
    }
    const fallo = (e) => {
      if (e.code === 1) setError(MENSAJES.permiso)
      // En iPhone el primer dato preciso puede tardar: si ya hay una posición, no molestamos
      else if (!tienePos.current) setError(e.code === 3 ? MENSAJES.tiempo : MENSAJES.nodisponible)
    }
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
    // 1) Un primer dato rápido (aunque sea poco preciso) para no dejar el mapa vacío
    navigator.geolocation.getCurrentPosition(
      (p) => { if (!tienePos.current) ok(p) },
      fallo,
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 },
    )
    // 2) Seguimiento preciso
    watch.current = navigator.geolocation.watchPosition(ok, fallo, {
      enableHighAccuracy: true,
      maximumAge: 10000,
      timeout: 30000,
    })
  }, [])

  useEffect(() => {
    if (activo) iniciar()
    return () => {
      if (watch.current != null) navigator.geolocation.clearWatch(watch.current)
    }
  }, [activo, iniciar])

  return { pos, error, aproximada, reintentar: iniciar }
}

/**
 * Ubicación que usa la app: la real (GPS) o la simulada del modo de prueba.
 * fuera = true si está lejos del campus (no mostramos distancias).
 * Con ubicación aproximada no decimos "fuera del campus": el error puede ser de kilómetros.
 */
export function useUbicacion() {
  const { sim } = useEcos()
  const real = usePosicion(!sim.activo)
  const base = sim.activo
    ? { pos: sim.pos, error: null, aproximada: false, simulada: true, reintentar: () => {} }
    : { ...real, simulada: false }
  const fuera = !!base.pos && !base.aproximada && distancia(base.pos, CENTRO_CAMPUS) > RADIO_CAMPUS_M
  return { ...base, fuera }
}
