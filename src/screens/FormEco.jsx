import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { BookOpen, Check, CircleAlert, CircleCheck, Feather, Footprints, Map as MapIcon, MapPin, ScanLine, Send } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, Cadena, LugarAnclado, Modal, TopBar } from '../components/ui'
import { IDEAS_CONTINUAR, IDEAS_INICIO } from '../data/historias'
import { distancia, historiaLeida, pasaPor, qrReciente } from '../lib'
import { useUbicacion } from '../usePosicion'

const MAX = 800
const MIN = 20

export default function FormEco({ modo }) {
  const { lugar: lugarId, h } = useParams()
  const { lugares, historias, perfil, leidas, ultimoQR, borradores, guardarBorrador, publicarHistoria, continuarHistoria } = useEcos()
  const nav = useNavigate()
  const lugar = lugares.find((l) => l.id === lugarId)
  const historia = modo === 'continuar' ? historias.find((x) => x.id === h) : null
  const claveBorrador = modo === 'continuar' ? `c:${h}` : `i:${lugarId}`
  const borrador = borradores[claveBorrador]

  const [titulo, setTitulo] = useState(borrador?.titulo ?? '')
  const [texto, setTexto] = useState(borrador?.texto ?? '')
  const [tipo, setTipo] = useState(borrador?.tipo ?? 'vivencia')
  const [descartar, setDescartar] = useState(false)
  const [intento, setIntento] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [conflicto, setConflicto] = useState(null) // { n }
  const areaRef = useRef(null)
  const { pos } = useUbicacion()
  const partesAlAbrir = useRef(historia?.partes.length)
  // Las reglas se revisan al abrir (si llega una parte nueva mientras escribe, no lo sacamos del formulario)
  const [reglaAlAbrir] = useState(() =>
    historia ? { leida: historiaLeida(historia, leidas), pasa: pasaPor(historia, lugarId) } : null,
  )

  // Si llega una parte nueva mientras escribe, se avisa antes de publicar
  useEffect(() => {
    if (historia && partesAlAbrir.current == null) partesAlAbrir.current = historia.partes.length
  }, [historia])

  if (!lugar || (modo === 'continuar' && !historia)) return null

  // Solo se publica si demostró que está en el lugar (QR, código o GPS en los últimos 15 min)
  if (qrReciente(ultimoQR) !== lugar.id) {
    return <Navigate to={`/anclar?para=${modo}${historia ? `&h=${historia.id}` : ''}&lugar=${lugar.id}`} replace />
  }

  const cambiarLugar = () => nav(`/anclar?para=${modo}${historia ? `&h=${historia.id}` : ''}`, { replace: true })

  // Reglas para continuar
  if (modo === 'continuar' && !conflicto) {
    const regla = reglaAlAbrir ?? { leida: historiaLeida(historia, leidas), pasa: pasaPor(historia, lugar.id) }
    if (!regla.leida)
      return (
        <Aviso
          titulo="Primero lee toda la historia"
          texto="Para continuarla tienes que haber leído todas sus partes. Sigue la ruta desde el mapa."
          principal={{ txt: 'Ver la historia', icono: BookOpen, ir: () => nav(`/eco/${historia.id}/0`) }}
          secundario={{ txt: 'Volver', ir: () => nav(-1) }}
        />
      )
    if (regla.pasa)
      return (
        <Aviso
          titulo="La historia ya está en este lugar"
          texto={`Tu parte debe estar en otro punto del campus. Ve a otro lugar y escanea su QR.`}
          principal={{ txt: 'Elegir otro punto', icono: MapIcon, ir: cambiarLugar }}
          secundario={{ txt: 'Volver', ir: () => nav(-1) }}
        />
      )
  }

  const sucio = titulo.trim() || texto.trim()
  const faltaTitulo = modo === 'iniciar' && titulo.trim().length < 3
  const faltaTexto = texto.trim().length < MIN
  const listo = !faltaTitulo && !faltaTexto

  const cerrar = () => (sucio ? setDescartar(true) : nav(-1))

  const insertarIdea = (idea) => {
    const el = areaRef.current
    const ini = el?.selectionStart ?? texto.length
    const fin = el?.selectionEnd ?? texto.length
    const antes = texto.slice(0, ini)
    const sep = antes && !/\s$/.test(antes) ? ' ' : ''
    setTexto((antes + sep + idea + ' ' + texto.slice(fin)).slice(0, MAX))
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      const p = Math.min(antes.length + sep.length + idea.length + 1, MAX)
      el.setSelectionRange(p, p)
    })
  }

  const publicar = async () => {
    setIntento(true)
    if (!listo || enviando) return
    setEnviando(true)
    setError(null)
    // Posición exacta donde se escribió (solo si está cerca del letrero): así el eco "orbita" el punto
    const exacta = pos && distancia(pos, lugar.coords) <= 60 ? [+pos[0].toFixed(6), +pos[1].toFixed(6)] : null
    const datos = { titulo: titulo.trim(), texto: texto.trim(), tipo, lugar: lugar.id, pos: exacta }
    try {
      if (modo === 'iniciar') {
        const id = await publicarHistoria(datos)
        guardarBorrador(claveBorrador, null)
        nav(`/publicado/${id}`, { replace: true })
      } else {
        await continuarHistoria(historia, { ...datos, titulo: datos.titulo || undefined })
        guardarBorrador(claveBorrador, null)
        nav(`/continuado/${historia.id}`, { replace: true })
      }
    } catch (e) {
      guardarBorrador(claveBorrador, { titulo, texto, tipo })
      if (e?.codigo === 'conflicto') setConflicto({ n: historia.partes.length + 1 })
      else
        setError(
          navigator.onLine === false
            ? 'Sin conexión. Tu texto quedó guardado en este celular: vuelve a publicar cuando tengas señal.'
            : 'No se pudo publicar. Tu texto quedó guardado; inténtalo otra vez.',
        )
    } finally {
      setEnviando(false)
    }
  }

  const ideas = modo === 'iniciar' ? IDEAS_INICIO : IDEAS_CONTINUAR
  const llegóOtra = modo === 'continuar' && partesAlAbrir.current != null && historia.partes.length > partesAlAbrir.current

  return (
    <main className="min-h-dvh pb-32">
      <TopBar titulo={modo === 'iniciar' ? 'Iniciar una historia' : 'Continuar la historia'} onClose={cerrar} />
      <div className="space-y-5 px-5">
        {modo === 'continuar' && (
          <section>
            <p className="text-[12px] font-bold tracking-wider text-ambar-oscuro">CONTINÚAS ESTA HISTORIA</p>
            <h2 className="mt-1 text-[20px] font-bold">{historia.titulo}</h2>
            <div className="mt-3">
              <Cadena historia={historia} lugares={lugares} extra={{ seudonimo: 'Tú', colorDe: perfil.seudonimo, lugar }} />
            </div>
          </section>
        )}

        <LugarAnclado
          lugar={lugar}
          sub={modo === 'iniciar' ? 'Tu historia empezará aquí · verificado' : 'Tu parte quedará anclada aquí · verificado'}
          accion={
            <button
              onClick={cambiarLugar}
              className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-texto2 underline underline-offset-2"
            >
              <ScanLine size={14} /> Cambiar
            </button>
          }
        />

        <div>
          <label htmlFor="titulo" className="text-[15px] font-semibold">
            {modo === 'iniciar' ? 'Título de tu historia' : 'Título de tu parte (opcional)'}
          </label>
          <input
            id="titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={60}
            placeholder={modo === 'iniciar' ? 'Ej. La mesa junto a la ventana' : 'Ej. La butaca vacía'}
            aria-invalid={intento && faltaTitulo}
            className={`mt-2 h-14 w-full rounded-2xl border-2 bg-tarjeta px-4 text-[17px] outline-none focus:border-ambar ${
              intento && faltaTitulo ? 'border-error' : 'border-borde'
            }`}
          />
          {intento && faltaTitulo && <p className="mt-1 text-[13px] text-error">Ponle un título (mínimo 3 letras).</p>}
        </div>

        <div>
          <label htmlFor="texto" className="text-[15px] font-semibold">
            {modo === 'iniciar' ? 'Escribe el primer fragmento' : 'Tu parte de la historia'}
          </label>
          <textarea
            id="texto"
            ref={areaRef}
            value={texto}
            onChange={(e) => setTexto(e.target.value.slice(0, MAX))}
            rows={6}
            placeholder={modo === 'iniciar' ? '¿Qué pasó (o qué imaginas) en este lugar?' : '¿Cómo sigue la historia en este lugar?'}
            aria-invalid={intento && faltaTexto}
            aria-describedby="contador"
            className={`mt-2 w-full resize-none rounded-2xl border-2 bg-tarjeta p-4 text-[17px] leading-relaxed outline-none focus:border-ambar ${
              intento && faltaTexto ? 'border-error' : 'border-borde'
            }`}
          />
          <p id="contador" className={`mt-1 text-[13px] ${intento && faltaTexto ? 'text-error' : 'text-texto2'}`}>
            {texto.length} / {MAX} caracteres
            {intento && faltaTexto && ` · escribe al menos ${MIN}`}
          </p>
        </div>

        <div>
          <p className="text-[15px] font-semibold">Ideas para empezar</p>
          <p className="text-[13px] text-texto2">Toca una idea para insertarla en tu texto</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ideas.map((idea) => {
              const usada = texto.includes(idea)
              return (
                <button
                  key={idea}
                  onClick={() => insertarIdea(idea)}
                  className={`flex items-start gap-1.5 rounded-xl border p-3 text-left text-[14px] ${
                    usada ? 'border-tinta bg-tinta text-white' : 'border-borde bg-tarjeta active:bg-presionado'
                  }`}
                >
                  {usada && <Check size={16} className="mt-0.5 shrink-0 text-ambar" />}
                  {idea}
                </button>
              )
            })}
          </div>
        </div>

        <fieldset>
          <legend className="text-[15px] font-semibold">¿Qué tipo de eco es?</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[
              { v: 'vivencia', t: 'Vivencia', s: 'Algo que te pasó de verdad.', I: Footprints, c: 'bg-ambar-suave text-ambar-oscuro' },
              { v: 'relato', t: 'Relato', s: 'Una historia creada a partir del lugar.', I: Feather, c: 'bg-relato-suave text-relato-texto' },
            ].map(({ v, t, s, I, c }) => {
              const sel = tipo === v
              return (
                <label key={v} className={`relative cursor-pointer rounded-2xl border-2 bg-tarjeta p-3 ${sel ? 'border-tinta' : 'border-borde'}`}>
                  <input type="radio" name="tipo" value={v} checked={sel} onChange={() => setTipo(v)} className="sr-only" />
                  <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium ${c}`}>
                    <I size={14} aria-hidden /> {t}
                  </span>
                  <span
                    className={`absolute top-3 right-3 grid size-6 place-items-center rounded-full border-2 ${sel ? 'border-tinta bg-tinta text-white' : 'border-borde'}`}
                    aria-hidden
                  >
                    {sel && <CircleCheck size={16} />}
                  </span>
                  <span className="mt-2 block text-[13px] text-texto2">{s}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-[800] mx-auto max-w-[430px] bg-papel px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-6px_16px_rgb(245_241_232)]">
        {llegóOtra && (
          <p className="mb-2 rounded-xl bg-ambar-suave px-3 py-2 text-[13px] font-medium text-ambar-oscuro">
            Alguien agregó una parte mientras escribías. Tu parte irá después de la suya.
          </p>
        )}
        {error && (
          <p className="mb-2 flex items-start gap-1.5 rounded-xl bg-error-suave px-3 py-2 text-[13px] text-error" role="alert">
            <CircleAlert size={16} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}
        <Boton icono={Send} onClick={publicar} aria-disabled={!listo || enviando} className={listo && !enviando ? '' : '!bg-deshab !text-deshab-texto'}>
          {enviando ? 'Publicando…' : 'Publicar eco'}
        </Boton>
      </div>

      <Modal abierto={descartar} onCerrar={() => setDescartar(false)} etiqueta="¿Descartar tu eco?">
        <h2 className="text-[22px] font-bold">¿Descartar tu eco?</h2>
        <p className="mt-1 text-[15px] text-texto2">Perderás lo que escribiste.</p>
        <div className="mt-5 space-y-2">
          <Boton onClick={() => setDescartar(false)}>Seguir escribiendo</Boton>
          <Boton
            variante="texto"
            className="!text-error !no-underline"
            onClick={() => {
              guardarBorrador(claveBorrador, null)
              nav(-1)
            }}
          >
            Descartar
          </Boton>
        </div>
      </Modal>

      <Modal abierto={!!conflicto} onCerrar={() => setConflicto(null)} etiqueta="Alguien acaba de continuar esta historia">
        <span className="grid size-12 place-items-center rounded-full bg-ambar-suave text-ambar-oscuro">
          <CircleAlert size={24} />
        </span>
        <h2 className="mt-3 text-[22px] font-bold">Alguien acaba de continuar esta historia</h2>
        <p className="mt-1 text-[15px] text-texto2">
          Otra persona publicó la Parte {conflicto?.n} hace un momento. Léela y continúa desde ahí: tu texto quedó guardado.
        </p>
        <div className="mt-5 space-y-2">
          <Boton icono={BookOpen} onClick={() => nav(`/eco/${historia.id}/${(conflicto?.n ?? 1) - 1}`, { replace: true })}>
            Leer la nueva parte
          </Boton>
          <Boton variante="secundario" onClick={() => nav('/mapa')}>
            Guardar mi texto y volver
          </Boton>
        </div>
      </Modal>
    </main>
  )
}

function Aviso({ titulo, texto, principal, secundario }) {
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-16 pb-[max(20px,env(safe-area-inset-bottom))]">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-ambar-suave text-ambar-oscuro">
        <MapPin size={28} />
      </span>
      <h1 className="mt-5 text-center text-[24px] font-bold">{titulo}</h1>
      <p className="mt-2 text-center text-[15px] text-texto2">{texto}</p>
      <div className="mt-auto space-y-2">
        <Boton icono={principal.icono} onClick={principal.ir}>
          {principal.txt}
        </Boton>
        <Boton variante="secundario" onClick={secundario.ir}>
          {secundario.txt}
        </Boton>
      </div>
    </main>
  )
}
