import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useEcos } from './store'
import Inicio from './screens/Inicio'
import Registro from './screens/Registro'
import Mapa from './screens/Mapa'
import Escanear from './screens/Escanear'
import Codigo from './screens/Codigo'
import Lugar from './screens/Lugar'
import Eco from './screens/Eco'
import Fin from './screens/Fin'
import Publicar from './screens/Publicar'
import FormEco from './screens/FormEco'
import Elegir from './screens/Elegir'
import Anclar from './screens/Anclar'
import Publicado from './screens/Publicado'
import ImprimirQR from './screens/ImprimirQR'
import Calibrar from './screens/Calibrar'

/** Sin sesión de Google → Inicio; sin seudónimo → registro (y luego vuelve a donde iba). */
function ConPerfil({ children }) {
  const { perfil, usuario, cargandoSesion } = useEcos()
  const loc = useLocation()
  const volver = encodeURIComponent(loc.pathname + loc.search)
  if (cargandoSesion) return <Cargando />
  if (!usuario) return <Navigate to={`/?volver=${volver}`} replace />
  if (!perfil) return <Navigate to={`/registro?volver=${volver}`} replace />
  return children
}

function Cargando() {
  return (
    <main className="grid min-h-dvh place-items-center text-[15px] text-texto2" aria-live="polite">
      Cargando…
    </main>
  )
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const p = (el) => <ConPerfil>{el}</ConPerfil>
  return (
    <div className="relative mx-auto min-h-dvh max-w-[430px] bg-papel shadow-[0_0_40px_rgb(23_21_31/0.12)]">
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/mapa" element={p(<Mapa />)} />
        <Route path="/escanear" element={p(<Escanear />)} />
        <Route path="/codigo" element={p(<Codigo />)} />
        <Route path="/lugar/:id" element={p(<Lugar />)} />
        <Route path="/eco/:h/:i" element={p(<Eco />)} />
        <Route path="/fin/:h" element={p(<Fin />)} />
        <Route path="/publicar" element={p(<Publicar />)} />
        <Route path="/iniciar/:lugar" element={p(<FormEco modo="iniciar" />)} />
        <Route path="/continuar/:h/:lugar" element={p(<FormEco modo="continuar" />)} />
        <Route path="/elegir" element={p(<Elegir />)} />
        <Route path="/anclar" element={p(<Anclar />)} />
        <Route path="/publicado/:h" element={p(<Publicado modo="iniciar" />)} />
        <Route path="/continuado/:h" element={p(<Publicado modo="continuar" />)} />
        <Route path="/qr" element={<ImprimirQR />} />
        <Route path="/calibrar" element={<Calibrar />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
