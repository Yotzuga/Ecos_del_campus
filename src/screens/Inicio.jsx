import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FlaskConical, MapPin, RotateCcw, Printer, LocateFixed } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, Modal } from '../components/ui'

export default function Inicio() {
  const { perfil, reiniciar, sim, simular } = useEcos()
  const [borrarEcos, setBorrarEcos] = useState(true)
  const [reiniciando, setReiniciando] = useState(false)
  const nav = useNavigate()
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
        <Boton onClick={() => nav(perfil ? '/mapa' : '/registro')}>{perfil ? `Entrar como ${perfil.seudonimo}` : 'Entrar'}</Boton>
        <p className="mt-4 text-center text-[13px] text-niebla">Para estudiantes de la Universidad de Lima</p>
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
