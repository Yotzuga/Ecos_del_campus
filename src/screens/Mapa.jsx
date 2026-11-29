import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FlaskConical,
  Keyboard,
  LocateFixed,
  Lock,
  LockOpen,
  LogOut,
  MapPin,
  Navigation,
  PenLine,
  Route,
  ScanLine,
  X,
} from 'lucide-react'
import { useEcos } from '../store'
import CampusMap from '../components/CampusMap'
import { Autor, Avatar, BottomNav, Boton, EtapaTag, Modal, TipoTag } from '../components/ui'
import { distancia, formatoMetros, minutosAPie, partesEnLugar } from '../lib'
import { nombreLugar, nombreMapa, RADIO_PROXIMIDAD_M } from '../data/lugares'
import { useUbicacion } from '../usePosicion'
import { useIrAPublicar } from '../navegacion'

export default function Mapa() {
  const {
    lugares,
    historias,
    leidas,
    desbloqueados,
    desbloquear,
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
  const [verIdx, setVerIdx] = useState(0)
  const [comoLlegar, setComoLlegar] = useState(false)
  const [centrar, setCentrar] = useState(null)

  // Modo "siguiente lugar" (después de leer una parte)
  const sigH = historias.find((h) => h.id === params.get('siguiente'))
  const sigIdx = Number(params.get('parte'))
  const siguiente = sigH && sigH.partes[sigIdx] ? { historia: sigH, idx: sigIdx, parte: sigH.partes[sigIdx] } : null
  const lugarSig = siguiente && lugares.find((l) => l.id === siguiente.parte.lugar)
  const lugarPrev = siguiente && lugares.find((l) => l.id === siguiente.historia.partes[sigIdx - 1]?.lugar)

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
  const etiquetaDe = useCallback(
    (l) => (lugarSig && l.id === lugarSig.id ? `Siguiente: ${nombreMapa(l)}` : undefined),
    [lugarSig],
  )

  const elegir = useCallback(
    (id) => {
      if (siguiente) return
      setVerIdx(0)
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
  const actual = partesSel[Math.min(verIdx, partesSel.length - 1)]
  const desbloqueado = lugarSel && desbloqueados.includes(lugarSel.id)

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
  }

  const desbloquearAqui = () => {
    desbloquear(lugarSel.id)
    nav(`/lugar/${lugarSel.id}`, { state: { verificado: true } })
  }

  const textoDistancia = fuera ? 'Fuera del campus' : distSel != null ? `a ${formatoMetros(distSel)}` : null

  return (
    <main className="relative h-dvh overflow-hidden">
      <div className="absolute inset-0">
        <CampusMap
          lugares={lugares}
          estadoDe={estadoDe}
          etiquetaDe={etiquetaDe}
          seleccionado={sel}
          onSelect={elegir}
          pos={fuera ? null : pos}
          posSimulada={simulada}
          onMapClick={sim.activo ? moverSimulacion : undefined}
          linea={linea}
          encuadre={encuadre}
          centrarEn={centrar}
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
            <CircleCheck size={15} /> Parte {sigIdx} leída · {nombreLugar(lugarPrev)}
          </div>
        ) : (
          <div className="pointer-events-auto rounded-full bg-tarjeta/95 px-4 py-2 text-[14px] font-semibold shadow">
            Toca un punto para ver sus ecos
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

      {/* Leyenda + ubicarme */}
      {!lugarSel && !siguiente && (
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

      {/* Adelanto del punto */}
      {lugarSel && !siguiente && (
        <section
          className="absolute inset-x-0 bottom-[84px] z-[850] mx-2 rounded-3xl bg-tarjeta p-4 shadow-[0_-4px_24px_rgb(23_21_31/0.18)]"
          aria-label={`Ecos en ${nombreLugar(lugarSel)}`}
        >
          <div className="mx-auto -mt-1 mb-2 h-1 w-10 rounded-full bg-borde" aria-hidden />
          <div className="flex items-center gap-1.5 text-[14px]">
            <MapPin size={16} className="shrink-0 text-ambar-oscuro" aria-hidden />
            <span className="font-semibold">{nombreLugar(lugarSel)}</span>
            {textoDistancia && <span className="text-texto2">· {textoDistancia}</span>}
            <button
              onClick={() => setParams({}, { replace: true })}
              className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-presionado"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          {!actual ? (
            <>
              <h2 className="mt-3 text-[22px] font-bold">Aún no hay ecos aquí</h2>
              <p className="text-[15px] text-texto2">Sé el primero en contar algo en este lugar.</p>
              <Boton className="mt-4" icono={PenLine} onClick={() => ir.iniciar(lugarSel.id)}>
                Iniciar una historia aquí
              </Boton>
            </>
          ) : (
            <>
              <div className="mt-2 flex items-center gap-2">
                <TipoTag tipo={actual.parte.tipo} />
                <span className="text-[13px] text-texto2">
                  Parte {actual.idx + 1} de {actual.historia.partes.length}
                </span>
                {partesSel.length > 1 && (
                  <span className="ml-auto flex items-center gap-1 text-[13px] text-texto2">
                    <button
                      className="grid size-8 place-items-center rounded-full active:bg-presionado"
                      onClick={() => setVerIdx((i) => (i - 1 + partesSel.length) % partesSel.length)}
                      aria-label="Eco anterior"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    {Math.min(verIdx, partesSel.length - 1) + 1}/{partesSel.length}
                    <button
                      className="grid size-8 place-items-center rounded-full active:bg-presionado"
                      onClick={() => setVerIdx((i) => (i + 1) % partesSel.length)}
                      aria-label="Eco siguiente"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-[22px] leading-tight font-bold">{actual.parte.titulo ?? actual.historia.titulo}</h2>
              <div className="mt-2">
                <Autor autor={actual.parte.autor} />
              </div>

              {desbloqueado ? (
                <Boton className="mt-4" icono={BookOpen} onClick={() => nav(`/eco/${actual.historia.id}/${actual.idx}`)}>
                  Leer el eco
                </Boton>
              ) : cerca ? (
                <>
                  <div className="mt-3 flex items-center gap-3 rounded-2xl bg-exito p-3 text-[14px] text-white">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-exito">
                      <MapPin size={17} aria-hidden />
                    </span>
                    <span>
                      <b>Estás a menos de 40 m.</b> Ya puedes leer la historia completa.
                    </span>
                  </div>
                  <Boton className="mt-3" icono={LockOpen} onClick={desbloquearAqui}>
                    Desbloquear
                  </Boton>
                </>
              ) : (
                <>
                  <div className="mt-3 flex items-center gap-3 rounded-2xl bg-tinta p-3 text-[14px] text-white">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
                      <Lock size={17} aria-hidden />
                    </span>
                    Ve a este lugar y escanea su código QR para leer la historia completa
                  </div>
                  {comoLlegar && (!pos || fuera) && (
                    <p className="mt-2 text-[13px] text-error">
                      {fuera ? 'Estás fuera del campus.' : (errorPos ?? 'Buscando tu ubicación…')}
                    </p>
                  )}
                  <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                    <Boton
                      icono={Navigation}
                      onClick={() => {
                        setComoLlegar(true)
                        if (!pos) reintentar()
                      }}
                    >
                      Cómo llegar
                    </Boton>
                    <Boton variante="secundario" className="!w-14 !px-0" onClick={() => nav('/escanear')} aria-label="Escanear QR">
                      <ScanLine size={22} />
                    </Boton>
                  </div>
                </>
              )}
              {!desbloqueado && (
                <button
                  onClick={() => nav('/codigo')}
                  className="mx-auto mt-2 flex items-center gap-1.5 text-[13px] font-medium text-texto2 underline underline-offset-2"
                >
                  <Keyboard size={14} /> ¿Sin señal? Escribe el código del letrero
                </button>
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
              <h2 className="text-[17px] font-semibold">La historia continúa en {nombreLugar(lugarSig)}</h2>
              <p className="text-[14px] text-niebla">
                Parte {sigIdx + 1} de {siguiente.historia.partes.length}
                {distSig != null && ` · ${formatoMetros(distSig)} · ${minutosAPie(distSig)} min a pie`}
              </p>
            </div>
            <button
              onClick={() => nav('/mapa', { replace: true })}
              className="grid size-9 place-items-center rounded-full bg-white/10"
              aria-label="Salir de la ruta"
            >
              <X size={18} />
            </button>
          </div>
          {pos && !fuera && distancia(pos, lugarSig.coords) <= RADIO_PROXIMIDAD_M ? (
            <Boton
              className="mt-4"
              icono={LockOpen}
              onClick={() => {
                desbloquear(lugarSig.id)
                nav(`/eco/${siguiente.historia.id}/${sigIdx}`)
              }}
            >
              Estás aquí · Desbloquear
            </Boton>
          ) : (
            <Boton className="mt-4" icono={ScanLine} onClick={() => nav('/escanear')}>
              Escanear al llegar
            </Boton>
          )}
        </section>
      )}

      <BottomNav />
    </main>
  )
}
