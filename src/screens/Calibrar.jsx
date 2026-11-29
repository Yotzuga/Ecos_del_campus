import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, LocateFixed, RotateCcw } from 'lucide-react'
import { useEcos } from '../store'
import CampusMap from '../components/CampusMap'
import { Boton, TopBar } from '../components/ui'
import { nombreLugar } from '../data/lugares'
import { usePosicion } from '../usePosicion'

/**
 * Herramienta para el equipo (no para participantes):
 * arrastra cada pin a su sitio real, o párate en el lugar y toca "Usar mi GPS".
 * Luego copia el código y pégalo en src/data/lugares.js.
 */
export default function Calibrar() {
  const { lugares, fijarCoords, limpiarCoords } = useEcos()
  const nav = useNavigate()
  const { pos, error } = usePosicion(true)
  const [sel, setSel] = useState(lugares[0].id)
  const [copiado, setCopiado] = useState(false)

  const estadoDe = useCallback((l) => (l.id === sel ? 'siguiente' : 'nuevo'), [sel])
  const codigo = `export const COORDS = {\n${lugares.map((l) => `  ${l.id}: [${l.coords[0]}, ${l.coords[1]}],`).join('\n')}\n}`

  return (
    <main className="flex h-dvh flex-col">
      <TopBar titulo="Calibrar mapa" onBack={() => nav('/')} />
      <div className="relative min-h-0 flex-1">
        <CampusMap lugares={lugares} estadoDe={estadoDe} onSelect={setSel} pos={pos} arrastrable onArrastrar={fijarCoords} />
      </div>
      <div className="max-h-[46dvh] space-y-3 overflow-y-auto border-t border-borde bg-papel p-4">
        <p className="text-[13px] text-texto2">
          Arrastra cada pin a su edificio, o párate en el lugar, elígelo y toca «Usar mi GPS». {error && <b>{error}</b>}
        </p>
        <div className="flex flex-wrap gap-2">
          {lugares.map((l) => (
            <button
              key={l.id}
              onClick={() => setSel(l.id)}
              className={`rounded-full border px-3 py-1.5 text-[13px] font-medium ${sel === l.id ? 'border-tinta bg-tinta text-white' : 'border-borde bg-tarjeta'}`}
            >
              {nombreLugar(l)}
            </button>
          ))}
        </div>
        <Boton icono={LocateFixed} disabled={!pos} onClick={() => fijarCoords(sel, [+pos[0].toFixed(6), +pos[1].toFixed(6)])}>
          Usar mi GPS para {nombreLugar(lugares.find((l) => l.id === sel))}
        </Boton>
        <pre className="overflow-x-auto rounded-xl bg-tinta p-3 text-[12px] text-white">{codigo}</pre>
        <div className="grid grid-cols-2 gap-2">
          <Boton
            variante="secundario"
            icono={Copy}
            onClick={() => navigator.clipboard?.writeText(codigo).then(() => setCopiado(true))}
          >
            {copiado ? 'Copiado' : 'Copiar'}
          </Boton>
          <Boton variante="secundario" icono={RotateCcw} onClick={limpiarCoords}>
            Deshacer
          </Boton>
        </div>
      </div>
    </main>
  )
}
