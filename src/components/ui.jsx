import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Compass,
  Feather,
  Footprints,
  Lock,
  Map as MapIcon,
  MapPin,
  PenLine,
  ScanLine,
  Sprout,
  X,
} from 'lucide-react'
import { colorAutor } from '../lib'
import { nombreCorto, nombreLugar } from '../data/lugares'

/* ---------- Botones ---------- */
const VARIANTES = {
  primario:
    'bg-ambar text-tinta active:bg-ambar-presionado disabled:bg-deshab disabled:text-deshab-texto disabled:active:bg-deshab',
  secundario: 'border-2 border-tinta text-tinta bg-transparent active:bg-presionado',
  oscuro: 'bg-tinta text-white active:bg-black',
  texto: 'text-tinta underline underline-offset-4 h-auto py-2',
}

export function Boton({ variante = 'primario', icono: Icono, children, className = '', as, ...props }) {
  const Comp = as || 'button'
  return (
    <Comp
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 text-[17px] font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:cursor-not-allowed ${VARIANTES[variante]} ${className}`}
      {...props}
    >
      {Icono && <Icono size={20} aria-hidden />}
      {children}
    </Comp>
  )
}

/* ---------- Barra superior ---------- */
export function TopBar({ titulo, onBack, onClose, derecha, oscuro = false }) {
  const base = oscuro ? 'text-white' : 'text-tinta'
  const btn = `grid size-11 place-items-center rounded-full ${oscuro ? 'active:bg-white/10' : 'active:bg-presionado'}`
  return (
    <header className={`sticky top-0 z-[500] flex h-14 items-center gap-1 px-2 ${oscuro ? '' : 'bg-papel/95 backdrop-blur'} ${base}`}>
      {onBack ? (
        <button className={btn} onClick={onBack} aria-label="Volver">
          <ArrowLeft size={22} />
        </button>
      ) : onClose ? (
        <button className={btn} onClick={onClose} aria-label="Cerrar">
          <X size={22} />
        </button>
      ) : (
        <span className="w-2" />
      )}
      <h1 className="flex-1 truncate text-center text-[16px] font-semibold">{titulo}</h1>
      <div className="flex min-w-11 justify-end">{derecha}</div>
    </header>
  )
}

/* ---------- Navegación inferior ---------- */
const NAV = [
  { a: '/mapa', txt: 'Mapa', Icono: MapIcon },
  { a: '/escanear', txt: 'Escanear', Icono: ScanLine },
  { a: '/publicar', txt: 'Publicar', Icono: PenLine },
]

export function BottomNav({ oscuro = false }) {
  const { pathname } = useLocation()
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[900] mx-auto max-w-[430px] px-4 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]"
      aria-label="Principal"
    >
      <div
        className={`flex rounded-full p-1.5 shadow-[0_4px_20px_rgb(23_21_31/0.18)] ${oscuro ? 'bg-[#2a2733]' : 'bg-tarjeta'}`}
      >
        {NAV.map(({ a, txt, Icono }) => {
          const activo = pathname.startsWith(a)
          return (
            <Link
              key={a}
              to={a}
              aria-current={activo ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[12px] font-medium ${
                activo
                  ? 'bg-ambar-suave text-ambar-oscuro'
                  : oscuro
                    ? 'text-niebla'
                    : 'text-texto2'
              }`}
            >
              <Icono size={20} aria-hidden />
              {txt}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

/* ---------- Etiquetas ---------- */
export function TipoTag({ tipo }) {
  return tipo === 'relato' ? (
    <span className="inline-flex items-center gap-1 rounded-md bg-relato-suave px-2 py-1 text-[13px] font-medium text-relato-texto">
      <Feather size={14} aria-hidden /> Relato
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md bg-ambar-suave px-2 py-1 text-[13px] font-medium text-ambar-oscuro">
      <Footprints size={14} aria-hidden /> Vivencia
    </span>
  )
}

export function EtapaTag({ etapa }) {
  const Icono = etapa === 'veterano' ? Compass : Sprout
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-borde px-1.5 py-0.5 text-[12px] font-medium text-texto2">
      <Icono size={12} aria-hidden /> {etapa === 'veterano' ? 'Veterano' : 'Cachimbo'}
    </span>
  )
}

export function Avatar({ seudonimo, size = 28, borde = false }) {
  const { color } = colorAutor(seudonimo)
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${borde ? 'ring-2 ring-papel' : ''}`}
      style={{ background: color, width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden
    >
      {seudonimo?.[0]?.toUpperCase()}
    </span>
  )
}

export function Autor({ autor, esTu = false }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar seudonimo={autor.seudonimo} />
      <span className="text-[14px] font-semibold">
        {autor.seudonimo}
        {esTu && <span className="font-normal text-texto2"> (tú)</span>}
      </span>
      <EtapaTag etapa={autor.etapa} />
    </div>
  )
}

/* ---------- Cadena de partes (colores por autor) ---------- */
export function Cadena({ historia, lugares, actual = -1, bloqueada = () => false, extra = null, todasLeidas = false, onParte = null }) {
  const items = historia.partes.map((p, i) => ({
    n: i + 1,
    seudonimo: p.autor.seudonimo,
    lugar: lugares.find((l) => l.id === p.lugar),
    bloq: bloqueada(p),
  }))
  if (extra) items.push({ n: items.length + 1, seudonimo: extra.seudonimo, lugar: extra.lugar, extra: true })
  return (
    <ol className="-mx-4 flex items-stretch gap-1.5 overflow-x-auto px-4 pb-1" aria-label="Partes de la historia">
      {items.map((it, i) => {
        const { color, suave } = colorAutor(it.extra ? extra.colorDe : it.seudonimo)
        const activo = i === actual || it.extra
        const clicable = !!onParte && !it.extra
        const Tarjeta = clicable ? 'button' : 'div'
        return (
          <li key={i} className="flex shrink-0 items-center gap-1.5">
            {i > 0 && <ArrowRight size={14} className="text-texto2" aria-hidden />}
            <Tarjeta
              {...(clicable ? { type: 'button', onClick: () => onParte(i), 'aria-label': `Parte ${it.n} de ${it.seudonimo}, en ${nombreCorto(it.lugar)}${it.bloq ? ': ver cómo llegar' : ''}` } : {})}
              className={`min-w-[104px] text-left ${clicable ? 'cursor-pointer active:scale-[0.98] transition' : ''} rounded-xl border-2 px-2.5 py-1.5 ${it.extra ? 'border-dashed' : ''}`}
              style={{
                borderColor: activo ? color : 'var(--color-borde)',
                background: activo ? suave : 'var(--color-tarjeta)',
                opacity: it.bloq ? 0.75 : 1,
              }}
              aria-current={i === actual ? 'step' : undefined}
            >
              <div className="flex items-center gap-1 text-[12px] font-semibold" style={{ color }}>
                Parte {it.n}
                {it.bloq && <Lock size={11} aria-label="bloqueada" />}
                {todasLeidas && <CircleCheck size={12} className="text-exito" aria-label="leída" />}
              </div>
              <div className="text-[13px] font-bold text-tinta">{it.seudonimo}</div>
              <div className="flex items-center gap-0.5 text-[11px] text-texto2">
                <MapPin size={11} aria-hidden /> {nombreCorto(it.lugar)}
              </div>
              {clicable && i !== actual && (
                <div className="mt-0.5 text-[11px] font-semibold text-ambar-oscuro">{it.bloq ? 'Cómo llegar →' : 'Leer →'}</div>
              )}
            </Tarjeta>
          </li>
        )
      })}
    </ol>
  )
}

/* ---------- Tarjeta de lugar anclado ---------- */
export function LugarAnclado({ lugar, sub, accion }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-borde bg-tarjeta p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ambar-suave text-ambar-oscuro">
        <MapPin size={20} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold">{nombreLugar(lugar)}</div>
        <div className="text-[13px] text-texto2">{sub}</div>
      </div>
      {accion}
    </div>
  )
}

/* ---------- Diálogo modal ---------- */
export function Modal({ abierto, children, onCerrar, etiqueta }) {
  if (!abierto) return null
  return (
    <div
      className="fixed inset-0 z-[2000] flex items-end justify-center bg-tinta/55 p-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:items-center"
      onClick={onCerrar}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={etiqueta}
        className="w-full max-w-[400px] rounded-3xl bg-tarjeta p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

/* ---------- Pantalla de éxito: círculo con check ---------- */
export function CheckGrande() {
  return (
    <div className="relative mx-auto grid size-28 place-items-center" aria-hidden>
      <span className="absolute inset-0 rounded-full border border-exito/20" />
      <span className="absolute inset-3 rounded-full border border-exito/30" />
      <span className="grid size-16 place-items-center rounded-full bg-exito text-white">
        <CircleCheck size={34} />
      </span>
    </div>
  )
}
