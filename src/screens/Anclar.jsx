import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FlaskConical, Hand, Keyboard, MapPin, Navigation2, ScanLine } from 'lucide-react'
import { useEcos } from '../store'
import CampusMap from '../components/CampusMap'
import { Boton, TopBar } from '../components/ui'
import { distancia, formatoMetros } from '../lib'
import { nombreLugar, nombreMapa, RADIO_PROXIMIDAD_M } from '../data/lugares'
import { useUbicacion } from '../usePosicion'

/**
 * "Anclar nodo" y "dibujar ruta": el usuario elige en el mapa el punto donde ocurre (o sigue) su historia
 * y luego demuestra que está ahí con el QR, el código del letrero o el GPS.
 */
export default function Anclar() {
  const [params] = useSearchParams()
  const para = params.get('para') === 'continuar' ? 'continuar' : 'iniciar'
  const { historias, lugares, desbloquear, sim, moverSimulacion } = useEcos()
  const nav = useNavigate()
  const { pos, simulada, fuera } = useUbicacion()
  const historia = para === 'continuar' ? historias.find((h) => h.id === params.get('h')) : null
  const [sel, setSel] = useState(params.get('lugar'))
  const [aviso, setAviso] = useState(null)
  const lugarParam = params.get('lugar')
  useEffect(() => {
    if (lugarParam) setSel(lugarParam)
  }, [lugarParam])

  const estadoDe = useCallback(
    (l) => (l.id === sel ? 'siguiente' : historia && historia.partes.some((p) => p.lugar === l.id) ? 'leido' : 'nuevo'),
    [sel, historia],
  )
  const numeroDe = useCallback(
    (l) => {
      const i = historia ? historia.partes.findIndex((p) => p.lugar === l.id) : -1
      return i >= 0 ? i + 1 : null
    },
    [historia],
  )
  const etiquetaDe = useCallback(
    (l) => {
      if (l.id === sel) return para === 'continuar' ? `Parte ${historia.partes.length + 1} · Tú` : `Aquí empieza · ${nombreMapa(l)}`
      return undefined
    },
    [sel, para, historia],
  )
  const tocar = useCallback(
    (id) => {
      if (historia && historia.partes.some((p) => p.lugar === id)) {
        setAviso('Ese punto ya es parte de la historia. Elige otro.')
        return
      }
      setAviso(null)
      setSel(id)
    },
    [historia],
  )

  if (para === 'continuar' && !historia) return null

  const lugarSel = lugares.find((l) => l.id === sel)
  const ruta = historia ? historia.partes.map((p) => lugares.find((l) => l.id === p.lugar)?.coords) : []
  const linea = lugarSel ? [...ruta, lugarSel.coords] : ruta
  const encuadre = lugarSel ? [...ruta, lugarSel.coords] : ruta.length ? ruta : null
  const dist = lugarSel && pos && !fuera ? distancia(pos, lugarSel.coords) : null
  const cerca = dist != null && dist <= RADIO_PROXIMIDAD_M
  const destino = para === 'continuar' ? `/continuar/${historia.id}/${sel}` : `/iniciar/${sel}`
  const consulta = `?para=${para}${historia ? `&h=${historia.id}` : ''}&lugar=${sel}`

  return (
    <main className="flex h-dvh flex-col">
      <TopBar titulo={para === 'continuar' ? '¿Dónde sigue la historia?' : '¿Dónde ocurre tu historia?'} onClose={() => nav(-1)} />
      <div className="relative min-h-0 flex-1">
        <CampusMap
          lugares={lugares}
          estadoDe={estadoDe}
          numeroDe={numeroDe}
          etiquetaDe={etiquetaDe}
          seleccionado={sel}
          onSelect={tocar}
          pos={fuera ? null : pos}
          posSimulada={simulada}
          onMapClick={sim.activo ? moverSimulacion : undefined}
          linea={linea.length >= 2 ? linea : null}
          encuadre={encuadre}
        />
        {sim.activo && (
          <div className="absolute inset-x-0 top-2 z-[800] flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ambar-oscuro px-3 py-1.5 text-[12px] font-semibold text-white shadow">
              <FlaskConical size={14} /> Ubicación simulada · toca el mapa para moverte
            </span>
          </div>
        )}
      </div>

      <section className="z-[850] -mt-4 rounded-t-3xl bg-tarjeta px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgb(23_21_31/0.15)]">
        {aviso && <p className="mb-2 rounded-xl bg-ambar-suave px-3 py-2 text-[13px] font-medium text-ambar-oscuro">{aviso}</p>}
        {!lugarSel ? (
          <div className="flex items-start gap-3 pb-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ambar-suave text-ambar-oscuro">
              <Hand size={20} />
            </span>
            <p className="text-[15px]">
              {para === 'continuar'
                ? `Toca el punto donde sigue «${historia.titulo}». Las partes anteriores están numeradas.`
                : 'Toca el punto del campus donde ocurre tu historia.'}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1.5 text-[15px]">
              <MapPin size={17} className="text-ambar-oscuro" />
              <b>{nombreLugar(lugarSel)}</b>
              {dist != null && <span className="text-texto2">· a {formatoMetros(dist)}</span>}
            </div>
            <p className="mt-1 text-[14px] text-texto2">Para anclar tu {para === 'continuar' ? 'parte' : 'historia'} aquí, demuestra que estás en el lugar.</p>
            <Boton className="mt-3" icono={ScanLine} onClick={() => nav(`/escanear${consulta}`)}>
              Escanear QR
            </Boton>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Boton variante="secundario" className="!text-[15px]" icono={Keyboard} onClick={() => nav(`/codigo${consulta}`)}>
                Escribir código
              </Boton>
              <Boton
                variante="secundario"
                className="!text-[15px] disabled:border-borde disabled:text-texto2"
                icono={Navigation2}
                disabled={!cerca}
                onClick={() => {
                  desbloquear(sel)
                  nav(destino, { replace: true })
                }}
              >
                {cerca ? 'Estoy aquí' : fuera ? 'Fuera del campus' : dist != null ? `GPS: a ${formatoMetros(dist)}` : 'Sin GPS'}
              </Boton>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
