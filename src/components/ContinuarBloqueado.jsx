import { Route } from 'lucide-react'
import { Boton, Modal } from './ui'

/** Aviso: para continuar una historia primero hay que leerla completa. */
export default function ContinuarBloqueado({ abierto, faltan, onCerrar, onSeguir }) {
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} etiqueta="Primero lee toda la historia">
      <h2 className="text-[22px] font-bold">Primero lee toda la historia</h2>
      <p className="mt-1 text-[15px] text-texto2">
        Te {faltan === 1 ? 'falta 1 parte' : `faltan ${faltan} partes`}. Sigue la ruta para desbloquearlas; así tu parte
        continuará desde el final.
      </p>
      <div className="mt-5 space-y-2">
        {onSeguir && (
          <Boton icono={Route} onClick={onSeguir}>
            Seguir al siguiente lugar
          </Boton>
        )}
        <Boton variante="secundario" onClick={onCerrar}>
          Entendido
        </Boton>
      </div>
    </Modal>
  )
}
