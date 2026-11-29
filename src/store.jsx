import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { HISTORIAS_SEMILLA } from './data/historias'
import { LUGARES } from './data/lugares'
import { borrarSesion, crearContinuacion, crearHistoria, escucharEcos, escucharSesion, reservarSeudonimo } from './firebase'

// En el celular: perfil, progreso de lectura, lugares desbloqueados, borradores y ajustes de prueba.
// En Firebase (compartido): historias y partes que escriben los usuarios.
const CLAVE = 'ecos-del-campus:v2'

const INICIAL = {
  perfil: null, // { seudonimo, etapa }
  desbloqueados: [], // lugares desbloqueados (QR, código o GPS)
  leidas: [], // ids de partes leídas
  ultimoQR: null, // { lugar, t } última verificación de presencia
  coords: {}, // ajustes hechos en #/calibrar
  sim: { activo: false, pos: null }, // ubicación simulada (modo de prueba)
  borradores: {}, // textos guardados si falla la publicación
  ayudaVista: false,
}

function cargar() {
  try {
    return { ...INICIAL, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }
  } catch {
    return INICIAL
  }
}

const Ctx = createContext(null)
const agregar = (lista, x) => (lista.includes(x) ? lista : [...lista, x])

export function EcosProvider({ children }) {
  const [estado, setEstado] = useState(cargar)
  const [uid, setUid] = useState(null)
  const [nube, setNube] = useState({ historias: [], partes: [], estado: 'cargando' })
  const estadoRef = useRef(estado)
  estadoRef.current = estado

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado))
    } catch {
      /* modo privado */
    }
  }, [estado])

  useEffect(() => escucharSesion(setUid), [])
  useEffect(
    () =>
      escucharEcos(
        ({ historias, partes }) => setNube({ historias, partes, estado: 'ok' }),
        () => setNube((n) => ({ ...n, estado: 'error' })),
      ),
    [],
  )

  // Historias = ejemplos del código + historias de Firebase, con sus partes en orden
  const historias = useMemo(() => {
    const deNube = (p) => ({ ...p, propia: !!uid && p.autor?.uid === uid })
    const porHistoria = {}
    for (const p of nube.partes) (porHistoria[p.historiaId] ??= []).push(deNube(p))
    for (const k in porHistoria) porHistoria[k].sort((a, b) => a.n - b.n)

    const semillas = HISTORIAS_SEMILLA.map((h) => ({
      ...h,
      partes: [...h.partes.map((p, i) => ({ ...p, historiaId: h.id, n: i + 1 })), ...(porHistoria[h.id] ?? []).filter((p) => p.n > h.partes.length)],
    }))
    const nuevas = nube.historias
      .map((h) => ({ id: h.id, titulo: h.titulo, autor: h.autor, partes: porHistoria[h.id] ?? [] }))
      .filter((h) => h.partes.length > 0)
      .sort((a, b) => (b.partes[0]?.creada?.seconds ?? 9e9) - (a.partes[0]?.creada?.seconds ?? 9e9))
    return [...nuevas, ...semillas]
  }, [nube, uid])

  const lugares = useMemo(
    () => LUGARES.map((l) => (estado.coords[l.id] ? { ...l, coords: estado.coords[l.id] } : l)),
    [estado.coords],
  )

  const registrar = useCallback(async (perfil) => {
    await reservarSeudonimo(perfil.seudonimo)
    setEstado((s) => ({ ...s, perfil }))
  }, [])

  const desbloquear = useCallback(
    (lugar) =>
      setEstado((s) => ({ ...s, desbloqueados: agregar(s.desbloqueados, lugar), ultimoQR: { lugar, t: Date.now() } })),
    [],
  )

  const marcarLeida = useCallback(
    (parteId) => setEstado((s) => (s.leidas.includes(parteId) ? s : { ...s, leidas: [...s.leidas, parteId] })),
    [],
  )

  const publicarHistoria = useCallback(async ({ lugar, titulo, texto, tipo }) => {
    const { perfil } = estadoRef.current
    const r = await crearHistoria({ titulo, texto, tipo, lugar, autor: { seudonimo: perfil.seudonimo, etapa: perfil.etapa } })
    setEstado((s) => ({ ...s, leidas: agregar(s.leidas, r.parteId) }))
    return r.historiaId
  }, [])

  const continuarHistoria = useCallback(async (historia, { lugar, texto, tipo, titulo }) => {
    const { perfil } = estadoRef.current
    const parteId = await crearContinuacion({
      historiaId: historia.id,
      n: historia.partes.length + 1,
      titulo,
      texto,
      tipo,
      lugar,
      autor: { seudonimo: perfil.seudonimo, etapa: perfil.etapa },
    })
    setEstado((s) => ({ ...s, leidas: agregar(s.leidas, parteId) }))
    return parteId
  }, [])

  const guardarBorrador = useCallback(
    (clave, datos) =>
      setEstado((s) => {
        const b = { ...s.borradores }
        if (datos) b[clave] = datos
        else delete b[clave]
        return { ...s, borradores: b }
      }),
    [],
  )

  const fijarCoords = useCallback((lugar, coords) => setEstado((s) => ({ ...s, coords: { ...s.coords, [lugar]: coords } })), [])
  const limpiarCoords = useCallback(() => setEstado((s) => ({ ...s, coords: {} })), [])

  const simular = useCallback((activo) => setEstado((s) => ({ ...s, sim: { ...s.sim, activo } })), [])
  const moverSimulacion = useCallback((pos) => setEstado((s) => ({ ...s, sim: { activo: true, pos } })), [])
  const marcarAyuda = useCallback(() => setEstado((s) => ({ ...s, ayudaVista: true })), [])

  /** Modo de prueba: deja el celular limpio para el siguiente participante. */
  const reiniciar = useCallback(async ({ borrarEcos = true } = {}) => {
    const { perfil, coords, sim } = estadoRef.current
    try {
      await borrarSesion({ seudonimo: perfil?.seudonimo, borrarEcos })
    } catch (e) {
      console.error('No se pudo borrar todo en la nube', e)
    } finally {
      setEstado({ ...INICIAL, coords, sim })
    }
  }, [])

  const valor = {
    ...estado,
    uid,
    estadoNube: nube.estado,
    historias,
    lugares,
    registrar,
    desbloquear,
    marcarLeida,
    publicarHistoria,
    continuarHistoria,
    guardarBorrador,
    fijarCoords,
    limpiarCoords,
    simular,
    moverSimulacion,
    marcarAyuda,
    reiniciar,
  }
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export const useEcos = () => useContext(Ctx)
