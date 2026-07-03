import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { getPartidoById, getPlantel } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { useDocumentTitle } from '@/lib/utils'
import { STAT_COLUMNS } from '@/lib/stats'
import { StatLabel } from '@/components/StatLabel'

function BoxScore({ titulo, stats }) {
  if (stats.length === 0) {
    return (
      <div>
        <h3 className="text-lg font-bold text-[#fafafa] mb-3">{titulo}</h3>
        <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 text-center">
          <p className="text-[#71717a] text-sm">Sin estadísticas registradas para este equipo.</p>
        </div>
      </div>
    )
  }
  return (
    <div>
      <h3 className="text-lg font-bold text-[#fafafa] mb-3">{titulo}</h3>
      <div className="bg-[#18181b] border border-[#27272a] rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#27272a]">
              <th className="text-left font-semibold text-[#a1a1aa] px-4 py-3">Jugador</th>
              {STAT_COLUMNS.map(c => (
                <th key={c.key} className="text-center font-semibold text-[#a1a1aa] px-2 py-3 w-12">
                  <StatLabel label={c.label} description={c.description} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.map(s => (
              <tr key={s.idJugador} className="border-b border-[#27272a]/50 last:border-0 hover:bg-[#27272a]/20 transition-colors">
                <td className="px-4 py-2.5">
                  <Link to={`/jugadores/${s.idJugador}`} className="font-medium text-[#fafafa] hover:text-[#ffb599] transition-colors">
                    {s.Jugador?.nombre} {s.Jugador?.apellido}
                  </Link>
                </td>
                {STAT_COLUMNS.map(c => (
                  <td key={c.key} className={`text-center px-2 py-2.5 tabular-nums ${c.key === 'puntos' ? 'font-bold text-[#ffb599]' : 'text-[#a1a1aa]'}`}>
                    {s[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function PartidoDetalle() {
  const { id } = useParams()
  const [partido, setPartido] = useState(null)
  const [statsLocal, setStatsLocal] = useState([])
  const [statsVisitante, setStatsVisitante] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useDocumentTitle(partido ? `${partido.equipoLocal?.nombre} vs ${partido.equipoVisitante?.nombre}` : 'Cargando Partido')

  const fetchPartido = () => {
    setLoading(true)
    setError(null)
    getPartidoById(id)
      .then(async data => {
        // Las stats traen idJugador pero no el equipo; lo derivamos del plantel de la liga.
        const stats = data.EstadisticaJugadorPartidos || []
        if (stats.length > 0) {
          const plantel = await getPlantel(data.idLiga)
          const equipoPorJugador = new Map(plantel.map(p => [p.idJugador, p.idEquipo]))
          setStatsLocal(stats.filter(s => equipoPorJugador.get(s.idJugador) === data.idLocal))
          setStatsVisitante(stats.filter(s => equipoPorJugador.get(s.idJugador) === data.idVisitante))
        } else {
          setStatsLocal([])
          setStatsVisitante([])
        }
        setPartido(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchPartido()
  }, [id])

  if (error && !loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
        <Link to="/partidos" className="inline-flex items-center gap-2 mb-8 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors">
          <span>←</span> Volver a partidos
        </Link>
        <ErrorMessage
          title="Error al cargar el partido"
          message="No pudimos encontrar la información del partido que buscas. Puede que no exista o haya un error de conexión."
          onRetry={fetchPartido}
        />
      </div>
    )
  }

  const jugado = partido && partido.puntosLocal !== null
  const ganoLocal = jugado && partido.puntosLocal > partido.puntosVisitante
  const ganoVisitante = jugado && partido.puntosVisitante > partido.puntosLocal
  const venue = partido?.Estadio?.nombre || partido?.lugar
  const FASE_LABEL = { cuartos: 'Cuartos de final', semifinal: 'Semifinal', final: 'Final' }
  const faseLabel = FASE_LABEL[partido?.fase]

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <Link to="/partidos" className="inline-flex items-center gap-2 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors">
          <span>←</span> Volver a partidos
        </Link>
        {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Obteniendo datos...</p>}
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-[24px] mb-12" />
      ) : (
        <div className="bg-[#18181b] border border-[#27272a] rounded-[24px] p-6 md:p-10 mb-12 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb599]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />

          {faseLabel && (
            <div className="flex justify-center mb-4 relative z-10">
              <span className="font-bold text-[#ffb599] text-xs uppercase tracking-wider px-3 py-1 bg-[#ffb599]/10 border border-[#ffb599]/20 rounded-full">
                {faseLabel}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8 text-sm text-[#a1a1aa] relative z-10">
            <span className="font-medium">{partido.Liga?.nombre}</span>
            {partido.Liga?.Categoria?.nombre && <span className="text-[#3f3f46]">·</span>}
            {partido.Liga?.Categoria?.nombre && <span>{partido.Liga.Categoria.nombre}</span>}
            {partido.Liga?.Temporada?.nombre && <span className="text-[#3f3f46]">·</span>}
            {partido.Liga?.Temporada?.nombre && <span>{partido.Liga.Temporada.nombre}</span>}
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 md:gap-8 relative z-10">
            <Link to={`/equipos/${partido.idLocal}`} className="flex flex-col items-center gap-2 sm:gap-3 group min-w-0">
              <div className={`w-14 h-14 sm:w-20 sm:h-20 md:w-28 md:h-28 rounded-[1.5rem] flex items-center justify-center text-xl sm:text-3xl md:text-4xl font-black border transition-all shrink-0 ${ganoLocal ? 'bg-[#362621] border-[#ffb599]/30 text-[#ffb599]' : 'bg-[#27272a]/50 border-[#3f3f46] text-[#fafafa]'} group-hover:scale-105`}>
                {partido.equipoLocal?.nombre.substring(0, 2).toUpperCase()}
              </div>
              <span className="font-bold text-[#fafafa] text-center group-hover:text-[#ffb599] transition-colors text-xs sm:text-base w-full truncate px-1">{partido.equipoLocal?.nombre}</span>
              <span className="text-[10px] sm:text-xs text-[#71717a]">Local</span>
            </Link>

            <div className="flex flex-col items-center shrink-0">
              {jugado ? (
                <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4">
                  <span className={`text-3xl sm:text-5xl md:text-6xl font-black ${ganoLocal ? 'text-[#ffb599]' : 'text-[#fafafa]'}`}>{partido.puntosLocal}</span>
                  <span className="text-[#71717a] text-lg sm:text-2xl font-light">-</span>
                  <span className={`text-3xl sm:text-5xl md:text-6xl font-black ${ganoVisitante ? 'text-[#ffb599]' : 'text-[#fafafa]'}`}>{partido.puntosVisitante}</span>
                </div>
              ) : (
                <div className="flex items-center justify-center size-10 sm:size-14 rounded-full bg-[#27272a]/40 border border-[#3f3f46]/50">
                  <span className="font-bold text-[#71717a] tracking-widest text-xs sm:text-base">VS</span>
                </div>
              )}
              {!jugado && <span className="text-[10px] sm:text-xs text-amber-400 font-semibold mt-2 sm:mt-3 uppercase tracking-wider">Pendiente</span>}
            </div>

            <Link to={`/equipos/${partido.idVisitante}`} className="flex flex-col items-center gap-2 sm:gap-3 group min-w-0">
              <div className={`w-14 h-14 sm:w-20 sm:h-20 md:w-28 md:h-28 rounded-[1.5rem] flex items-center justify-center text-xl sm:text-3xl md:text-4xl font-black border transition-all shrink-0 ${ganoVisitante ? 'bg-[#362621] border-[#ffb599]/30 text-[#ffb599]' : 'bg-[#27272a]/50 border-[#3f3f46] text-[#fafafa]'} group-hover:scale-105`}>
                {partido.equipoVisitante?.nombre.substring(0, 2).toUpperCase()}
              </div>
              <span className="font-bold text-[#fafafa] text-center group-hover:text-[#ffb599] transition-colors text-xs sm:text-base w-full truncate px-1">{partido.equipoVisitante?.nombre}</span>
              <span className="text-[10px] sm:text-xs text-[#71717a]">Visitante</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-8 text-sm text-[#71717a] relative z-10">
            <span>{new Date(`${partido.fecha}T${partido.hora}`).toLocaleDateString('es-ES', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</span>
            <span className="text-[#3f3f46]">·</span>
            <span>{partido.hora?.substring(0, 5)} hs</span>
            {venue && (
              <>
                <span className="text-[#3f3f46]">·</span>
                <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{venue}</span>
              </>
            )}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a]/50 pb-3">Estadísticas del partido</h2>
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        ) : !jugado ? (
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
            <p className="text-[#71717a] font-medium">Este partido todavía no se jugó.</p>
          </div>
        ) : statsLocal.length === 0 && statsVisitante.length === 0 ? (
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
            <p className="text-[#71717a] font-medium">No se cargaron estadísticas por jugador para este partido.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BoxScore titulo={partido.equipoLocal?.nombre} stats={statsLocal} />
            <BoxScore titulo={partido.equipoVisitante?.nombre} stats={statsVisitante} />
          </div>
        )}
      </div>
    </div>
  )
}
