import { useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CircleAlert, Info, LockOpen } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, TopBar } from '../components/ui'
import { resolverLectura } from '../lib'
import { AVISO_PARA } from './Escanear'

export default function Codigo() {
  const { lugares } = useEcos()
  const nav = useNavigate()
  const { search } = useLocation()
  const [params] = useSearchParams()
  const [valor, setValor] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef(null)

  const desbloquear = (e) => {
    e.preventDefault()
    const id = resolverLectura(valor, lugares)
    if (id) nav(`/lugar/${id}${search}`, { replace: true, state: { verificado: true } })
    else setError(true)
  }

  const letras = valor.padEnd(6, ' ').split('')
  return (
    <main className="flex min-h-dvh flex-col">
      <TopBar titulo="Escribir código" onBack={() => nav(-1)} />
      <form onSubmit={desbloquear} className="flex flex-1 flex-col px-5">
        {AVISO_PARA[params.get('para')] && (
          <p className="mb-3 rounded-xl bg-ambar-suave px-3 py-2 text-[14px] font-semibold text-ambar-oscuro">
            {AVISO_PARA[params.get('para')]}
          </p>
        )}
        <h2 className="text-[28px] font-extrabold tracking-tight">Escribe el código del lugar</h2>
        <label htmlFor="codigo" className="sr-only">
          Código del lugar, 6 caracteres
        </label>
        <div className="relative mt-6" onClick={() => inputRef.current?.focus()}>
          <input
            id="codigo"
            ref={inputRef}
            value={valor}
            onChange={(e) => {
              setValor(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
              setError(false)
            }}
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            inputMode="text"
            aria-invalid={error}
            aria-describedby="ayuda-codigo"
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
          />
          <div className="flex items-center justify-center gap-2" aria-hidden>
            {letras.map((c, i) => (
              <span key={i} className="contents">
                {i === 2 && <span className="text-[22px] font-bold text-texto2">–</span>}
                <span
                  className={`grid h-14 w-11 place-items-center rounded-xl border-2 bg-tarjeta text-[24px] font-bold ${
                    error ? 'border-error text-error' : i === valor.length ? 'border-ambar' : c.trim() ? 'border-tinta' : 'border-borde'
                  }`}
                >
                  {c.trim()}
                </span>
              </span>
            ))}
          </div>
        </div>
        {error && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[14px] font-medium text-error" role="alert">
            <CircleAlert size={16} /> Ese código no existe. Revisa las letras.
          </p>
        )}
        <p id="ayuda-codigo" className="mt-3 flex items-center justify-center gap-1.5 text-[14px] text-texto2">
          <Info size={15} /> Lo encuentras debajo del QR, en el letrero
        </p>
        <div className="mt-auto pt-6 pb-[max(20px,env(safe-area-inset-bottom))]">
          <Boton type="submit" icono={LockOpen} disabled={valor.length < 6}>
            Desbloquear
          </Boton>
        </div>
      </form>
    </main>
  )
}
