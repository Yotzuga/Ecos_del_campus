import { useNavigate, useParams } from 'react-router-dom'
import { CircleCheck, MapPin, Map as MapIcon } from 'lucide-react'
import { useEcos } from '../store'
import { Autor, Boton, Cadena, CheckGrande, TipoTag } from '../components/ui'
import { nombreLugar } from '../data/lugares'

export default function Publicado({ modo }) {
  const { h } = useParams()
  const { historias, lugares } = useEcos()
  const nav = useNavigate()
  const historia = historias.find((x) => x.id === h)
  if (!historia) return null
  const parte = historia.partes.at(-1)
  const idx = historia.partes.length - 1
  const lugar = lugares.find((l) => l.id === parte.lugar)

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-12 pb-[max(20px,env(safe-area-inset-bottom))]">
      <CheckGrande />
      <h1 className="mt-6 text-center text-[26px] leading-tight font-extrabold tracking-tight" aria-live="polite">
        {modo === 'iniciar' ? `¡Tu historia empezó en ${nombreLugar(lugar)}!` : '¡Eco publicado!'}
      </h1>
      <p className="mt-2 text-center text-[15px] text-texto2">
        {modo === 'iniciar'
          ? 'Otros estudiantes podrán leerla al escanear el QR de este lugar y continuarla en otro.'
          : `Tu eco quedó anclado en ${nombreLugar(lugar)}. Quien escanee el QR de ese lugar podrá leerlo y continuarlo.`}
      </p>

      {modo === 'continuar' && (
        <div className="mt-6">
          <Cadena historia={historia} lugares={lugares} actual={idx} />
        </div>
      )}

      <article className="mt-5 rounded-3xl border-2 border-exito/50 bg-tarjeta p-4">
        <div className="flex items-center justify-between">
          <TipoTag tipo={parte.tipo} />
          <span className="flex items-center gap-1 text-[13px] font-medium text-exito">
            <CircleCheck size={15} /> Publicado ahora
          </span>
        </div>
        <h2 className="mt-3 text-[20px] font-bold">{historia.titulo}</h2>
        <div className="mt-2">
          <Autor autor={parte.autor} />
        </div>
        <p className="mt-3 flex items-center gap-1 border-t border-borde pt-3 text-[13px] text-texto2">
          <MapPin size={14} /> {nombreLugar(lugar)} · Parte {idx + 1}
          {modo === 'continuar' && ` de ${historia.partes.length}`}
        </p>
      </article>

      <div className="mt-auto space-y-2 pt-8">
        <Boton icono={MapIcon} onClick={() => nav(`/mapa?lugar=${lugar.id}`)}>
          {modo === 'iniciar' ? 'Volver al mapa' : 'Ver en el mapa'}
        </Boton>
        <Boton variante="secundario" onClick={() => nav(`/eco/${historia.id}/${idx}`)}>
          Leer mi eco
        </Boton>
      </div>
    </main>
  )
}
