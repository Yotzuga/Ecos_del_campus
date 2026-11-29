import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { CircleCheck, Compass, Dices, Sprout } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, TopBar } from '../components/ui'
import { SEUDONIMO_RE } from '../lib'
import { SEUDONIMOS_RESERVADOS } from '../data/historias'

const ANIMALES = ['Búho', 'Lechuza', 'Colibrí', 'Zorro', 'Gato', 'Grillo', 'Cóndor', 'Llama', 'Vizcacha', 'Picaflor']
const COSAS = ['nocturno', 'curioso', 'azul', 'sereno', 'del_café', 'viajero', 'de_biblioteca', 'madrugador']
const sugerir = () =>
  `${ANIMALES[Math.floor(Math.random() * ANIMALES.length)]}_${COSAS[Math.floor(Math.random() * COSAS.length)]}`

export default function Registro() {
  const { registrar, perfil, usuario, cargandoSesion } = useEcos()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [nombre, setNombre] = useState(perfil?.seudonimo ?? '')
  const [etapa, setEtapa] = useState(perfil?.etapa ?? null)
  const [tocado, setTocado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorNube, setErrorNube] = useState(null)

  const limpio = nombre.trim()
  const reservado = SEUDONIMOS_RESERVADOS.some((s) => s.toLowerCase() === limpio.toLowerCase())
  const valido = SEUDONIMO_RE.test(limpio) && !reservado
  const error = errorNube
    ? errorNube
    : !tocado || !limpio
    ? null
    : reservado
      ? 'Ese seudónimo ya está en uso. Prueba otro.'
      : !valido
        ? 'Usa de 3 a 20 letras, números o _ (sin espacios).'
        : null

  const empezar = async () => {
    setEnviando(true)
    setErrorNube(null)
    try {
      await registrar({ seudonimo: limpio, etapa })
      nav(params.get('volver') || '/mapa', { replace: true })
    } catch (e) {
      setErrorNube(
        e?.codigo === 'ocupado'
          ? e.message
          : 'No pudimos conectarnos. Revisa tu conexión a internet e inténtalo otra vez.',
      )
    } finally {
      setEnviando(false)
    }
  }

  if (!cargandoSesion && !usuario) return <Navigate to="/" replace />

  return (
    <main className="flex min-h-dvh flex-col">
      <TopBar titulo="Registro rápido" onBack={() => nav('/')} />
      <div className="flex-1 px-5 pt-2">
        <h2 className="text-[28px] font-extrabold tracking-tight">Crea tu seudónimo</h2>

        <label htmlFor="seudonimo" className="mt-6 block text-[15px] font-semibold">
          Tu seudónimo
        </label>
        <div
          className={`mt-2 flex items-center rounded-2xl border-2 bg-tarjeta px-4 ${
            error ? 'border-error' : valido ? 'border-ambar' : 'border-borde'
          }`}
        >
          <input
            id="seudonimo"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value.replace(/\s/g, '_'))
              setErrorNube(null)
            }}
            onBlur={() => setTocado(true)}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="words"
            placeholder="Ej. Búho_nocturno"
            aria-invalid={!!error}
            aria-describedby="ayuda-seudonimo"
            className="h-14 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-texto2/60"
          />
          {valido && !errorNube && <CircleCheck size={22} className="text-exito" aria-label="Seudónimo válido" />}
        </div>
        <p id="ayuda-seudonimo" className={`mt-2 text-[13px] ${error ? 'text-error' : 'text-texto2'}`}>
          {error ?? 'Los demás solo verán tu seudónimo, nunca tu nombre ni tu correo de Google.'}
        </p>
        <button
          onClick={() => {
            setNombre(sugerir())
            setTocado(true)
          }}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-borde px-3 py-1.5 text-[13px] font-medium active:bg-presionado"
        >
          <Dices size={16} /> Sugerir uno
        </button>

        <fieldset className="mt-8">
          <legend className="text-[15px] font-semibold">¿En qué etapa estás?</legend>
          <div className="mt-3 space-y-3">
            {[
              { v: 'cachimbo', t: 'Soy cachimbo', s: 'Recién llegas al campus.', I: Sprout },
              { v: 'veterano', t: 'Soy veterano', s: 'Ya conoces bien el campus.', I: Compass },
            ].map(({ v, t, s, I }) => {
              const sel = etapa === v
              return (
                <label
                  key={v}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-tarjeta p-4 ${
                    sel ? 'border-tinta' : 'border-borde'
                  }`}
                >
                  <input type="radio" name="etapa" value={v} checked={sel} onChange={() => setEtapa(v)} className="sr-only" />
                  <span className="grid size-10 place-items-center rounded-xl bg-ambar-suave text-ambar-oscuro">
                    <I size={20} aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[17px] font-semibold">{t}</span>
                    <span className="block text-[13px] text-texto2">{s}</span>
                  </span>
                  <span
                    className={`grid size-6 place-items-center rounded-full border-2 ${sel ? 'border-tinta bg-tinta text-white' : 'border-borde'}`}
                    aria-hidden
                  >
                    {sel && <CircleCheck size={16} />}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      </div>
      <div className="sticky bottom-0 bg-papel px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">
        <Boton disabled={!valido || !etapa || enviando} onClick={empezar}>
          {enviando ? 'Creando…' : 'Empezar'}
        </Boton>
        {(!valido || !etapa) && (
          <p className="mt-2 text-center text-[13px] text-texto2">Elige un seudónimo y tu etapa para continuar.</p>
        )}
      </div>
    </main>
  )
}
