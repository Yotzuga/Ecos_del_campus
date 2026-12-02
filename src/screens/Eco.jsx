import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CircleCheck, Footprints, Lock, LockOpen, Map as MapIcon, Navigation, PenLine, Route, ScanLine, Trash2 } from 'lucide-react'
import { useEcos } from '../store'
import { Autor, BottomNav, Boton, Cadena, Modal, TipoTag, TopBar } from '../components/ui'
import { colorAutor, partesPorLeer, puedeLeer } from '../lib'
import { useIrAPublicar } from '../navegacion'
import ContinuarBloqueado from '../components/ContinuarBloqueado'
import { nombreLugar } from '../data/lugares'

export default function Eco() {
  const { h, i } = useParams()
  const idx = Number(i)
  const { historias, lugares, ultimoQR, leidas, marcarLeida, perfil, eliminarParte, cambiarLetra, tamLetra = 17 } = useEcos()
  const [borrar, setBorrar] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [errorBorrar, setErrorBorrar] = useState(null)
  const nav = useNavigate()
  const ir = useIrAPublicar()
  const [bloqueo, setBloqueo] = useState(false)

  const historia = historias.find((x) => x.id === h)
  const parte = historia?.partes[idx]
  const lugar = parte && lugares.find((l) => l.id === parte.lugar)
  const abierta = puedeLeer(parte, ultimoQR, leidas)

  useEffect(() => {
    if (abierta) marcarLeida(parte.id)
  }, [abierta, parte, marcarLeida])

  if (!historia || !parte)
    return (
      <main className="min-h-dvh p-6">
        <p>No encontramos este eco.</p>
        <Link to="/mapa" className="mt-3 inline-block underline">
          Volver al mapa
        </Link>
      </main>
    )

  const n = historia.partes.length
  const esUltima = idx === n - 1
  const bloqueada = (p) => !puedeLeer(p, ultimoQR, leidas)
  const todasLeidas = historia.partes.every((p) => p.propia || leidas.includes(p.id) || (p === parte && abierta))
  const { color } = colorAutor(parte.autor.seudonimo)

  const continuar = () => {
    if (!ir.continuar(historia)) setBloqueo(true)
  }

  // Ir a cualquier parte de la cadena (adelante o atrás): si se puede leer, se abre;
  // si no, se muestra en el mapa cómo llegar.
  const irAParte = (j) => {
    if (j === idx) return
    const p = historia.partes[j]
    if (!bloqueada(p)) nav(`/eco/${historia.id}/${j}`)
    else nav(`/mapa?siguiente=${historia.id}&parte=${j}`)
  }
  const seguir = () => irAParte(idx + 1)

  return (
    <main className="min-h-dvh pb-[220px]">
      <TopBar
        titulo={nombreLugar(lugar)}
        onBack={() => nav('/mapa')}
        derecha={
          parte.propia && !parte.pendiente ? (
            <button
              onClick={() => setBorrar(true)}
              className="grid size-11 place-items-center rounded-full text-error active:bg-presionado"
              aria-label="Eliminar mi eco"
            >
              <Trash2 size={20} />
            </button>
          ) : null
        }
      />
      <div className="px-4">
        <Cadena historia={historia} lugares={lugares} actual={idx} bloqueada={bloqueada} onParte={irAParte} />

        {!abierta ? (
          <section className="mt-6 rounded-3xl border border-borde bg-tarjeta p-5">
            <TipoTag tipo={parte.tipo} />
            <h2 className="mt-3 text-[24px] leading-tight font-bold">{parte.titulo ?? historia.titulo}</h2>
            <div className="mt-3">
              <Autor autor={parte.autor} />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-tinta p-3 text-[14px] text-white">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
                <Lock size={17} aria-hidden />
              </span>
              Ve a {nombreLugar(lugar)} y escanea su código QR para leer esta parte
            </div>
            <div className="mt-4 grid gap-2">
              <Boton icono={Navigation} onClick={() => nav(`/mapa?siguiente=${historia.id}&parte=${idx}`)}>
                Cómo llegar
              </Boton>
              <Boton variante="secundario" icono={ScanLine} onClick={() => nav(`/escanear?siguiente=${historia.id}&parte=${idx}`)}>
                Escanear QR
              </Boton>
            </div>
          </section>
        ) : (
          <article className="mt-4">
            <p className="flex items-center gap-2 rounded-xl bg-exito-suave px-3 py-2 text-[13px] font-medium text-exito">
              <LockOpen size={15} aria-hidden />
              {parte.propia ? 'Escrito por ti en ' : 'Desbloqueado con el QR de '}
              {nombreLugar(lugar)}
            </p>
            <p className="mt-2 flex items-center gap-2 text-[13px] text-texto2">
              <Footprints size={15} aria-hidden /> Detente para leer: no leas mientras caminas.
            </p>
            <div className="mt-4 flex items-center justify-between">
              <TipoTag tipo={parte.tipo} />
              <span className="flex items-center gap-1" role="group" aria-label="Tamaño del texto">
                <button onClick={() => cambiarLetra(-1)} className="grid h-11 min-w-11 place-items-center rounded-lg border border-borde px-2 text-[14px] font-bold active:bg-presionado" aria-label="Letra más pequeña">
                  A−
                </button>
                <button onClick={() => cambiarLetra(1)} className="grid h-11 min-w-11 place-items-center rounded-lg border border-borde px-2 text-[18px] font-bold active:bg-presionado" aria-label="Letra más grande">
                  A+
                </button>
              </span>
            </div>
            <h2 className="mt-3 text-[28px] leading-tight font-extrabold tracking-tight">{parte.titulo ?? historia.titulo}</h2>
            {idx > 0 && <p className="mt-1 text-[14px] text-texto2">Continuación de «{historia.titulo}»</p>}
            <div className="mt-3">
              <Autor autor={parte.autor} esTu={parte.autor.seudonimo === perfil?.seudonimo && parte.propia} />
            </div>
            <p className="mt-5 border-l-4 pl-4 leading-relaxed whitespace-pre-line" style={{ borderColor: color, fontSize: tamLetra }}>
              {parte.texto}
            </p>

            {esUltima && n > 1 && todasLeidas && (
              <Link
                to={`/fin/${historia.id}`}
                className="mt-6 flex items-center gap-2 rounded-2xl border border-exito/30 bg-exito-suave p-3 text-[14px] font-semibold text-exito"
              >
                <CircleCheck size={18} /> ¡Leíste toda la historia! Ver resumen →
              </Link>
            )}
          </article>
        )}
      </div>

      {abierta && (
        <div className="fixed inset-x-0 bottom-[84px] z-[800] mx-auto max-w-[430px] space-y-2 bg-gradient-to-t from-papel via-papel to-papel/0 px-4 pt-6 pb-2">
          {!esUltima ? (
            <>
              <Boton icono={Route} onClick={seguir}>
                Seguir al siguiente lugar
              </Boton>
              <Boton variante="secundario" icono={PenLine} onClick={continuar}>
                Continuar esta historia
              </Boton>
            </>
          ) : (
            <>
              <Boton icono={PenLine} onClick={continuar}>
                Continuar esta historia
              </Boton>
              <Boton variante="secundario" icono={MapIcon} onClick={() => nav('/mapa')}>
                Volver al mapa
              </Boton>
            </>
          )}
        </div>
      )}
      <Modal abierto={borrar} onCerrar={() => setBorrar(false)} etiqueta="¿Eliminar tu eco?">
        {esUltima ? (
          <>
            <h2 className="text-[22px] font-bold">¿Eliminar tu eco?</h2>
            <p className="mt-1 text-[15px] text-texto2">
              {historia.partes.length === 1 ? 'Se borrará la historia completa.' : 'Se borrará tu parte; las anteriores se mantienen.'} No se puede deshacer.
            </p>
            {errorBorrar && <p className="mt-2 text-[13px] text-error">{errorBorrar}</p>}
            <div className="mt-5 space-y-2">
              <Boton
                className="!bg-error !text-white"
                icono={Trash2}
                disabled={borrando}
                onClick={async () => {
                  setBorrando(true)
                  setErrorBorrar(null)
                  try {
                    await eliminarParte(historia, parte)
                    nav('/mapa', { replace: true })
                  } catch {
                    setErrorBorrar('No se pudo eliminar. Revisa tu conexión e inténtalo otra vez.')
                    setBorrando(false)
                  }
                }}
              >
                {borrando ? 'Eliminando…' : 'Eliminar'}
              </Boton>
              <Boton variante="secundario" onClick={() => setBorrar(false)}>
                Cancelar
              </Boton>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-[22px] font-bold">No puedes eliminar este eco</h2>
            <p className="mt-1 text-[15px] text-texto2">
              Otros estudiantes ya continuaron la historia a partir de tu parte. Si la borras, su historia quedaría incompleta.
            </p>
            <Boton className="mt-5" variante="secundario" onClick={() => setBorrar(false)}>
              Entendido
            </Boton>
          </>
        )}
      </Modal>
      <ContinuarBloqueado
        abierto={bloqueo}
        faltan={partesPorLeer(historia, leidas)}
        onCerrar={() => setBloqueo(false)}
        onSeguir={
          esUltima
            ? null
            : () => {
                setBloqueo(false)
                seguir()
              }
        }
      />
      <BottomNav />
    </main>
  )
}
