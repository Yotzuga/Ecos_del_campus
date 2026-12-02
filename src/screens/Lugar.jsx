import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronRight, Keyboard, Lock, LockOpen, PenLine, Route, ScanLine } from 'lucide-react'
import { useEcos } from '../store'
import { Autor, BottomNav, Boton, TipoTag, TopBar } from '../components/ui'
import { colorAutor, leerSiguiendo, partesEnLugar, qrReciente } from '../lib'
import { nombreLugar } from '../data/lugares'
import { useIrAPublicar } from '../navegacion'

/**
 * Destino de cada QR: #/lugar/<id>?c=<código>.
 * Solo desbloquea si el enlace trae el código correcto (o si viene del escáner, del código o del GPS).
 */
export default function Lugar() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { state } = useLocation()
  const { lugares, historias, desbloquear, ultimoQR, leidas } = useEcos()
  const nav = useNavigate()
  const ir = useIrAPublicar()
  const lugar = lugares.find((l) => l.id === id)
  const todas = lugar ? partesEnLugar(historias, lugar.id) : []
  // Historia que venía siguiendo: por la dirección (?siguiente=) o recordada al abrir el QR con la cámara
  const recordada = leerSiguiendo()
  const sigue = params.get('sigue') || params.get('siguiente') || recordada?.h || null
  const esSeguida = (x) => x.historia.id === sigue
  const partes = [...todas.filter(esSeguida), ...todas.filter((x) => !esSeguida(x))]
  const hecho = useRef(false)

  const c = (params.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  const verificado = !!lugar && (state?.verificado || c === lugar.codigo)
  const abierto = verificado || (lugar && qrReciente(ultimoQR) === lugar.id)

  useEffect(() => {
    if (!lugar || !verificado || hecho.current) return
    hecho.current = true
    desbloquear(lugar.id)
    const para = params.get('para')
    const h = params.get('h')
    const r = { replace: true }
    if (para === 'iniciar') nav(`/iniciar/${lugar.id}`, r)
    else if (para === 'continuar' && h) nav(`/continuar/${h}/${lugar.id}`, r)
    else if (para === 'continuar') nav(`/elegir?lugar=${lugar.id}`, r)
    else if (partes.length === 1) nav(`/eco/${partes[0].historia.id}/${partes[0].idx}`, r)
    else nav(`/lugar/${lugar.id}${sigue && partes.some(esSeguida) ? `?sigue=${sigue}` : ''}`, r) // limpia el código de la dirección
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lugar, verificado, params, partes, desbloquear, nav, sigue])

  if (!lugar)
    return (
      <main className="min-h-dvh p-6">
        <p className="text-[17px]">Este QR no corresponde a ningún lugar.</p>
        <Link to="/mapa" className="mt-4 inline-block underline">
          Volver al mapa
        </Link>
      </main>
    )

  if (!abierto)
    return (
      <main className="flex min-h-dvh flex-col">
        <TopBar titulo={nombreLugar(lugar)} onBack={() => nav('/mapa')} />
        <div className="flex-1 px-5 pt-6 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-tinta text-ambar">
            <Lock size={28} />
          </span>
          <h2 className="mt-4 text-[24px] font-bold">Este lugar está bloqueado</h2>
          <p className="mt-1 text-[15px] text-texto2">Escanea el QR del letrero o escribe el código que aparece debajo.</p>
        </div>
        <div className="space-y-2 px-5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <Boton icono={ScanLine} onClick={() => nav('/escanear')}>
            Escanear QR
          </Boton>
          <Boton variante="secundario" icono={Keyboard} onClick={() => nav('/codigo')}>
            Escribir código
          </Boton>
        </div>
      </main>
    )

  return (
    <main className="min-h-dvh pb-32">
      <TopBar titulo={nombreLugar(lugar)} onBack={() => nav('/mapa')} />
      <div className="px-5">
        <p className="flex items-center gap-2 rounded-xl bg-exito-suave px-3 py-2 text-[14px] font-medium text-exito">
          <LockOpen size={16} /> Desbloqueaste {nombreLugar(lugar)}
        </p>
        {partes.length === 0 ? (
          <>
            <h2 className="mt-6 text-[22px] font-bold">Aún no hay ecos aquí</h2>
            <p className="text-[15px] text-texto2">Sé el primero en contar algo en este lugar.</p>
          </>
        ) : (
          <h2 className="mt-5 text-[22px] font-bold">
            {partes.length} {partes.length === 1 ? 'eco' : 'ecos'} en este lugar
          </h2>
        )}
        <ul className="mt-3 space-y-3">
          {partes.map(({ historia, parte, idx }) => {
            const seguida = historia.id === sigue
            const { color, suave } = colorAutor(historia.partes[0].autor.seudonimo)
            return (
            <li key={parte.id}>
              <Link
                to={`/eco/${historia.id}/${idx}`}
                className={`flex items-center gap-3 rounded-2xl bg-tarjeta p-4 active:bg-presionado ${seguida ? 'border-[3px] shadow-md' : 'border border-borde'}`}
                style={seguida ? { borderColor: color, background: suave } : undefined}
              >
                <div className="min-w-0 flex-1">
                  {seguida && (
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-tinta px-2.5 py-1 text-[12px] font-bold text-white">
                      <Route size={13} aria-hidden /> Estás siguiendo esta historia
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <TipoTag tipo={parte.tipo} />
                    <span className="text-[13px] text-texto2">
                      Parte {idx + 1} de {historia.partes.length}
                    </span>
                    {(parte.propia || leidas.includes(parte.id)) && <span className="text-[12px] font-semibold text-exito">Leído</span>}
                  </div>
                  <div className="mt-1.5 text-[17px] font-semibold">{parte.titulo ?? historia.titulo}</div>
                  {idx > 0 && (
                    <div className="mt-0.5 text-[13px] text-texto2">
                      Continúa «{historia.titulo}» de {historia.partes[0].autor.seudonimo}
                    </div>
                  )}
                  <div className="mt-1.5">
                    <Autor autor={parte.autor} />
                  </div>
                </div>
                <ChevronRight size={20} className="text-texto2" />
              </Link>
            </li>
            )
          })}
        </ul>
        <Boton variante={partes.length ? 'secundario' : 'primario'} icono={PenLine} className="mt-5" onClick={() => ir.iniciar(lugar.id)}>
          Iniciar una historia aquí
        </Boton>
      </div>
      <BottomNav />
    </main>
  )
}
