import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getEquipoById, getPlantel } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { MatchCard } from '@/components/MatchCard'
import { MatchCardSkeleton } from '@/components/MatchCardSkeleton'
import { useDocumentTitle } from '@/lib/utils'

export function EquipoDetalle() {
  const { id } = useParams()
  const [team, setTeam] = useState(null)
  const [stats, setStats] = useState(null)
  const [roster, setRoster] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useDocumentTitle(team ? team.nombre : 'Cargando Equipo')

  const fetchTeam = () => {
    setLoading(true)
    setError(null)
    getEquipoById(id)
      .then(async data => {
        // Las stats viven en Participacion (una por liga); tomamos la liga activa.
        const part = data.Participacions?.find(p => p.Liga?.estado === 'activa') || data.Participacions?.[0] || null
        let plantel = []
        if (part) {
          const entries = await getPlantel(part.idLiga)
          plantel = entries.filter(e => e.idEquipo === Number(id)).map(e => e.Jugador)
        }
        setTeam(data)
        setStats(part)
        setRoster(plantel)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchTeam()
  }, [id])

  if (error && !loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-8 py-16">
        <Link to="/equipos" className="inline-block mb-8 text-[#a1a1aa] hover:text-[#fafafa] transition-colors">
          ← Volver a equipos
        </Link>
        <ErrorMessage 
          title="Error al cargar el equipo" 
          message="No pudimos encontrar la información del equipo que buscas. Puede que no exista o haya un error de conexión."
          onRetry={fetchTeam}
        />
      </div>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-16">
      <div className="flex justify-between items-center mb-8">
        <Link to="/equipos" className="text-[#a1a1aa] hover:text-[#fafafa] transition-colors">
          ← Volver a equipos
        </Link>
        {loading && <p className="text-[#a1a1aa] text-sm animate-pulse">Obteniendo datos del equipo...</p>}
      </div>

      {/* Cabecera del equipo */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-[#18181b] border border-[#27272a] rounded-2xl p-8 mb-12">
        {loading ? (
          <Skeleton className="w-32 h-32 rounded-full flex-shrink-0" />
        ) : (
          <div className="w-32 h-32 rounded-full bg-[#27272a] flex items-center justify-center text-4xl font-bold text-[#ffb599] flex-shrink-0">
            {team.nombre.substring(0, 2).toUpperCase()}
          </div>
        )}
        
        <div className="flex-1 w-full text-center md:text-left">
          {loading ? (
            <>
              <Skeleton className="h-10 w-64 mb-4 mx-auto md:mx-0" />
              <Skeleton className="h-5 w-48 mb-8 mx-auto md:mx-0" />
            </>
          ) : (
            <>
              <h1 className="text-4xl font-bold text-[#fafafa] mb-2">{team.nombre}</h1>
              <p className="text-[#a1a1aa] mb-6">Entrenador: <span className="text-[#fafafa]">{team.entrenador || 'No asignado'}</span></p>
            </>
          )}
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#27272a]/50 rounded-lg p-3">
              <p className="text-xs text-[#a1a1aa] uppercase mb-1">Puntos Totales</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-2xl font-bold text-[#ffb599]">{stats?.puntosTotales ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/50 rounded-lg p-3">
              <p className="text-xs text-[#a1a1aa] uppercase mb-1">Victorias</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-2xl font-bold text-[#fafafa]">{stats?.partidosGanados ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/50 rounded-lg p-3">
              <p className="text-xs text-[#a1a1aa] uppercase mb-1">Derrotas</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-2xl font-bold text-[#fafafa]">{stats?.partidosPerdidos ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/50 rounded-lg p-3">
              <p className="text-xs text-[#a1a1aa] uppercase mb-1">Dif. Puntos</p>
              {loading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold text-[#fafafa]">{(stats?.diferenciaPuntos ?? 0) > 0 ? `+${stats.diferenciaPuntos}` : (stats?.diferenciaPuntos ?? 0)}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Plantel (Jugadores) */}
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a] pb-2">Plantel</h2>
          
          {loading ? (
            <ul className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="bg-[#18181b] border border-[#27272a] rounded-lg p-4">
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </li>
              ))}
            </ul>
          ) : roster.length > 0 ? (
            <ul className="space-y-3">
              {roster.map(jugador => (
                <li key={jugador.idJugador} className="bg-[#18181b] border border-[#27272a] rounded-lg p-4 flex justify-between items-center hover:border-[#3f3f46] transition-colors">
                  <div>
                    <p className="font-semibold text-[#fafafa]">{jugador.nombre} {jugador.apellido}</p>
                    <p className="text-xs text-[#a1a1aa]">{jugador.categoria} {jugador.posicion ? `• ${jugador.posicion}` : ''}</p>
                  </div>
                  {jugador.numero && (
                    <div className="w-8 h-8 rounded bg-[#27272a] flex items-center justify-center text-sm font-bold text-[#fafafa]">
                      {jugador.numero}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#71717a] italic">No hay jugadores registrados en este equipo.</p>
          )}
        </div>

        {/* Partidos */}
        <div className="lg:col-span-2">
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a] pb-2">Próximos Partidos</h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MatchCardSkeleton />
              </div>
            ) : team.partidosPendientes && team.partidosPendientes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {team.partidosPendientes.map(match => {
                  const isLocal = match.condicion === 'Local'
                  const rival = isLocal ? match.equipoVisitante : match.equipoLocal
                  const mappedMatch = {
                    date: new Date(`${match.fecha}T${match.hora}`).toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase(),
                    time: match.hora.substring(0, 5),
                    localTeam: isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                    visitorTeam: !isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                    venue: match.lugar,
                    homeScore: null,
                    awayScore: null,
                    isFinished: false
                  }
                  return <MatchCard key={match.idPartido} {...mappedMatch} />
                })}
              </div>
            ) : (
              <p className="text-[#71717a] italic">No hay partidos pendientes.</p>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a] pb-2">Últimos Resultados</h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MatchCardSkeleton />
                <MatchCardSkeleton />
              </div>
            ) : team.partidosJugados && team.partidosJugados.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {team.partidosJugados.map(match => {
                  const isLocal = match.condicion === 'Local'
                  const rival = isLocal ? match.equipoVisitante : match.equipoLocal
                  const myScore = isLocal ? match.puntosLocal : match.puntosVisitante;
                  const rivalScore = isLocal ? match.puntosVisitante : match.puntosLocal;
                  const won = myScore > rivalScore;
                  const tied = myScore === rivalScore;

                  const mappedMatch = {
                    date: new Date(`${match.fecha}T${match.hora}`).toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase(),
                    time: match.hora.substring(0, 5),
                    localTeam: isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                    visitorTeam: !isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                    venue: match.lugar,
                    homeScore: match.puntosLocal,
                    awayScore: match.puntosVisitante,
                    isFinished: true
                  }
                  return (
                    <div key={match.idPartido} className="relative">
                      {/* Badge de resultado */}
                      <div className={`absolute -top-3 -right-3 z-10 text-xs font-bold px-2 py-1 rounded-full ${won ? 'bg-green-500/20 text-green-400 border border-green-500/30' : tied ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                        {won ? 'Victoria' : tied ? 'Empate' : 'Derrota'}
                      </div>
                      <MatchCard {...mappedMatch} />
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-[#71717a] italic">No hay resultados registrados aún.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
