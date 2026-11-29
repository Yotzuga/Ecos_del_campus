import { useNavigate, useParams } from 'react-router-dom'
import { CircleCheck, Map as MapIcon, PenLine } from 'lucide-react'
import { useEcos } from '../store'
import { Avatar, BottomNav, Boton, Cadena, TopBar } from '../components/ui'
import { nombreLugar } from '../data/lugares'
import { useIrAContinuar } from './Eco'

export default function Fin() {
  const { h } = useParams()
  const { historias, lugares } = useEcos()
  const nav = useNavigate()
  const irAContinuar = useIrAContinuar()
  const historia = historias.find((x) => x.id === h)
  if (!historia) return null
  const ultima = historia.partes.at(-1)
  const autores = [...new Set(historia.partes.map((p) => p.autor.seudonimo))]

  return (
    <main className="min-h-dvh pb-[220px]">
      <TopBar titulo={nombreLugar(lugares.find((l) => l.id === ultima.lugar))} onBack={() => nav(-1)} />
      <div className="px-4">
        <Cadena historia={historia} lugares={lugares} todasLeidas />
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-exito-suave px-3 py-1 text-[13px] font-semibold text-exito">
          <CircleCheck size={15} /> {historia.partes.length} de {historia.partes.length} partes leídas
        </p>
        <div className="mt-10 text-center">
          <p className="text-[17px] font-semibold text-ambar-oscuro">«{historia.titulo}»</p>
          <h2 className="mt-2 text-[28px] font-extrabold tracking-tight">¡Leíste toda la historia!</h2>
          <div className="mt-5 flex justify-center -space-x-2">
            {autores.map((a) => (
              <Avatar key={a} seudonimo={a} size={40} borde />
            ))}
          </div>
          <p className="mt-2 text-[15px] text-texto2">
            {autores.length} {autores.length === 1 ? 'estudiante la escribió' : 'estudiantes la escribieron'}
          </p>
          <p className="mx-auto mt-6 max-w-[300px] text-[15px] text-texto2">
            ¿Sabes cómo sigue? Ve a otro lugar del campus, escanea su QR y escribe la siguiente parte.
          </p>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-[84px] z-[800] mx-auto max-w-[430px] space-y-2 bg-papel px-4 pt-3 pb-2">
        <Boton icono={PenLine} onClick={() => irAContinuar(historia.id)}>
          Continuar esta historia
        </Boton>
        <Boton variante="secundario" icono={MapIcon} onClick={() => nav('/mapa')}>
          Volver al mapa
        </Boton>
      </div>
      <BottomNav />
    </main>
  )
}
