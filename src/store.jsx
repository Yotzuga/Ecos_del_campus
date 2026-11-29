import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { HISTORIAS_SEMILLA } from './data/historias'
import { LUGARES } from './data/lugares'

// Todo vive en este celular (localStorage). No hay servidor.
const CLAVE = 'ecos-del-campus:v1'

const INICIAL = {
  perfil: null, // { seudonimo, etapa: 'cachimbo' | 'veterano' }
  desbloqueados: [], // ids de lugares cuyo QR se escaneó
  leidas: [], // ids de partes leídas
  ultimoQR: null, // { lugar, t }
  nuevas: [], // historias iniciadas por el usuario
  continuaciones: [], // { historiaId, parte }
  coords: {}, // ajustes de coordenadas hechos en #/calibrar
}

function cargar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) || '{}')
    return { ...INICIAL, ...guardado }
  } catch {
    return INICIAL
  }
}

const Ctx = createContext(null)

const agregar = (lista, x) => (lista.includes(x) ? lista : [...lista, x])

export function EcosProvider({ children }) {
  const [estado, setEstado] = useState(cargar)

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado))
    } catch {
      /* modo privado: seguimos en memoria */
    }
  }, [estado])

  const historias = useMemo(() => {
    const base = [...HISTORIAS_SEMILLA, ...estado.nuevas].map((h) => ({ ...h, partes: [...h.partes] }))
    for (const c of estado.continuaciones) {
      const h = base.find((x) => x.id === c.historiaId)
      if (h) h.partes.push(c.parte)
    }
    return base
  }, [estado.nuevas, estado.continuaciones])

  const lugares = useMemo(
    () => LUGARES.map((l) => (estado.coords[l.id] ? { ...l, coords: estado.coords[l.id] } : l)),
    [estado.coords],
  )

  const registrar = useCallback((perfil) => setEstado((s) => ({ ...s, perfil })), [])

  const desbloquear = useCallback(
    (lugar) =>
      setEstado((s) => ({
        ...s,
        desbloqueados: agregar(s.desbloqueados, lugar),
        ultimoQR: { lugar, t: Date.now() },
      })),
    [],
  )

  const marcarLeida = useCallback(
    (parteId) => setEstado((s) => (s.leidas.includes(parteId) ? s : { ...s, leidas: [...s.leidas, parteId] })),
    [],
  )

  const publicarHistoria = useCallback(({ lugar, titulo, texto, tipo }) => {
    const id = `u${Date.now().toString(36)}`
    setEstado((s) => {
      const parte = {
        id: `${id}-p1`,
        fecha: new Date().toISOString(),
        autor: { ...s.perfil },
        lugar,
        tipo,
        texto,
        propia: true,
      }
      return {
        ...s,
        nuevas: [...s.nuevas, { id, titulo, propia: true, partes: [parte] }],
        leidas: agregar(s.leidas, parte.id),
        desbloqueados: agregar(s.desbloqueados, lugar),
      }
    })
    return id
  }, [])

  const continuarHistoria = useCallback((historiaId, { lugar, texto, tipo }) => {
    const parteId = `c${Date.now().toString(36)}`
    setEstado((s) => {
      const parte = {
        id: parteId,
        fecha: new Date().toISOString(),
        autor: { ...s.perfil },
        lugar,
        tipo,
        texto,
        propia: true,
      }
      return {
        ...s,
        continuaciones: [...s.continuaciones, { historiaId, parte }],
        leidas: agregar(s.leidas, parteId),
        desbloqueados: agregar(s.desbloqueados, lugar),
      }
    })
    return parteId
  }, [])

  const fijarCoords = useCallback(
    (lugar, coords) => setEstado((s) => ({ ...s, coords: { ...s.coords, [lugar]: coords } })),
    [],
  )
  const limpiarCoords = useCallback(() => setEstado((s) => ({ ...s, coords: {} })), [])

  /** Borra todo menos los ajustes de coordenadas (sirven para todas las pruebas). */
  const reiniciar = useCallback(() => setEstado((s) => ({ ...INICIAL, coords: s.coords })), [])

  const valor = {
    ...estado,
    historias,
    lugares,
    registrar,
    desbloquear,
    marcarLeida,
    publicarHistoria,
    continuarHistoria,
    fijarCoords,
    limpiarCoords,
    reiniciar,
  }
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export const useEcos = () => useContext(Ctx)
