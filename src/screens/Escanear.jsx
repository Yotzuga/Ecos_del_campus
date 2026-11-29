import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import QrScanner from 'qr-scanner'
import { CameraOff, CircleAlert, Flashlight, Info, Keyboard, X } from 'lucide-react'
import { useEcos } from '../store'
import { BottomNav, Boton } from '../components/ui'
import { resolverLectura } from '../lib'

export const AVISO_PARA = {
  iniciar: 'Escanea el QR del lugar donde empezará tu historia',
  continuar: 'Escanea el QR del lugar donde seguirá la historia',
  leer: 'Escanea el QR del letrero para desbloquear sus ecos',
}

export default function Escanear() {
  const { lugares } = useEcos()
  const nav = useNavigate()
  const { search } = useLocation()
  const [params] = useSearchParams()
  const para = params.get('para')

  const videoRef = useRef(null)
  const scannerRef = useRef(null)
  const ultimo = useRef({ txt: '', t: 0 })
  const [errorLectura, setErrorLectura] = useState(false)
  const [errorCamara, setErrorCamara] = useState(null)
  const [hayLinterna, setHayLinterna] = useState(false)
  const [linterna, setLinterna] = useState(false)

  useEffect(() => {
    let vivo = true
    let timer
    const scanner = new QrScanner(
      videoRef.current,
      (r) => {
        const txt = r.data
        const ahora = Date.now()
        if (txt === ultimo.current.txt && ahora - ultimo.current.t < 2500) return
        ultimo.current = { txt, t: ahora }
        const id = resolverLectura(txt, lugares)
        if (id) {
          scanner.stop()
          if (navigator.vibrate) navigator.vibrate(60)
          nav(`/lugar/${id}${search}`, { replace: true, state: { verificado: true } })
        } else {
          setErrorLectura(true)
          clearTimeout(timer)
          timer = setTimeout(() => vivo && setErrorLectura(false), 4000)
        }
      },
      {
        returnDetailedScanResult: true,
        preferredCamera: 'environment',
        maxScansPerSecond: 12,
        // Lee casi todo el encuadre (no solo el centro) y con más resolución: falla menos
        calculateScanRegion: (v) => {
          const lado = Math.round(Math.min(v.videoWidth, v.videoHeight) * 0.9)
          return {
            x: Math.round((v.videoWidth - lado) / 2),
            y: Math.round((v.videoHeight - lado) / 2),
            width: lado,
            height: lado,
            downScaledWidth: 640,
            downScaledHeight: 640,
          }
        },
      },
    )
    scannerRef.current = scanner
    scanner
      .start()
      .then(() => scanner.hasFlash().then((f) => vivo && setHayLinterna(f)))
      .catch((e) => {
        if (!vivo) return
        const msg = String(e?.name || e)
        setErrorCamara(
          /NotAllowed|Permission/i.test(msg)
            ? 'No diste permiso para usar la cámara.'
            : 'No pudimos abrir la cámara de este celular.',
        )
      })
    return () => {
      vivo = false
      clearTimeout(timer)
      scanner.destroy()
    }
  }, [lugares, nav, search])

  const alternarLinterna = async () => {
    try {
      await scannerRef.current?.toggleFlash()
      setLinterna((x) => !x)
    } catch {
      /* sin linterna */
    }
  }

  const marco = errorLectura ? 'border-error-claro' : 'border-ambar'
  return (
    <main className="relative h-dvh overflow-hidden bg-tinta text-white">
      <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover" muted playsInline aria-hidden />
      <div className="absolute inset-0 bg-tinta/45" aria-hidden />

      <header className="relative z-10 flex items-center justify-between px-5 pt-[max(18px,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2">
          {para && (
            <button onClick={() => nav(-1)} className="grid size-10 place-items-center rounded-full bg-white/10" aria-label="Cancelar">
              <X size={20} />
            </button>
          )}
          <h1 className="text-[24px] font-bold">Escanear</h1>
        </div>
        {hayLinterna && (
          <button
            onClick={alternarLinterna}
            className={`grid size-10 place-items-center rounded-full ${linterna ? 'bg-ambar text-tinta' : 'bg-white/15'}`}
            aria-label={linterna ? 'Apagar linterna' : 'Encender linterna'}
            aria-pressed={linterna}
          >
            <Flashlight size={18} />
          </button>
        )}
      </header>

      {para && AVISO_PARA[para] && (
        <p className="relative z-10 mx-5 mt-3 rounded-xl bg-ambar-suave px-3 py-2 text-center text-[14px] font-semibold text-ambar-oscuro">
          {AVISO_PARA[para]}
        </p>
      )}

      <div className="relative z-10 mt-8 flex flex-col items-center px-8">
        {errorLectura ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-error px-3 py-1.5 text-[13px] font-semibold" role="status">
            <CircleAlert size={15} /> Código no reconocido
          </span>
        ) : (
          <p className="text-[17px] font-semibold">Apunta al código QR del lugar</p>
        )}

        <div className="relative mt-6 aspect-square w-full max-w-[260px]" aria-hidden>
          {['top-0 left-0 border-t-4 border-l-4 rounded-tl-2xl', 'top-0 right-0 border-t-4 border-r-4 rounded-tr-2xl', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl'].map((c) => (
            <span key={c} className={`absolute size-14 ${c} ${marco}`} />
          ))}
        </div>

        <p className="mt-5 flex items-center gap-1.5 text-[13px] text-niebla">
          {errorLectura ? 'La cámara sigue activa' : <><Info size={14} /> Lo encuentras en el letrero de cada lugar</>}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-[100px] z-10 px-5">
        {errorCamara ? (
          <div className="rounded-2xl bg-tarjeta p-4 text-tinta" role="alert">
            <div className="flex items-start gap-2">
              <CameraOff size={20} className="mt-0.5 text-error" />
              <div>
                <p className="font-semibold">{errorCamara}</p>
                <p className="text-[14px] text-texto2">Puedes escribir el código que aparece debajo del QR.</p>
              </div>
            </div>
            <Boton className="mt-3" icono={Keyboard} onClick={() => nav(`/codigo${search}`)}>
              Escribir código
            </Boton>
          </div>
        ) : errorLectura ? (
          <div className="rounded-2xl border border-error-claro bg-tarjeta p-4 text-tinta" role="alert">
            <div className="flex items-start gap-2">
              <CircleAlert size={20} className="mt-0.5 text-error" />
              <div>
                <p className="font-semibold">No reconocimos este código.</p>
                <p className="text-[14px] text-texto2">Acércate un poco más o escribe el código que aparece debajo del QR</p>
              </div>
            </div>
            <Boton className="mt-3" icono={Keyboard} onClick={() => nav(`/codigo${search}`)}>
              Escribir código
            </Boton>
          </div>
        ) : (
          <button
            onClick={() => nav(`/codigo${search}`)}
            className="mx-auto flex items-center gap-2 rounded-full bg-white/10 px-4 py-3 text-[14px] font-medium backdrop-blur"
          >
            <Keyboard size={18} /> ¿El código no funciona? Escríbelo
          </button>
        )}
      </div>

      <BottomNav oscuro />
    </main>
  )
}
