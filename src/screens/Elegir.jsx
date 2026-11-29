import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronRight, MapPin, ScanLine } from 'lucide-react'
import { useEcos } from '../store'
import { Autor, TipoTag, TopBar } from '../components/ui'
import { nombreLugar } from '../data/lugares'

export default function Elegir() {
  const { lugar: lugarId } = useParams()
  const { historias, lugares, leidas } = useEcos()
  const nav = useNavigate()
  const lugar = lugares.find((l) => l.id === lugarId)

  // Primero las historias que ya leíste; luego el resto
  const lista = [...historias].sort((a, b) => {
    const la = a.partes.some((p) => leidas.includes(p.id)) ? 0 : 1
    const lb = b.partes.some((p) => leidas.includes(p.id)) ? 0 : 1
    return la - lb
  })

  return (
    <main className="min-h-dvh pb-10">
      <TopBar titulo="Continuar una historia" onClose={() => nav('/publicar')} />
      <div className="px-5">
        <div className="flex items-center gap-2 rounded-2xl border border-borde bg-tarjeta p-3">
          <MapPin size={18} className="text-ambar-oscuro" />
          <span className="flex-1 text-[15px] font-semibold">{nombreLugar(lugar)}</span>
          <button
            onClick={() => nav('/escanear?para=continuar', { replace: true })}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-texto2 underline underline-offset-2"
          >
            <ScanLine size={14} /> Cambiar lugar
          </button>
        </div>
        <h2 className="mt-5 text-[22px] font-bold">¿Qué historia quieres continuar?</h2>
        <p className="text-[15px] text-texto2">Tu parte quedará anclada en este lugar.</p>

        <ul className="mt-4 space-y-3">
          {lista.map((h) => {
            const ultima = h.partes.at(-1)
            const lu = lugares.find((l) => l.id === ultima.lugar)
            const leida = h.partes.some((p) => leidas.includes(p.id))
            return (
              <li key={h.id}>
                <Link
                  to={`/continuar/${h.id}/${lugarId}`}
                  className="flex items-center gap-3 rounded-2xl border border-borde bg-tarjeta p-4 active:bg-presionado"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TipoTag tipo={ultima.tipo} />
                      <span className="text-[13px] text-texto2">
                        Parte {h.partes.length} de {h.partes.length}
                      </span>
                      {leida && <span className="text-[12px] font-semibold text-exito">Ya la leíste</span>}
                    </div>
                    <div className="mt-1.5 text-[17px] font-semibold">{h.titulo}</div>
                    <div className="mt-1.5">
                      <Autor autor={ultima.autor} />
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 text-[13px] text-texto2">
                      <MapPin size={13} /> Última parte en {nombreLugar(lu)}
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-texto2" />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
