import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, CircleCheck, Feather, Footprints, ScanLine, Send } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, Cadena, LugarAnclado, Modal, TopBar } from '../components/ui'
import { IDEAS_CONTINUAR, IDEAS_INICIO } from '../data/historias'

const MAX = 800
const MIN = 20

export default function FormEco({ modo }) {
  const { lugar: lugarId, h } = useParams()
  const { lugares, historias, perfil, publicarHistoria, continuarHistoria } = useEcos()
  const nav = useNavigate()
  const lugar = lugares.find((l) => l.id === lugarId)
  const historia = modo === 'continuar' ? historias.find((x) => x.id === h) : null

  const [titulo, setTitulo] = useState('')
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState('vivencia')
  const [descartar, setDescartar] = useState(false)
  const [intento, setIntento] = useState(false)
  const areaRef = useRef(null)

  if (!lugar || (modo === 'continuar' && !historia)) return null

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
    const nuevo = (antes + sep + idea + ' ' + texto.slice(fin)).slice(0, MAX)
    setTexto(nuevo)
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      const p = Math.min(antes.length + sep.length + idea.length + 1, MAX)
      el.setSelectionRange(p, p)
    })
  }

  const publicar = () => {
    setIntento(true)
    if (!listo) return
    if (modo === 'iniciar') {
      const id = publicarHistoria({ lugar: lugar.id, titulo: titulo.trim(), texto: texto.trim(), tipo })
      nav(`/publicado/${id}`, { replace: true })
    } else {
      continuarHistoria(historia.id, { lugar: lugar.id, texto: texto.trim(), tipo })
      nav(`/continuado/${historia.id}`, { replace: true })
    }
  }

  const ideas = modo === 'iniciar' ? IDEAS_INICIO : IDEAS_CONTINUAR
  const cambiarLugar = (
    <button
      onClick={() =>
        nav(modo === 'iniciar' ? '/escanear?para=iniciar' : `/escanear?para=continuar&h=${historia.id}`, { replace: true })
      }
      className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-texto2 underline underline-offset-2"
    >
      <ScanLine size={14} /> Cambiar
    </button>
  )

  return (
    <main className="min-h-dvh pb-32">
      <TopBar titulo={modo === 'iniciar' ? 'Iniciar una historia' : 'Continuar la historia'} onClose={cerrar} />
      <div className="space-y-5 px-5">
        {modo === 'continuar' && (
          <section>
            <p className="text-[12px] font-bold tracking-wider text-ambar-oscuro">CONTINÚAS ESTA HISTORIA</p>
            <h2 className="mt-1 text-[20px] font-bold">{historia.titulo}</h2>
            <div className="mt-3">
              <Cadena
                historia={historia}
                lugares={lugares}
                extra={{ seudonimo: 'Tú', colorDe: perfil.seudonimo, lugar }}
              />
            </div>
          </section>
        )}

        <LugarAnclado
          lugar={lugar}
          sub={modo === 'iniciar' ? 'Tu historia empezará aquí · QR escaneado' : 'Tu parte quedará anclada aquí · QR escaneado'}
          accion={cambiarLugar}
        />

        {modo === 'iniciar' && (
          <div>
            <label htmlFor="titulo" className="text-[15px] font-semibold">
              Título de tu historia
            </label>
            <input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={60}
              placeholder="Ej. La mesa junto a la ventana"
              aria-invalid={intento && faltaTitulo}
              className={`mt-2 h-14 w-full rounded-2xl border-2 bg-tarjeta px-4 text-[17px] outline-none focus:border-ambar ${
                intento && faltaTitulo ? 'border-error' : 'border-borde'
              }`}
            />
            {intento && faltaTitulo && <p className="mt-1 text-[13px] text-error">Ponle un título (mínimo 3 letras).</p>}
          </div>
        )}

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
                <label
                  key={v}
                  className={`relative cursor-pointer rounded-2xl border-2 bg-tarjeta p-3 ${sel ? 'border-tinta' : 'border-borde'}`}
                >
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
        <Boton icono={Send} onClick={publicar} aria-disabled={!listo} className={listo ? '' : '!bg-deshab !text-deshab-texto'}>
          Publicar eco
        </Boton>
      </div>

      <Modal abierto={descartar} onCerrar={() => setDescartar(false)} etiqueta="¿Descartar tu eco?">
        <h2 className="text-[22px] font-bold">¿Descartar tu eco?</h2>
        <p className="mt-1 text-[15px] text-texto2">Perderás lo que escribiste.</p>
        <div className="mt-5 space-y-2">
          <Boton onClick={() => setDescartar(false)}>Seguir escribiendo</Boton>
          <Boton variante="texto" className="!text-error !no-underline" onClick={() => nav(-1)}>
            Descartar
          </Boton>
        </div>
      </Modal>
    </main>
  )
}
