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

const LINE = 'border-[#3f3f46]'

// Conector hacia la izquierda. 'pair' une dos cajas de la ronda anterior con la
// caja actual (línea vertical entre los centros 25%-75% + horizontal al medio).
// 'single' (final -> campeón) es solo una línea horizontal.
function Connector({ single }) {
  return (
    <div className="relative self-stretch w-6 sm:w-8 shrink-0">
      {!single && <div className={`absolute left-0 top-1/4 bottom-1/4 border-l-2 ${LINE}`} />}
      <div className={`absolute left-0 right-0 top-1/2 -translate-y-px border-t-2 ${LINE}`} />
    </div>
  )
}

function TeamRow({ equipo, score, ganador, jugado }) {
  return (
    <div className={`flex items-center justify-between gap-3 px-3 py-2 ${ganador ? 'text-[#ffb599] font-bold' : 'text-[#fafafa]'}`}>
      {equipo ? (
        <Link to={`/equipos/${equipo.idEquipo}`} className="truncate text-sm hover:underline">{equipo.nombre}</Link>
      ) : (
        <span className="truncate text-sm text-[#52525b]">–</span>
      )}
      <span className="shrink-0 tabular-nums text-sm">{jugado ? score : '–'}</span>
    </div>
  )
}

function MatchBox({ partido }) {
  const jugado = !!partido && partido.puntosLocal !== null
  const ganoLocal = jugado && partido.puntosLocal > partido.puntosVisitante
  const ganoVis = jugado && partido.puntosVisitante > partido.puntosLocal
  return (
    <div className="w-[180px] sm:w-[200px] divide-y divide-[#27272a] overflow-hidden rounded-xl border border-[#27272a] bg-[#18181b]">
      <TeamRow equipo={partido?.equipoLocal} score={partido?.puntosLocal} ganador={ganoLocal} jugado={jugado} />
      <TeamRow equipo={partido?.equipoVisitante} score={partido?.puntosVisitante} ganador={ganoVis} jugado={jugado} />
    </div>
  )
}

function Ronda({ ronda, byKey, conConector }) {
  return (
    <div className="flex flex-col">
      <h3 className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-[#a1a1aa]">{ronda.label}</h3>
      <div className="flex flex-1 flex-col justify-around">
        {Array.from({ length: ronda.count }).map((_, i) => {
          const ordenLlave = i + 1
          return (
            <div key={ordenLlave} className="flex flex-1 items-center">
              {conConector && <Connector />}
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
      <h3 className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-[#a1a1aa]">Campeón</h3>
      <div className="flex flex-1 flex-col justify-around">
        <div className="flex flex-1 items-center">
          <Connector single />
          <div className="flex w-[180px] flex-col items-center gap-2 sm:w-[200px]">
            <Trophy className={`size-9 ${campeon ? 'text-[#ffb599]' : 'text-[#52525b]'}`} strokeWidth={1.5} />
            <div className={`w-full rounded-xl border px-3 py-2 text-center text-sm font-bold ${campeon ? 'border-[#ffb599]/40 bg-[#ffb599]/10 text-[#ffb599]' : 'border-[#27272a] bg-[#18181b] text-[#52525b]'}`}>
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
        <div className="flex min-w-min items-stretch">
          {rondas.map((ronda, i) => (
            <Ronda key={ronda.fase} ronda={ronda} byKey={byKey} conConector={i > 0} />
          ))}
          <Campeon final={final} />
        </div>
      </div>
    </div>
  )
}
