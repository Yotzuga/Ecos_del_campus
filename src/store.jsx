import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { HISTORIAS_SEMILLA } from './data/historias'
import { LUGARES } from './data/lugares'
import {
  borrarSesion,
  cerrarSesion,
  crearContinuacion,
  crearHistoria,
  crearPerfil,
  entrarConGoogle,
  escucharEcos,
  escucharSesion,
  leerPerfil,
  guardarLeidas,
  borrarParte,
} from './firebase'

// En el celular: perfil, progreso de lectura, lugares desbloqueados, borradores y ajustes de prueba.
// En Firebase (compartido): historias y partes que escriben los usuarios.
const CLAVE = 'ecos-del-campus:v2'

const INICIAL = {
  cuenta: null, // uid de Google dueño del progreso guardado en este celular
  perfil: null, // { seudonimo, etapa } (copia del perfil guardado en Firebase)
  desbloqueados: [], // lugares desbloqueados (QR, código o GPS)
  leidas: [], // ids de partes leídas
  ultimoQR: null, // { lugar, t } última verificación de presencia
  coords: {}, // ajustes hechos en #/calibrar
  sim: { activo: false, pos: null }, // ubicación simulada (modo de prueba)
  borradores: {}, // textos guardados si falla la publicación
  ayudaVista: false,
  tamLetra: 17, // tamaño del texto de los ecos (ajustable)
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
  const [usuario, setUsuario] = useState(undefined) // undefined = cargando · null = sin sesión
  const [perfilListo, setPerfilListo] = useState(false)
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

  // Sesión de Google → perfil guardado en Firebase
  useEffect(
    () =>
      escucharSesion(async (u) => {
        setUsuario(u)
        if (!u) {
          setEstado((s) => (s.perfil ? { ...s, perfil: null } : s))
          setPerfilListo(true)
          return
        }
        setPerfilListo(false)
        let perfil = null
        let leidasNube = []
        try {
          const r = await leerPerfil(u.uid)
          perfil = r?.perfil ?? null
          leidasNube = r?.leidas ?? []
        } catch {
          perfil = estadoRef.current.cuenta === u.uid ? estadoRef.current.perfil : null // sin señal: usa la copia local
        }
        const unir = (a, b) => [...new Set([...a, ...b])]
        setEstado((s) =>
          s.cuenta === u.uid
            ? { ...s, perfil, leidas: unir(s.leidas, leidasNube) }
            : // otra cuenta: su propio progreso (el que guardó en la nube)
              { ...INICIAL, coords: s.coords, sim: s.sim, ayudaVista: s.ayudaVista, tamLetra: s.tamLetra, cuenta: u.uid, perfil, leidas: leidasNube },
        )
        // lo leído en este celular antes de registrarse también se guarda en la cuenta
        if (perfil && estadoRef.current.cuenta === u.uid) guardarLeidas(estadoRef.current.leidas)
        setPerfilListo(true)
      }),
    [],
  )
  const uid = usuario?.uid ?? null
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
    await crearPerfil(perfil)
    setEstado((s) => ({ ...s, perfil }))
  }, [])

  const salir = useCallback(async () => {
    await cerrarSesion()
    setEstado((s) => ({ ...INICIAL, coords: s.coords, sim: s.sim, ayudaVista: s.ayudaVista, tamLetra: s.tamLetra }))
  }, [])

  const desbloquear = useCallback(
    (lugar) =>
      setEstado((s) => ({ ...s, desbloqueados: agregar(s.desbloqueados, lugar), ultimoQR: { lugar, t: Date.now() } })),
    [],
  )

  const marcarLeida = useCallback((parteId) => {
    if (estadoRef.current.leidas.includes(parteId)) return
    setEstado((s) => (s.leidas.includes(parteId) ? s : { ...s, leidas: [...s.leidas, parteId] }))
    if (estadoRef.current.perfil) guardarLeidas([parteId])
  }, [])

  const eliminarParte = useCallback(async (historia, parte) => {
    const esNueva = !!historia.autor // las historias de ejemplo no tienen autor en la nube
    await borrarParte({ parteId: parte.id, historiaId: historia.id, borrarHistoria: esNueva && historia.partes.length === 1 })
  }, [])

  const cambiarLetra = useCallback(
    (d) => setEstado((s) => ({ ...s, tamLetra: Math.min(24, Math.max(14, (s.tamLetra ?? 17) + d)) })),
    [],
  )

  const publicarHistoria = useCallback(async ({ lugar, titulo, texto, tipo, pos }) => {
    const { perfil } = estadoRef.current
    const r = await crearHistoria({ titulo, texto, tipo, lugar, pos, autor: { seudonimo: perfil.seudonimo, etapa: perfil.etapa } })
    setEstado((s) => ({ ...s, leidas: agregar(s.leidas, r.parteId) }))
    return r.historiaId
  }, [])

  const continuarHistoria = useCallback(async (historia, { lugar, texto, tipo, titulo, pos }) => {
    const { perfil } = estadoRef.current
    const parteId = await crearContinuacion({
      historiaId: historia.id,
      n: historia.partes.length + 1,
      titulo,
      texto,
      tipo,
      lugar,
      pos,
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
      // La ubicación simulada se apaga: el siguiente participante usa el GPS real
      setEstado({ ...INICIAL, coords, sim: { activo: false, pos: sim.pos } })
      setPerfilListo(true)
    }
  }, [])

  const valor = {
    ...estado,
    uid,
    usuario,
    cargandoSesion: usuario === undefined || (!!usuario && !perfilListo),
    entrarConGoogle,
    salir,
    estadoNube: nube.estado,
    historias,
    lugares,
    registrar,
    desbloquear,
    marcarLeida,
    eliminarParte,
    cambiarLetra,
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
