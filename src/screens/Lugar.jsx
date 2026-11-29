import { useEffect, useRef } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronRight, LockOpen, PenLine } from 'lucide-react'
import { useEcos } from '../store'
import { Autor, BottomNav, Boton, TipoTag, TopBar } from '../components/ui'
import { partesEnLugar } from '../lib'
import { nombreLugar } from '../data/lugares'

/**
 * Destino de cada QR: #/lugar/<id>.
 * Desbloquea el lugar y lleva al eco (o a publicar, según desde dónde se escaneó).
 */
export default function Lugar() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { lugares, historias, desbloquear, leidas } = useEcos()
  const nav = useNavigate()
  const lugar = lugares.find((l) => l.id === id)
  const partes = lugar ? partesEnLugar(historias, lugar.id) : []
  const hecho = useRef(false)

  useEffect(() => {
    if (!lugar || hecho.current) return
    hecho.current = true
    desbloquear(lugar.id)
    const para = params.get('para')
    const h = params.get('h')
    if (para === 'iniciar') nav(`/iniciar/${lugar.id}`, { replace: true })
    else if (para === 'continuar' && h) nav(`/continuar/${h}/${lugar.id}`, { replace: true })
    else if (para === 'continuar') nav(`/elegir/${lugar.id}`, { replace: true })
    else if (partes.length === 1) nav(`/eco/${partes[0].historia.id}/${partes[0].idx}?qr=1`, { replace: true })
    // con varios ecos se muestra la lista de abajo
  }, [lugar, params, partes, desbloquear, nav])

  if (!lugar)
    return (
      <main className="min-h-dvh p-6">
        <p className="text-[17px]">Este QR no corresponde a ningún lugar.</p>
        <Link to="/mapa" className="mt-4 inline-block underline">
          Volver al mapa
        </Link>
      </main>
    )

  return (
    <main className="min-h-dvh pb-32">
      <TopBar titulo={nombreLugar(lugar)} onBack={() => nav('/mapa')} />
      <div className="px-5">
        <p className="flex items-center gap-2 rounded-xl bg-exito-suave px-3 py-2 text-[14px] font-medium text-exito">
          <LockOpen size={16} /> Desbloqueado con el QR de {nombreLugar(lugar)}
        </p>
        <h2 className="mt-5 text-[22px] font-bold">
          {partes.length} {partes.length === 1 ? 'eco' : 'ecos'} en este lugar
        </h2>
        <ul className="mt-3 space-y-3">
          {partes.map(({ historia, parte, idx }) => (
            <li key={parte.id}>
              <Link
                to={`/eco/${historia.id}/${idx}`}
                className="flex items-center gap-3 rounded-2xl border border-borde bg-tarjeta p-4 active:bg-presionado"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <TipoTag tipo={parte.tipo} />
                    <span className="text-[13px] text-texto2">
                      Parte {idx + 1} de {historia.partes.length}
                    </span>
                    {leidas.includes(parte.id) && <span className="text-[12px] font-semibold text-exito">Leído</span>}
                  </div>
                  <div className="mt-1.5 text-[17px] font-semibold">{parte.titulo ?? historia.titulo}</div>
                  <div className="mt-1.5">
                    <Autor autor={parte.autor} />
                  </div>
                </div>
                <ChevronRight size={20} className="text-texto2" />
              </Link>
            </li>
          ))}
        </ul>
        <Boton variante="secundario" icono={PenLine} className="mt-5" onClick={() => nav(`/iniciar/${lugar.id}`)}>
          Iniciar una historia aquí
        </Boton>
      </div>
      <BottomNav />
    </main>
  )
}
