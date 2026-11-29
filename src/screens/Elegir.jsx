import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Lock, MapPin, ScanLine } from 'lucide-react'
import { useEcos } from '../store'
import { Autor, TipoTag, TopBar } from '../components/ui'
import { historiaLeida, partesPorLeer, pasaPor } from '../lib'
import { nombreLugar } from '../data/lugares'
import { useIrAPublicar } from '../navegacion'

export default function Elegir() {
  const [params] = useSearchParams()
  const lugarId = params.get('lugar')
  const { historias, lugares, leidas } = useEcos()
  const nav = useNavigate()
  const ir = useIrAPublicar()
  const lugar = lugares.find((l) => l.id === lugarId)

  const items = historias.map((h) => {
    const faltan = partesPorLeer(h, leidas)
    const motivo = !historiaLeida(h, leidas)
      ? `Léela completa para continuarla (te ${faltan === 1 ? 'falta 1 parte' : `faltan ${faltan} partes`})`
      : lugar && pasaPor(h, lugar.id)
        ? 'La historia ya pasa por este lugar'
        : null
    return { h, motivo, leidaAlgo: h.partes.some((p) => p.propia || leidas.includes(p.id)) }
  })
  // Primero las que se pueden continuar, luego las empezadas, luego el resto
  items.sort((a, b) => (a.motivo ? 1 : 0) - (b.motivo ? 1 : 0) || (b.leidaAlgo ? 1 : 0) - (a.leidaAlgo ? 1 : 0))

  const elegir = (h) => (lugar ? nav(`/continuar/${h.id}/${lugar.id}`) : ir.continuar(h))

  return (
    <main className="min-h-dvh pb-10">
      <TopBar titulo="Continuar una historia" onClose={() => nav('/publicar')} />
      <div className="px-5">
        {lugar && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-borde bg-tarjeta p-3">
            <MapPin size={18} className="text-ambar-oscuro" />
            <span className="flex-1 text-[15px] font-semibold">{nombreLugar(lugar)}</span>
            <button
              onClick={() => nav('/elegir', { replace: true })}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-texto2 underline underline-offset-2"
            >
              <ScanLine size={14} /> Otro lugar
            </button>
          </div>
        )}
        <h2 className="text-[22px] font-bold">¿Qué historia quieres continuar?</h2>
        <p className="text-[15px] text-texto2">
          {lugar ? 'Tu parte quedará anclada en este lugar.' : 'Después eliges en el mapa dónde sigue.'}
        </p>

        <ul className="mt-4 space-y-3">
          {items.map(({ h, motivo }) => {
            const ultima = h.partes.at(-1)
            const lu = lugares.find((l) => l.id === ultima.lugar)
            return (
              <li key={h.id}>
                <button
                  onClick={() => !motivo && elegir(h)}
                  aria-disabled={!!motivo}
                  className={`flex w-full items-center gap-3 rounded-2xl border border-borde bg-tarjeta p-4 text-left ${motivo ? 'opacity-60' : 'active:bg-presionado'}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TipoTag tipo={ultima.tipo} />
                      <span className="text-[13px] text-texto2">
                        {h.partes.length} {h.partes.length === 1 ? 'parte' : 'partes'}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[17px] font-semibold">{h.titulo}</div>
                    <div className="mt-1.5">
                      <Autor autor={ultima.autor} />
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 text-[13px] text-texto2">
                      <MapPin size={13} /> Última parte en {nombreLugar(lu)}
                    </div>
                    {motivo && (
                      <div className="mt-2 flex items-center gap-1 text-[13px] font-medium text-ambar-oscuro">
                        <Lock size={13} /> {motivo}
                      </div>
                    )}
                  </div>
                  {!motivo && <ChevronRight size={20} className="text-texto2" />}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
