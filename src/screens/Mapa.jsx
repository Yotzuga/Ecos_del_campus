import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  CircleCheck,
  FlaskConical,
  Keyboard,
  LocateFixed,
  Lock,
  LogOut,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  PenLine,
  Route,
  ScanLine,
  X,
} from 'lucide-react'
import { useEcos } from '../store'
import CampusMap from '../components/CampusMap'
import { Avatar, BottomNav, Boton, Cadena, EtapaTag, Modal, TipoTag } from '../components/ui'
import { colorAutor, distancia, formatoMetros, minutosAPie, partesEnLugar, posicionesOrbita, puedeLeer, qrReciente, guardarSiguiendo, leerSiguiendo, olvidarSiguiendo } from '../lib'
import { nombreLugar, nombreMapa, RADIO_PROXIMIDAD_M } from '../data/lugares'
import { useUbicacion } from '../usePosicion'
import { useIrAPublicar } from '../navegacion'

export default function Mapa() {
  const {
    lugares,
    historias,
    leidas,
    ultimoQR,
    sim,
    simular,
    moverSimulacion,
    ayudaVista,
    marcarAyuda,
    perfil,
    usuario,
    salir,
  } = useEcos()
  const [verPerfil, setVerPerfil] = useState(false)
  const nav = useNavigate()
  const ir = useIrAPublicar()
  const [params, setParams] = useSearchParams()
  const { pos, error: errorPos, reintentar, simulada, fuera } = useUbicacion()

  const sel = params.get('lugar')
  const [ecoSel, setEcoSel] = useState(null)
  const [comoLlegar, setComoLlegar] = useState(false)
  const [centrar, setCentrar] = useState(null)

  // Modo "siguiente lugar" (después de leer una parte)
  const sigH = historias.find((h) => h.id === params.get('siguiente'))
  const sigIdx = Number(params.get('parte'))
  const siguiente = sigH && sigH.partes[sigIdx] ? { historia: sigH, idx: sigIdx, parte: sigH.partes[sigIdx] } : null
  const lugarSig = siguiente && lugares.find((l) => l.id === siguiente.parte.lugar)
  const lugarPrev = siguiente && lugares.find((l) => l.id === siguiente.historia.partes[sigIdx - 1]?.lugar)
  useEffect(() => {
    if (siguiente) guardarSiguiendo(siguiente.historia.id, siguiente.idx)
  }, [siguiente?.historia.id, siguiente?.idx]) // eslint-disable-line react-hooks/exhaustive-deps
  // Historia que se venía siguiendo (para resaltarla en la lista de un punto)
  const sigue = params.get('sigue') || leerSiguiendo()?.h || null
  const irAParte = (historia, j) => {
    const p = historia.partes[j]
    if (puedeLeer(p, ultimoQR, leidas)) nav(`/eco/${historia.id}/${j}`)
    else nav(`/mapa?siguiente=${historia.id}&parte=${j}`)
  }
  const escanearSiguiendo = siguiente ? `/escanear?siguiente=${siguiente.historia.id}&parte=${siguiente.idx}` : '/escanear'

  const estadoDe = useCallback(
    (l) => {
      if (lugarSig && l.id === lugarSig.id) return 'siguiente'
      const partes = partesEnLugar(historias, l.id)
      if (!partes.length) return 'vacio'
      if (partes.every((x) => x.parte.propia || leidas.includes(x.parte.id))) return 'leido'
      return 'nuevo'
    },
    [historias, leidas, lugarSig],
  )
  const sinLeer = useCallback(
    (l) => partesEnLugar(historias, l.id).filter((x) => !x.parte.propia && !leidas.includes(x.parte.id)).length,
    [historias, leidas],
  )
  const insigniaDe = useCallback((l) => (lugarSig ? 0 : sinLeer(l)), [sinLeer, lugarSig])
  const [verLista, setVerLista] = useState(false)
  const etiquetaDe = useCallback(
    (l) => (lugarSig && l.id === lugarSig.id ? `Siguiente: ${nombreMapa(l)}` : undefined),
    [lugarSig],
  )

  const elegir = useCallback(
    (id) => {
      if (siguiente) return
      setEcoSel(null)
      setComoLlegar(false)
      setParams({ lugar: id }, { replace: true })
    },
    [setParams, siguiente],
  )

  const lugarSel = lugares.find((l) => l.id === sel)
  const partesSel = useMemo(() => {
    if (!lugarSel) return []
    const ps = partesEnLugar(historias, lugarSel.id)
    const leida = (x) => x.parte.propia || leidas.includes(x.parte.id)
    return [...ps.filter((x) => !leida(x)), ...ps.filter(leida)]
  }, [historias, lugarSel, leidas])
  const actualSel = partesSel.find((x) => x.parte.id === ecoSel) ?? null
  const rutaSel = actualSel
    ? actualSel.historia.partes.map((p) => lugares.find((l) => l.id === p.lugar)?.coords).filter(Boolean)
    : null
  const numeroDe = useCallback(
    (l) => {
      if (!actualSel) return null
      const i = actualSel.historia.partes.findIndex((p) => p.lugar === l.id)
      return i >= 0 ? i + 1 : null
    },
    [actualSel],
  )
  const verificadoAqui = lugarSel && qrReciente(ultimoQR) === lugarSel.id
  const orbita = useMemo(() => {
    if (!lugarSel) return null
    const pos = posicionesOrbita(lugarSel, partesSel)
    return partesSel.map((x, i) => ({
      id: x.parte.id,
      coords: pos[i],
      color: colorAutor(x.parte.autor.seudonimo).color,
      bloqueado: !puedeLeer(x.parte, ultimoQR, leidas),
      activo: ecoSel === x.parte.id,
    }))
  }, [lugarSel, partesSel, ultimoQR, leidas, ecoSel])

  const distSel = lugarSel && pos && !fuera ? distancia(pos, lugarSel.coords) : null
  const cerca = distSel != null && distSel <= RADIO_PROXIMIDAD_M
  const distSig = lugarSig ? distancia(pos && !fuera ? pos : lugarPrev?.coords, lugarSig.coords) : null

  // Línea y encuadre
  let linea = null
  let encuadre = null
  if (siguiente && lugarSig) {
    const desde = pos && !fuera ? pos : lugarPrev?.coords
    linea = desde ? [desde, lugarSig.coords] : null
    encuadre = desde ? [desde, lugarSig.coords] : [lugarSig.coords]
  } else if (comoLlegar && lugarSel && pos && !fuera) {
    linea = [pos, lugarSel.coords]
    encuadre = [pos, lugarSel.coords]
  } else if (actualSel) {
    // Ruta completa de la historia elegida: de dónde empieza y dónde termina
    linea = rutaSel
    encuadre = rutaSel
  } else if (lugarSel) {
    // Acercar al punto para ver sus ecos en órbita (encima de la hoja inferior)
    encuadre = [lugarSel.coords, ...(orbita ?? []).map((e) => e.coords)]
  }


  const textoDistancia = fuera ? 'Fuera del campus' : distSel != null ? `a ${formatoMetros(distSel)}` : null

  return (
    <main className="relative h-dvh overflow-hidden">
      <div className="absolute inset-0">
        <CampusMap
          lugares={lugares}
          estadoDe={estadoDe}
          etiquetaDe={etiquetaDe}
          insigniaDe={actualSel ? undefined : insigniaDe}
          numeroDe={numeroDe}
          margenAbajo={actualSel ? 330 : 480}
          seleccionado={sel}
          onSelect={elegir}
          pos={fuera ? null : pos}
          posSimulada={simulada}
          onMapClick={sim.activo ? moverSimulacion : undefined}
          linea={linea}
          encuadre={encuadre}
          centrarEn={centrar}
          orbita={orbita}
          onOrbitaClick={setEcoSel}
          zona={lugarSel && !siguiente ? { coords: lugarSel.coords, radio: RADIO_PROXIMIDAD_M } : null}
        />
      </div>

      {/* Mi perfil */}
      <button
        onClick={() => setVerPerfil(true)}
        className="absolute top-[max(12px,env(safe-area-inset-top))] right-3 z-[870] rounded-full bg-tarjeta p-1 shadow"
        aria-label="Mi perfil"
      >
        <Avatar seudonimo={perfil?.seudonimo} size={34} />
      </button>
      <Modal abierto={verPerfil} onCerrar={() => setVerPerfil(false)} etiqueta="Mi perfil">
        <div className="flex items-center gap-3">
          <Avatar seudonimo={perfil?.seudonimo} size={52} />
          <div>
            <p className="text-[20px] font-bold">{perfil?.seudonimo}</p>
            <EtapaTag etapa={perfil?.etapa} />
          </div>
        </div>
        <p className="mt-3 text-[13px] text-texto2">
          Cuenta de Google: {usuario?.email} (solo tú la ves; los demás ven tu seudónimo).
        </p>
        <div className="mt-5 space-y-2">
          <Boton
            variante="secundario"
            icono={LogOut}
            onClick={async () => {
              await salir()
              nav('/', { replace: true })
            }}
          >
            Cerrar sesión
          </Boton>
          <Boton variante="texto" onClick={() => setVerPerfil(false)}>
            Volver al mapa
          </Boton>
        </div>
      </Modal>

      {/* Encabezado flotante */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[800] flex flex-col items-center gap-2 p-3 pt-[max(12px,env(safe-area-inset-top))]">
        {siguiente ? (
          <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-exito/30 bg-exito-suave px-3 py-1.5 text-[13px] font-semibold text-exito shadow">
            <CircleCheck size={15} /> Siguiendo «{siguiente.historia.titulo}» · Parte {sigIdx + 1}
          </div>
        ) : (
          <div className="pointer-events-auto flex rounded-full bg-tarjeta/95 p-1 text-[14px] font-semibold shadow" role="tablist">
            {[
              [false, 'Mapa', MapIcon],
              [true, 'Lista', List],
            ].map(([v, txt, I]) => (
              <button
                key={txt}
                role="tab"
                aria-selected={verLista === v}
                onClick={() => setVerLista(v)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 ${verLista === v ? 'bg-tinta text-white' : 'text-tinta'}`}
              >
                <I size={16} aria-hidden /> {txt}
              </button>
            ))}
          </div>
        )}
        {sim.activo && (
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-ambar-oscuro px-3 py-1.5 text-[13px] font-semibold text-white shadow">
            <FlaskConical size={15} /> {pos ? 'Ubicación simulada · toca el mapa para moverte' : 'Toca el mapa para ponerte ahí'}
            <button onClick={() => simular(false)} className="ml-1 underline underline-offset-2">
              Quitar
            </button>
          </div>
        )}
        {fuera && !sim.activo && (
          <div className="pointer-events-auto max-w-[340px] rounded-2xl bg-tinta/90 px-3 py-2 text-center text-[13px] text-white shadow">
            <b>Estás fuera del campus.</b> Acércate a la universidad para desbloquear y publicar ecos.
          </div>
        )}
      </div>

      {/* Lista de lugares (alternativa accesible al mapa) */}
      {verLista && !siguiente && (
        <section
          className="absolute inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+56px)] bottom-[84px] z-[860] overflow-y-auto bg-papel px-4 pt-3 pb-4"
          aria-label="Lista de lugares"
        >
          <ul className="space-y-2">
            {[...lugares]
              .map((l) => ({ l, n: partesEnLugar(historias, l.id).length, nuevos: sinLeer(l), d: pos && !fuera ? distancia(pos, l.coords) : null }))
              .sort((a, b) => (a.d != null && b.d != null ? a.d - b.d : b.nuevos - a.nuevos || b.n - a.n))
              .map(({ l, n, nuevos, d }) => (
                <li key={l.id}>
                  <button
                    onClick={() => {
                      setVerLista(false)
                      elegir(l.id)
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl border border-borde bg-tarjeta p-3 text-left active:bg-presionado"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ambar-suave text-ambar-oscuro">
                      <MapPin size={20} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px] font-semibold">{nombreLugar(l)}</span>
                      <span className="block text-[13px] text-texto2">
                        {n ? `${n} ${n === 1 ? 'eco' : 'ecos'}` : 'Sin ecos'}
                        {d != null && ` · a ${formatoMetros(d)}`}
                      </span>
                    </span>
                    {nuevos > 0 && (
                      <span className="rounded-full bg-error px-2 py-0.5 text-[12px] font-bold text-white">{nuevos} {nuevos === 1 ? "nuevo" : "nuevos"}</span>
                    )}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      )}

      {/* Leyenda + ubicarme */}
      {!lugarSel && !siguiente && !verLista && (
        <div className="absolute inset-x-0 bottom-[96px] z-[800] flex items-end justify-between px-4">
          <div className="flex items-center gap-2.5 rounded-full bg-tarjeta/95 px-3 py-2 text-[12px] font-medium shadow">
            <span className="flex items-center gap-1">
              <span className="size-3 rounded-full bg-ambar ring-2 ring-white" /> Por descubrir
            </span>
            <span className="flex items-center gap-1">
              <span className="size-3 rounded-full bg-exito ring-2 ring-white" /> Leído
            </span>
            <span className="flex items-center gap-1">
              <span className="size-3 rounded-full border-2 border-ambar bg-[#f4f1ea]" /> Sin ecos
            </span>
          </div>
          <button
            onClick={() => (pos && !fuera ? setCentrar({ coords: pos, t: Date.now() }) : reintentar())}
            className="grid size-12 place-items-center rounded-full bg-tarjeta shadow active:bg-presionado"
            aria-label="Centrar en mi ubicación"
          >
            <LocateFixed size={22} />
          </button>
        </div>
      )}
      {!lugarSel && !siguiente && errorPos && !sim.activo && (
        <p className="absolute inset-x-4 bottom-[150px] z-[800] rounded-xl bg-tinta/90 px-3 py-2 text-center text-[13px] text-white">
          {errorPos}
        </p>
      )}

      {/* Ayuda la primera vez */}
      {!ayudaVista && !lugarSel && !siguiente && (
        <div className="absolute inset-x-4 top-24 z-[860] rounded-3xl bg-tinta p-4 text-white shadow-xl" role="dialog" aria-label="Cómo funciona">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
              <ScanLine size={20} />
            </span>
            <p className="text-[15px]">
              Cada punto es un lugar con un <b>letrero QR</b>. Ve, escanéalo y lee las historias que viven ahí.
            </p>
          </div>
          <Boton className="mt-3 !h-12" onClick={marcarAyuda}>
            Entendido
          </Boton>
        </div>
      )}

      {/* Punto elegido: sus ecos en órbita */}
      {lugarSel && !siguiente && (
        <section
          className="absolute inset-x-0 bottom-[84px] z-[850] mx-2 max-h-[56dvh] overflow-y-auto rounded-3xl bg-tarjeta p-4 shadow-[0_-4px_24px_rgb(23_21_31/0.18)]"
          aria-label={`Ecos en ${nombreLugar(lugarSel)}`}
        >
          <div className="mx-auto -mt-1 mb-2 h-1 w-10 rounded-full bg-borde" aria-hidden />
          <div className="flex items-center gap-1.5 text-[14px]">
            <MapPin size={16} className="shrink-0 text-ambar-oscuro" aria-hidden />
            <span className="font-semibold">{nombreLugar(lugarSel)}</span>
            {textoDistancia && <span className="text-texto2">· {textoDistancia}</span>}
            <button
              onClick={() => setParams({}, { replace: true })}
              className="ml-auto grid size-11 shrink-0 place-items-center rounded-full bg-presionado"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          {actualSel ? (
            <div className="mt-2">
              <Cadena
                historia={actualSel.historia}
                lugares={lugares}
                actual={actualSel.idx}
                bloqueada={(p) => !puedeLeer(p, ultimoQR, leidas)}
                onParte={(j) => j !== actualSel.idx && irAParte(actualSel.historia, j)}
              />
              <div className="mt-2 flex items-center gap-2">
                <TipoTag tipo={actualSel.parte.tipo} />
                <span className="text-[12px] text-texto2">
                  Parte {actualSel.idx + 1} de {actualSel.historia.partes.length} · la línea marca su recorrido
                </span>
              </div>
              <h2 className="mt-1 truncate text-[18px] font-bold">{actualSel.parte.titulo ?? actualSel.historia.titulo}</h2>
              {puedeLeer(actualSel.parte, ultimoQR, leidas) ? (
                <Boton className="mt-3 !h-12" icono={BookOpen} onClick={() => nav(`/eco/${actualSel.historia.id}/${actualSel.idx}`)}>
                  Leer el eco
                </Boton>
              ) : (
                <Boton className="mt-3 !h-12" icono={ScanLine} onClick={() => nav(`/escanear?siguiente=${actualSel.historia.id}&parte=${actualSel.idx}`)}>
                  Escanear el QR para leer
                </Boton>
              )}
              <button
                onClick={() => setEcoSel(null)}
                className="mx-auto mt-2 block text-[13px] font-medium text-texto2 underline underline-offset-2"
              >
                {partesSel.length === 1 ? 'Volver a la lista' : `Ver los ${partesSel.length} ecos de este punto`}
              </button>
            </div>
          ) : !partesSel.length ? (
            <>
              <h2 className="mt-3 text-[22px] font-bold">Aún no hay ecos aquí</h2>
              <p className="text-[15px] text-texto2">Sé el primero en contar algo en este lugar.</p>
              <Boton className="mt-4" icono={PenLine} onClick={() => ir.iniciar(lugarSel.id)}>
                Iniciar una historia aquí
              </Boton>
            </>
          ) : (
            <>
              <p className="mt-2 text-[13px] text-texto2">
                {partesSel.length} {partesSel.length === 1 ? 'eco orbita' : 'ecos orbitan'} este punto
              </p>
              <ul className="mt-2 space-y-2">
                {[...partesSel.filter((x) => x.historia.id === sigue), ...partesSel.filter((x) => x.historia.id !== sigue)].map((x) => {
                  const libre = puedeLeer(x.parte, ultimoQR, leidas)
                  const { color } = colorAutor(x.parte.autor.seudonimo)
                  const seguida = x.historia.id === sigue
                  const cs = colorAutor(x.historia.partes[0].autor.seudonimo)
                  return (
                    <li key={x.parte.id}>
                      <button
                        onClick={() => setEcoSel(x.parte.id)}
                        className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ${
                          seguida ? 'border-[3px] shadow-md' : `border-2 ${ecoSel === x.parte.id ? 'border-tinta' : 'border-borde'}`
                        } bg-papel/60 active:bg-presionado`}
                        style={seguida ? { borderColor: cs.color, background: cs.suave } : undefined}
                      >
                        <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
                        <span className="min-w-0 flex-1">
                          {seguida && (
                            <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-tinta px-2 py-0.5 text-[11px] font-bold text-white">
                              <Route size={12} aria-hidden /> Estás siguiendo esta historia
                            </span>
                          )}
                          <span className="flex items-center gap-2">
                            <TipoTag tipo={x.parte.tipo} />
                            <span className="text-[12px] text-texto2">
                              Parte {x.idx + 1} de {x.historia.partes.length}
                            </span>
                          </span>
                          <span className="mt-1 block truncate text-[16px] font-semibold">{x.parte.titulo ?? x.historia.titulo}</span>
                          {x.idx > 0 && (
                            <span className="block truncate text-[12px] text-texto2">
                              Continúa «{x.historia.titulo}»
                            </span>
                          )}
                          <span className="block text-[13px] text-texto2">{x.parte.autor.seudonimo}</span>
                        </span>
                        {x.parte.propia || leidas.includes(x.parte.id) ? (
                          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-exito">
                            <CircleCheck size={16} /> {x.parte.propia ? 'Tuyo' : 'Leído'}
                          </span>
                        ) : libre ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ambar px-2.5 py-1 text-[12px] font-bold text-tinta">
                            <BookOpen size={14} /> Leer
                          </span>
                        ) : (
                          <Lock size={18} className="shrink-0 text-texto2" aria-label="Bloqueado" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>

              {!verificadoAqui && (
                <>
                  <div className="mt-3 flex items-center gap-3 rounded-2xl bg-tinta p-3 text-[14px] text-white">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
                      <Lock size={17} aria-hidden />
                    </span>
                    {cerca
                      ? 'Estás cerca. Escanea el QR del letrero para leer los ecos de este punto.'
                      : 'Ve a este punto y escanea su QR para leer los ecos que orbitan aquí.'}
                  </div>
                  {comoLlegar && (!pos || fuera) && (
                    <p className="mt-2 text-[13px] text-error">
                      {fuera ? 'Estás fuera del campus.' : (errorPos ?? 'Buscando tu ubicación…')}
                    </p>
                  )}
                  <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                    {cerca ? (
                      <Boton icono={ScanLine} onClick={() => nav('/escanear')}>
                        Escanear QR
                      </Boton>
                    ) : (
                      <Boton
                        icono={Navigation}
                        onClick={() => {
                          setComoLlegar(true)
                          if (!pos) reintentar()
                        }}
                      >
                        Cómo llegar
                      </Boton>
                    )}
                    {!cerca && (
                      <Boton variante="secundario" className="!w-14 !px-0" onClick={() => nav('/escanear')} aria-label="Escanear QR">
                        <ScanLine size={22} />
                      </Boton>
                    )}
                  </div>
                  <button
                    onClick={() => nav('/codigo')}
                    className="mx-auto mt-2 flex items-center gap-1.5 text-[13px] font-medium text-texto2 underline underline-offset-2"
                  >
                    <Keyboard size={14} /> ¿Sin señal? Escribe el código del letrero
                  </button>
                </>
              )}
              {verificadoAqui && (
                <Boton variante="secundario" className="mt-3" icono={PenLine} onClick={() => ir.iniciar(lugarSel.id)}>
                  Iniciar una historia aquí
                </Boton>
              )}
            </>
          )}
        </section>
      )}

      {/* Siguiente lugar de la historia */}
      {siguiente && lugarSig && (
        <section className="absolute inset-x-0 bottom-[84px] z-[850] mx-2 rounded-3xl bg-tinta p-4 text-white shadow-xl" aria-live="polite">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
              <Route size={20} aria-hidden />
            </span>
            <div className="flex-1">
              <p className="text-[12px] font-semibold tracking-wide text-ambar uppercase">Estás siguiendo</p>
              <p className="text-[15px] leading-snug font-bold">
                «{siguiente.historia.titulo}»
                <span className="font-normal text-niebla"> de {siguiente.historia.partes[0].autor.seudonimo}</span>
              </p>
              <h2 className="mt-1.5 text-[17px] font-semibold">Continúa en {nombreLugar(lugarSig)}</h2>
              <p className="text-[14px] text-niebla">
                Parte {sigIdx + 1} de {siguiente.historia.partes.length}
                {distSig != null && ` · ${formatoMetros(distSig)} · ${minutosAPie(distSig)} min a pie`}
              </p>
            </div>
            <button
              onClick={() => {
                olvidarSiguiendo()
                nav('/mapa', { replace: true })
              }}
              className="grid size-11 place-items-center rounded-full bg-white/10"
              aria-label="Salir de la ruta"
            >
              <X size={18} />
            </button>
          </div>
          <Boton className="mt-4" icono={ScanLine} onClick={() => nav(escanearSiguiendo)}>
            Escanear al llegar
          </Boton>
        </section>
      )}

      <BottomNav />
    </main>
  )
}
