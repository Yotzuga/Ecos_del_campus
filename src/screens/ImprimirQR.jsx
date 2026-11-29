import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import { Printer } from 'lucide-react'
import { useEcos } from '../store'
import { Boton, TopBar } from '../components/ui'
import { codigoVisible, nombreLugar } from '../data/lugares'

/** Hoja para imprimir los letreros con el QR y el código corto de cada lugar. */
export default function ImprimirQR() {
  const { lugares } = useEcos()
  const nav = useNavigate()
  const [imgs, setImgs] = useState({})
  const base = `${window.location.origin}${window.location.pathname}`

  useEffect(() => {
    Promise.all(
      lugares.map((l) =>
        QRCode.toDataURL(`${base}#/lugar/${l.id}?c=${l.codigo}`, { margin: 1, width: 480, color: { dark: '#17151F', light: '#FFFFFF' } }).then(
          (url) => [l.id, url],
        ),
      ),
    ).then((pares) => setImgs(Object.fromEntries(pares)))
  }, [lugares, base])

  const local = /localhost|127\.0\.0\.1|^192\.168\./.test(window.location.hostname)

  return (
    <main className="min-h-dvh bg-white pb-10">
      <div className="no-print">
        <TopBar titulo="Letreros QR" onBack={() => nav('/')} />
        <div className="space-y-3 px-5">
          <p className="text-[14px] text-texto2">
            Imprime esta hoja y pega cada letrero en su lugar. El QR abre la app en ese lugar; el código corto sirve si la
            cámara falla. <b>No compartas esta hoja</b>: quien vea los códigos podría desbloquear los ecos sin ir al lugar.
          </p>
          {local && (
            <p className="rounded-xl bg-error-suave p-3 text-[13px] text-error">
              Estás en una dirección local. Imprime los QR desde la versión publicada (GitHub Pages) para que funcionen en
              cualquier celular.
            </p>
          )}
          <Boton icono={Printer} onClick={() => window.print()}>
            Imprimir
          </Boton>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 px-5 print:mt-0 print:gap-6">
        {lugares.map((l) => (
          <div key={l.id} className="break-inside-avoid rounded-2xl border-2 border-tinta p-3 text-center">
            <p className="text-[11px] font-bold tracking-wider text-ambar-oscuro">ECOS DEL CAMPUS</p>
            <p className="mt-1 text-[16px] leading-tight font-bold">{nombreLugar(l)}</p>
            {imgs[l.id] && <img src={imgs[l.id]} alt={`QR de ${nombreLugar(l)}`} className="mx-auto mt-2 w-full max-w-[220px]" />}
            <p className="mt-1 text-[11px] leading-tight text-texto2">Escanea este código con la app para leer los ecos que dejaron aquí.</p>
            <p className="mt-1 text-[11px] text-texto2">¿No funciona? Escribe el código:</p>
            <p className="font-mono text-[22px] font-bold tracking-widest">{codigoVisible(l)}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
