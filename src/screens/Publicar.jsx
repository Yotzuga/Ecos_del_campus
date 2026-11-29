import { useNavigate } from 'react-router-dom'
import { ArrowRight, Link2, PenLine, ScanLine } from 'lucide-react'
import { useEcos } from '../store'
import { BottomNav } from '../components/ui'
import { qrReciente } from '../lib'
import { nombreLugar } from '../data/lugares'

export default function Publicar() {
  const { ultimoQR, lugares } = useEcos()
  const nav = useNavigate()
  const aqui = qrReciente(ultimoQR)
  const lugarAqui = lugares.find((l) => l.id === aqui)

  const opciones = [
    {
      titulo: 'Iniciar una historia aquí',
      sub: 'Escribe el primer fragmento de una historia en este lugar.',
      Icono: PenLine,
      claro: true,
      ir: () => nav(aqui ? `/iniciar/${aqui}` : '/anclar?para=iniciar'),
    },
    {
      titulo: 'Continuar una historia',
      sub: 'Agrega la siguiente parte a la historia de otro estudiante.',
      Icono: Link2,
      ir: () => nav(aqui ? `/elegir?lugar=${aqui}` : '/elegir'),
    },
  ]

  return (
    <main className="min-h-dvh px-5 pt-[max(28px,env(safe-area-inset-top))] pb-32">
      <h1 className="text-[28px] font-extrabold tracking-tight">¿Qué quieres contar?</h1>
      <p className="mt-1 text-[15px] text-texto2">Cada eco es un fragmento de historia anclado a un lugar.</p>

      <div className="mt-6 space-y-4">
        {opciones.map(({ titulo, sub, Icono, claro, ir }) => (
          <button
            key={titulo}
            onClick={ir}
            className="w-full rounded-3xl border border-borde bg-tarjeta p-5 text-left active:bg-presionado"
          >
            <div className="flex items-start justify-between">
              <span
                className={`grid size-12 place-items-center rounded-2xl ${claro ? 'bg-ambar-suave text-ambar-oscuro' : 'bg-tinta text-ambar'}`}
              >
                <Icono size={22} aria-hidden />
              </span>
              <span className="grid size-9 place-items-center rounded-full bg-presionado" aria-hidden>
                <ArrowRight size={18} />
              </span>
            </div>
            <span className="mt-4 block text-[20px] font-bold">{titulo}</span>
            <span className="mt-1 block text-[15px] text-texto2">{sub}</span>
          </button>
        ))}
      </div>

      <p className="mt-6 flex items-center gap-3 rounded-2xl bg-ambar-suave p-4 text-[14px] text-ambar-oscuro">
        <ScanLine size={22} className="shrink-0" aria-hidden />
        {lugarAqui ? (
          <span>
            Escaneaste el QR de <b>{nombreLugar(lugarAqui)}</b>. Tu eco quedará anclado ahí.
          </span>
        ) : (
          <span>Tu eco quedará anclado en un punto del campus. Lo eliges en el mapa y demuestras que estás ahí (QR, código o GPS).</span>
        )}
      </p>
      <BottomNav />
    </main>
  )
}
