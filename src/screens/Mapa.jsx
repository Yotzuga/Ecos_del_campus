import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { BookOpen, ChevronLeft, ChevronRight, CircleCheck, LocateFixed, Lock, MapPin, Navigation, Route, ScanLine, X } from 'lucide-react'
import { useEcos } from '../store'
import CampusMap from '../components/CampusMap'
import { Autor, BottomNav, Boton, TipoTag } from '../components/ui'
import { distancia, formatoMetros, minutosAPie, partesEnLugar } from '../lib'
import { nombreLugar, nombreMapa } from '../data/lugares'
import { usePosicion } from '../usePosicion'

export default function Mapa() {
  const { lugares, historias, leidas, desbloqueados } = useEcos()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const { pos, error: errorPos, reintentar } = usePosicion(true)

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
      if (partes.length && partes.every((x) => leidas.includes(x.parte.id))) return 'leido'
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
    // primero lo no leído
    return [...ps.filter((x) => !leidas.includes(x.parte.id)), ...ps.filter((x) => leidas.includes(x.parte.id))]
  }, [historias, lugarSel, leidas])
  const actual = partesSel[Math.min(verIdx, partesSel.length - 1)]
  const desbloqueado = lugarSel && desbloqueados.includes(lugarSel.id)

  // Línea y encuadre
  let linea = null
  let encuadre = null
  if (siguiente && lugarSig) {
    const desde = pos ?? lugarPrev?.coords
    linea = desde ? [desde, lugarSig.coords] : null
    encuadre = desde ? [desde, lugarSig.coords] : [lugarSig.coords]
  } else if (comoLlegar && lugarSel && pos) {
    linea = [pos, lugarSel.coords]
    encuadre = [pos, lugarSel.coords]
  }

  const distSel = lugarSel && pos ? distancia(pos, lugarSel.coords) : null
  const distSig = lugarSig ? distancia(pos ?? lugarPrev?.coords, lugarSig.coords) : null

  return (
    <main className="relative h-dvh overflow-hidden">
      <div className="absolute inset-0">
        <CampusMap
          lugares={lugares}
          estadoDe={estadoDe}
          etiquetaDe={etiquetaDe}
          seleccionado={sel}
          onSelect={elegir}
          pos={pos}
          linea={linea}
          encuadre={encuadre}
          centrarEn={centrar}
        />
      </div>

      {/* Encabezado flotante */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[800] flex flex-col items-center gap-2 p-3 pt-[max(12px,env(safe-area-inset-top))]">
        {siguiente ? (
          <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-exito/30 bg-exito-suave px-3 py-1.5 text-[13px] font-semibold text-exito shadow">
            <CircleCheck size={15} /> Parte {sigIdx} leída · {nombreLugar(lugarPrev)}
          </div>
        ) : (
          <div className="pointer-events-auto rounded-full bg-tarjeta/95 px-4 py-2 text-[14px] font-semibold shadow">
            Toca un lugar para ver su eco
          </div>
        )}
      </div>

      {/* Leyenda + ubicarme */}
      {!lugarSel && !siguiente && (
        <div className="absolute inset-x-0 bottom-[96px] z-[800] flex items-end justify-between px-4">
          <div className="flex items-center gap-3 rounded-full bg-tarjeta/95 px-3 py-2 text-[12px] font-medium shadow">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-ambar ring-2 ring-white" /> Por descubrir
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-exito ring-2 ring-white" /> Leído
            </span>
          </div>
          <BotonUbicarme pos={pos} reintentar={reintentar} setCentrar={setCentrar} />
        </div>
      )}
      {!lugarSel && !siguiente && errorPos && (
        <p className="absolute inset-x-4 bottom-[150px] z-[800] rounded-xl bg-tinta/90 px-3 py-2 text-center text-[13px] text-white">
          {errorPos}
        </p>
      )}

      {/* Adelanto del eco */}
      {lugarSel && !siguiente && (
        <section
          className="absolute inset-x-0 bottom-[84px] z-[850] mx-2 rounded-3xl bg-tarjeta p-4 shadow-[0_-4px_24px_rgb(23_21_31/0.18)]"
          aria-label={`Adelanto del eco en ${nombreLugar(lugarSel)}`}
        >
          <div className="mx-auto -mt-1 mb-2 h-1 w-10 rounded-full bg-borde" aria-hidden />
          <div className="flex items-center gap-1.5 text-[14px]">
            <MapPin size={16} className="text-ambar-oscuro" aria-hidden />
            <span className="font-semibold">{nombreLugar(lugarSel)}</span>
            {distSel != null && <span className="text-texto2">· a {formatoMetros(distSel)}</span>}
            <button
              onClick={() => setParams({}, { replace: true })}
              className="ml-auto grid size-9 place-items-center rounded-full bg-presionado"
              aria-label="Cerrar adelanto"
            >
              <X size={18} />
            </button>
          </div>

          {actual && (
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
            </>
          )}

          {desbloqueado ? (
            <Boton className="mt-4" icono={BookOpen} onClick={() => nav(`/eco/${actual.historia.id}/${actual.idx}`)}>
              Leer el eco
            </Boton>
          ) : (
            <>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-tinta p-3 text-[14px] text-white">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
                  <Lock size={17} aria-hidden />
                </span>
                Ve a este lugar y escanea su código QR para leer la historia completa
              </div>
              {comoLlegar && !pos && (
                <p className="mt-2 text-[13px] text-error">{errorPos ?? 'Buscando tu ubicación…'}</p>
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
          <Boton className="mt-4" icono={ScanLine} onClick={() => nav('/escanear')}>
            Escanear al llegar
          </Boton>
        </section>
      )}

      <BottomNav />
    </main>
  )
}

function BotonUbicarme({ pos, reintentar, setCentrar }) {
  return (
    <button
      onClick={() => (pos ? setCentrar({ coords: pos, t: Date.now() }) : reintentar())}
      className="grid size-12 place-items-center rounded-full bg-tarjeta shadow active:bg-presionado"
      aria-label="Centrar en mi ubicación"
    >
      <LocateFixed size={22} />
    </button>
  )
}
