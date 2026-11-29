import { useNavigate } from 'react-router-dom'
import { useEcos } from './store'
import { historiaLeida, pasaPor, qrReciente } from './lib'

/**
 * Atajos de navegación para publicar.
 * Si el usuario acaba de demostrar que está en un lugar (QR, código o GPS), va directo al formulario;
 * si no, pasa por el mapa para "anclar" el punto.
 */
export function useIrAPublicar() {
  const { ultimoQR, leidas } = useEcos()
  const nav = useNavigate()
  const aqui = qrReciente(ultimoQR)

  const iniciar = (lugarId) => {
    if (lugarId && aqui === lugarId) return nav(`/iniciar/${lugarId}`)
    if (!lugarId && aqui) return nav(`/iniciar/${aqui}`)
    nav(`/anclar?para=iniciar${lugarId ? `&lugar=${lugarId}` : ''}`)
  }

  /** Devuelve false si todavía no puede continuar (le faltan partes por leer). */
  const continuar = (historia) => {
    if (!historiaLeida(historia, leidas)) return false
    if (aqui && !pasaPor(historia, aqui)) nav(`/continuar/${historia.id}/${aqui}`)
    else nav(`/anclar?para=continuar&h=${historia.id}`)
    return true
  }

  return { iniciar, continuar, aqui }
}
