import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'

// Forma adaptativa del bracket según la cantidad de equipos inscriptos.
// Espeja armarBracketInicial (server/controllers/ligaController.js): >=8 cuartos,
// >=4 semis, >=2 final. El campeón es una columna extra al final.
function construirRondas(cantidadEquipos) {
  if (cantidadEquipos >= 8) {
    return [
      { fase: 'cuartos', label: 'Cuartos de final', count: 4 },
      { fase: 'semifinal', label: 'Semifinal', count: 2 },
      { fase: 'final', label: 'Final', count: 1 },
    ]
  }
  if (cantidadEquipos >= 4) {
    return [
      { fase: 'semifinal', label: 'Semifinal', count: 2 },
      { fase: 'final', label: 'Final', count: 1 },
    ]
  }
  if (cantidadEquipos >= 2) {
    return [{ fase: 'final', label: 'Final', count: 1 }]
  }
  return []
}

// Conector tipo llave hacia la izquierda: barra vertical que une los centros de
// las dos cajas alimentadoras (25%–75% de la fila) + horizontal desde el medio
// hacia la caja actual. 'single' (final→campeón) es solo una horizontal.
// 'activo' resalta la línea cuando la ronda previa ya se jugó (ganador que avanza).
function Connector({ single, activo }) {
  const color = activo ? 'border-[#ffb599]' : 'border-[#52525b]'
  return (
    <div className="relative self-stretch w-8 sm:w-12 shrink-0">
      {!single && <div className={`absolute left-0 top-1/4 bottom-1/4 border-l-2 ${color} rounded-l-sm`} />}
      <div className={`absolute ${single ? 'left-0' : 'left-1/2'} right-0 top-1/2 -translate-y-px border-t-2 ${color}`} />
    </div>
  )
}

function TeamRow({ equipo, score, ganador, jugado }) {
  return (
    <div className={`flex items-center justify-between gap-3 px-3 py-2.5 transition-colors ${ganador ? 'bg-[#ffb599]/10' : ''}`}>
      {equipo ? (
        <Link
          to={`/equipos/${equipo.idEquipo}`}
          className={`truncate text-sm hover:underline ${ganador ? 'text-[#ffb599] font-bold' : 'text-[#fafafa]'}`}
        >
          {equipo.nombre}
        </Link>
      ) : (
        <span className="truncate text-sm text-[#52525b]">–</span>
      )}
      <span className={`shrink-0 tabular-nums text-sm font-semibold ${ganador ? 'text-[#ffb599]' : 'text-[#a1a1aa]'}`}>
        {jugado ? score : '–'}
      </span>
    </div>
  )
}

function MatchBox({ partido }) {
  const jugado = !!partido && partido.puntosLocal !== null
  const ganoLocal = jugado && partido.puntosLocal > partido.puntosVisitante
  const ganoVis = jugado && partido.puntosVisitante > partido.puntosLocal
  return (
    <div className={`w-[180px] sm:w-[210px] divide-y divide-[#27272a] overflow-hidden rounded-xl border bg-[#18181b] shadow-sm transition-colors ${jugado ? 'border-[#ffb599]/30' : 'border-[#27272a]'}`}>
      <TeamRow equipo={partido?.equipoLocal} score={partido?.puntosLocal} ganador={ganoLocal} jugado={jugado} />
      <TeamRow equipo={partido?.equipoVisitante} score={partido?.puntosVisitante} ganador={ganoVis} jugado={jugado} />
    </div>
  )
}

// ¿Las dos cajas alimentadoras de esta caja (ordenLlave) ya se jugaron? Sirve
// para resaltar el conector que trae al ganador que avanza a la ronda siguiente.
function alimentadorJugado(byKey, faseAnterior, ordenLlaveActual) {
  if (!faseAnterior) return false
  const a = byKey.get(`${faseAnterior}-${ordenLlaveActual * 2 - 1}`)
  const b = byKey.get(`${faseAnterior}-${ordenLlaveActual * 2}`)
  const jugado = (p) => !!p && p.puntosLocal !== null
  return jugado(a) && jugado(b)
}

function Ronda({ ronda, byKey, faseAnterior }) {
  return (
    <div className="flex flex-col">
      <h3 className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-[#a1a1aa]">{ronda.label}</h3>
      <div className="flex flex-1 flex-col justify-around">
        {Array.from({ length: ronda.count }).map((_, i) => {
          const ordenLlave = i + 1
          return (
            <div key={ordenLlave} className="flex flex-1 items-center">
              {faseAnterior && <Connector activo={alimentadorJugado(byKey, faseAnterior, ordenLlave)} />}
              <MatchBox partido={byKey.get(`${ronda.fase}-${ordenLlave}`)} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Campeon({ final }) {
  const decidido = !!final && final.puntosLocal !== null
  const campeon = decidido
    ? (final.puntosLocal > final.puntosVisitante ? final.equipoLocal : final.equipoVisitante)
    : null
  return (
    <div className="flex flex-col">
      <h3 className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-[#ffb599]">Campeón</h3>
      <div className="flex flex-1 flex-col justify-around">
        <div className="flex flex-1 items-center">
          <Connector single activo={decidido} />
          <div className="flex w-[180px] flex-col items-center gap-2 sm:w-[210px]">
            <Trophy className={`size-10 ${campeon ? 'text-[#FFD700]' : 'text-[#52525b]'}`} strokeWidth={1.5} />
            <div className={`w-full rounded-xl border px-3 py-2.5 text-center text-sm font-bold shadow-sm ${campeon ? 'border-[#FFD700]/40 bg-[#FFD700]/10 text-[#FFD700]' : 'border-[#27272a] bg-[#18181b] text-[#52525b]'}`}>
              {campeon ? campeon.nombre : 'Por definir'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PlayoffBracket({ partidos = [], cantidadEquipos = 0 }) {
  const rondas = construirRondas(cantidadEquipos)
  if (rondas.length === 0) return null

  const byKey = new Map(partidos.map((p) => [`${p.fase}-${p.ordenLlave}`, p]))
  const final = byKey.get('final-1')

  return (
    <div className="mt-12">
      <h2 className="mb-6 text-2xl font-bold text-[#fafafa]">Playoffs</h2>
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-min items-stretch gap-1">
          {rondas.map((ronda, i) => (
            <Ronda key={ronda.fase} ronda={ronda} byKey={byKey} faseAnterior={i > 0 ? rondas[i - 1].fase : null} />
          ))}
          <Campeon final={final} />
        </div>
      </div>
    </div>
  )
}
