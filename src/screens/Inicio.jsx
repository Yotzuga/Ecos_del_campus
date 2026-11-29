import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FlaskConical, MapPin, RotateCcw, Printer, LocateFixed } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, Modal } from '../components/ui'

export default function Inicio() {
  const nav = useNavigate()
  const { perfil, usuario, cargandoSesion, entrarConGoogle, reiniciar, sim, simular } = useEcos()
  const [params] = useSearchParams()
  const volver = params.get('volver')
  const [entrando, setEntrando] = useState(false)
  const [errorLogin, setErrorLogin] = useState(null)
  const trasLogin = useRef(false)

  // Después de entrar con Google: al registro (cuenta nueva) o a donde iba
  useEffect(() => {
    if (!trasLogin.current || cargandoSesion || !usuario) return
    trasLogin.current = false
    if (!perfil) nav(`/registro${volver ? `?volver=${encodeURIComponent(volver)}` : ''}`, { replace: true })
    else nav(volver || '/mapa', { replace: true })
  }, [cargandoSesion, usuario, perfil, volver, nav])

  const entrar = async () => {
    setErrorLogin(null)
    setEntrando(true)
    trasLogin.current = true
    try {
      await entrarConGoogle()
    } catch {
      trasLogin.current = false
      setErrorLogin('No se pudo iniciar sesión con Google. Inténtalo otra vez.')
    } finally {
      setEntrando(false)
    }
  }
  const [borrarEcos, setBorrarEcos] = useState(true)
  const [reiniciando, setReiniciando] = useState(false)
  const [modal, setModal] = useState(false)
  const toques = useRef([])

  // 5 toques seguidos en el logo abren el modo de prueba
  const tocarLogo = () => {
    const ahora = Date.now()
    toques.current = [...toques.current.filter((t) => ahora - t < 2500), ahora]
    if (toques.current.length >= 5) {
      toques.current = []
      setModal(true)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-tinta px-6 pt-10 pb-[max(24px,env(safe-area-inset-bottom))] text-white">
      <div className="relative mx-auto mt-6 grid aspect-square w-full max-w-[320px] place-items-center">
        {[100, 76, 52].map((s, i) => (
          <span
            key={s}
            className="absolute rounded-full border"
            style={{ width: `${s}%`, height: `${s}%`, borderColor: `rgb(227 163 59 / ${0.12 + i * 0.08})` }}
            aria-hidden
          />
        ))}
        {[
          [12, 30],
          [86, 22],
          [80, 78],
          [24, 84],
        ].map(([x, y]) => (
          <span key={x} className="absolute size-2 rounded-full bg-ambar" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden />
        ))}
        <button
          onClick={tocarLogo}
          className="relative grid size-24 place-items-center rounded-full bg-ambar/20"
          aria-label="Logo de Ecos del Campus"
        >
          <span className="grid size-16 place-items-center rounded-full bg-ambar text-tinta">
            <MapPin size={30} />
          </span>
        </button>
      </div>

      <div className="mt-auto text-center">
        <h1 className="text-[32px] font-extrabold tracking-tight">Ecos del Campus</h1>
        <p className="mt-2 text-[17px] text-niebla">Historias que viven en los lugares del campus</p>
      </div>

      <div className="mt-10">
        {cargandoSesion ? (
          <Boton disabled>Cargando…</Boton>
        ) : !usuario ? (
          <Boton onClick={entrar} disabled={entrando} className="!bg-white !text-tinta">
            <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            {entrando ? 'Abriendo Google…' : 'Continuar con Google'}
          </Boton>
        ) : !perfil ? (
          <Boton onClick={() => nav('/registro')}>Elegir mi seudónimo</Boton>
        ) : (
          <Boton onClick={() => nav(volver || '/mapa')}>{`Entrar como ${perfil.seudonimo}`}</Boton>
        )}
        {errorLogin && <p className="mt-3 text-center text-[13px] text-error-claro">{errorLogin}</p>}
        <p className="mt-4 text-center text-[13px] text-niebla">
          {!usuario ? 'Usamos tu cuenta de Google solo para iniciar sesión. Los demás solo verán tu seudónimo.' : 'Para estudiantes de la Universidad de Lima'}
        </p>
      </div>

      <Modal abierto={modal} onCerrar={() => setModal(false)} etiqueta="Reiniciar la app">
        <span className="inline-flex items-center gap-1 rounded-full bg-ambar-suave px-2.5 py-1 text-[12px] font-semibold text-ambar-oscuro">
          Modo de prueba
        </span>
        <h2 className="mt-3 text-[22px] font-bold text-tinta">¿Reiniciar la app?</h2>
        <p className="mt-1 text-[15px] text-texto2">Se borrarán tu seudónimo y tu progreso de este celular.</p>
        <label className="mt-3 flex items-start gap-2 text-[14px] text-tinta">
          <input type="checkbox" checked={borrarEcos} onChange={(e) => setBorrarEcos(e.target.checked)} className="mt-1 size-4 accent-[#9A5B12]" />
          Borrar también los ecos que publicó este seudónimo (recomendado entre participantes)
        </label>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Boton variante="secundario" onClick={() => setModal(false)}>
            Cancelar
          </Boton>
          <Boton
            className="!bg-error !text-white"
            icono={RotateCcw}
            disabled={reiniciando}
            onClick={async () => {
              setReiniciando(true)
              try {
                await reiniciar({ borrarEcos })
              } finally {
                setReiniciando(false)
                setModal(false)
              }
            }}
          >
            {reiniciando ? 'Borrando…' : 'Reiniciar'}
          </Boton>
        </div>
        <label className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-papel p-3">
          <span className="flex items-start gap-2">
            <FlaskConical size={18} className="mt-0.5 text-ambar-oscuro" />
            <span>
              <span className="block text-[15px] font-semibold text-tinta">Simular ubicación</span>
              <span className="block text-[13px] text-texto2">Toca el mapa para moverte sin GPS</span>
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={sim.activo}
            onChange={(e) => simular(e.target.checked)}
            className="size-5 accent-[#9A5B12]"
          />
        </label>
        <div className="mt-4 flex justify-center gap-5 border-t border-borde pt-3 text-[13px] font-medium text-texto2">
          <Link to="/qr" className="inline-flex items-center gap-1 underline underline-offset-2">
            <Printer size={14} /> Imprimir QR
          </Link>
          <Link to="/calibrar" className="inline-flex items-center gap-1 underline underline-offset-2">
            <LocateFixed size={14} /> Calibrar mapa
          </Link>
        </div>
      </Modal>
    </main>
  )
}
