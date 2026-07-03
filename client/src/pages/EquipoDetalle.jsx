import { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { getEquipoById, getPlantel, getClasificacion } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { MatchCard } from '@/components/MatchCard'
import { MatchCardSkeleton } from '@/components/MatchCardSkeleton'
import { MiniCalendar } from '@/components/MiniCalendar'
import { useDocumentTitle } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function EquipoDetalle() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Temporada elegida (una liga = una temporada+categoría para este equipo)
  const [idLigaSel, setIdLigaSel] = useState(null)
  const [roster, setRoster] = useState([])
  const [posicion, setPosicion] = useState(null)
  const [loadingTemporada, setLoadingTemporada] = useState(false)

  useDocumentTitle(team ? team.nombre : 'Cargando Equipo')

  const fetchTeam = () => {
    setLoading(true)
    setError(null)
    getEquipoById(id)
      .then(data => {
        setTeam(data)
        // Si viene ?liga= (ej. desde el historial de un jugador) y el equipo
        // participó en esa liga, preseleccionar esa temporada; si no, la activa.
        const ligaParam = searchParams.get('liga')
        const desdeParam = ligaParam
          ? data.Participacions?.find(p => p.idLiga === Number(ligaParam))
          : null
        const sel = desdeParam
          || data.Participacions?.find(p => p.Liga?.estado === 'activa')
          || data.Participacions?.[0]
          || null
        setIdLigaSel(sel ? sel.idLiga : null)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchTeam()
    // Re-seleccionar temporada si cambia el equipo o el ?liga= (navegación
    // entre entradas del historial de distintos jugadores hacia el mismo equipo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, searchParams.get('liga')])

  // Participacion (stats de esa temporada) del equipo en la liga elegida
  const stats = useMemo(
    () => team?.Participacions?.find(p => p.idLiga === idLigaSel) || null,
    [team, idLigaSel],
  )

  // Al cambiar de temporada: recomponer plantel de esa liga + posición en su tabla
  useEffect(() => {
    if (!idLigaSel) {
      setRoster([])
      setPosicion(null)
      return
    }
    setLoadingTemporada(true)
    Promise.all([
      getPlantel(idLigaSel).then(entries =>
        entries.filter(e => e.idEquipo === Number(id)).map(e => ({ ...e.Jugador, numero: e.numero }))
      ),
      getClasificacion(idLigaSel).then(clas => {
        const idx = clas.tabla.findIndex(t => t.idEquipo === Number(id))
        return idx === -1 ? null : { puesto: idx + 1, total: clas.tabla.length }
      }),
    ])
      .then(([plantel, pos]) => {
        setRoster(plantel)
        setPosicion(pos)
        setLoadingTemporada(false)
      })
      .catch(() => setLoadingTemporada(false))
  }, [idLigaSel, id])

  if (error && !loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
        <Link to="/equipos" className="inline-flex items-center gap-2 mb-8 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors">
          <span>←</span> Volver a equipos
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
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <Link to="/equipos" className="inline-flex items-center gap-2 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors">
          <span>←</span> Volver a equipos
        </Link>
        {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Obteniendo datos...</p>}
      </div>

      {/* Cabecera del equipo */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-[#18181b] border border-[#27272a] rounded-[24px] p-6 md:p-10 mb-12 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb599]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        
        {loading ? (
          <Skeleton className="w-32 h-32 md:w-40 md:h-40 rounded-[1.5rem] flex-shrink-0" />
        ) : (
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-[1.5rem] bg-[#27272a]/50 border border-[#3f3f46] shadow-md flex items-center justify-center text-5xl font-black text-[#fafafa] flex-shrink-0">
            {team.nombre.substring(0, 2).toUpperCase()}
          </div>
        )}
        
        <div className="flex-1 w-full text-center md:text-left relative z-10">
          {loading ? (
            <>
              <Skeleton className="h-10 w-64 mb-4 mx-auto md:mx-0" />
              <Skeleton className="h-5 w-48 mb-8 mx-auto md:mx-0" />
            </>
          ) : (
            <>
              <h1 className="text-4xl md:text-5xl font-black text-[#fafafa] mb-2 tracking-tight">{team.nombre}</h1>
              <p className="text-[#a1a1aa] mb-8 font-medium">Entrenador: <span className="text-[#fafafa]">{team.entrenador || 'No asignado'}</span></p>
            </>
          )}
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Puntos Totales</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#ffb599]">{stats?.puntosTotales ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Victorias</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#fafafa]">{stats?.partidosGanados ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Derrotas</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#fafafa]">{stats?.partidosPerdidos ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Dif. Puntos</p>
              {loading ? <Skeleton className="h-8 w-16" /> : (
                <p className={`text-3xl font-black ${stats?.diferenciaPuntos > 0 ? 'text-emerald-400' : stats?.diferenciaPuntos < 0 ? 'text-red-400' : 'text-[#fafafa]'}`}>
                  {(stats?.diferenciaPuntos ?? 0) > 0 ? `+${stats.diferenciaPuntos}` : (stats?.diferenciaPuntos ?? 0)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Plantel (Jugadores) */}
        <div className="lg:col-span-1">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <h2 className="text-2xl font-bold text-[#fafafa]">Plantel</h2>
            {!loading && team?.Participacions?.length > 0 && (
              <Select value={idLigaSel ? String(idLigaSel) : ''} onValueChange={v => setIdLigaSel(Number(v))}>
                <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Temporada" /></SelectTrigger>
                <SelectContent>
                  {team.Participacions.map(p => (
                    <SelectItem key={p.idLiga} value={String(p.idLiga)}>
                      {p.Liga?.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {!loading && (
            <div className="mb-6 pb-6 border-b border-[#27272a]/50">
              {loadingTemporada ? (
                <Skeleton className="h-5 w-40" />
              ) : posicion ? (
                <p className="text-sm text-[#a1a1aa]">
                  <span className="font-bold text-[#ffb599]">{posicion.puesto}°</span> de {posicion.total} · {stats?.puntosTotales ?? 0} PTS
                </p>
              ) : (
                <p className="text-sm text-[#71717a]">Sin datos de posición para esta temporada.</p>
              )}
            </div>
          )}

          {loading || loadingTemporada ? (
            <ul className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="bg-[#18181b] border border-[#27272a] rounded-xl p-4">
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </li>
              ))}
            </ul>
          ) : roster.length > 0 ? (
            <ul className="space-y-3">
              {roster.map(jugador => (
                <li key={jugador.idJugador}>
                  <Link
                    to={`/jugadores/${jugador.idJugador}`}
                    className="bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex justify-between items-center hover:border-[#3f3f46] hover:bg-[#27272a]/20 transition-all"
                  >
                    <div>
                      <p className="font-bold text-[#fafafa]">{jugador.nombre} {jugador.apellido}</p>
                      {jugador.posicion && (
                        <p className="text-xs font-medium text-[#a1a1aa] mt-1">{jugador.posicion}</p>
                      )}
                    </div>
                    {jugador.numero != null && (
                      <div className="w-10 h-10 rounded-full bg-[#27272a] border border-[#3f3f46] flex items-center justify-center font-bold text-[#fafafa] shrink-0">
                        {jugador.numero}
                      </div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
              <p className="text-[#71717a] font-medium">No hay jugadores registrados.</p>
            </div>
          )}
        </div>

        {/* Partidos */}
        <div className="lg:col-span-2">
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a]/50 pb-3">Próximos Partidos</h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <MatchCardSkeleton />
              </div>
            ) : team.partidosPendientes && team.partidosPendientes.length > 0 ? (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {team.partidosPendientes.map(match => {
                    const isLocal = match.condicion === 'Local'
                    const rival = isLocal ? match.equipoVisitante : match.equipoLocal
                    const mappedMatch = {
                      idPartido: match.idPartido,
                      fase: match.fase,
                      date: new Date(`${match.fecha}T${match.hora}`).toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase(),
                      time: match.hora.substring(0, 5),
                      localTeam: isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                      visitorTeam: !isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                      venue: match.Estadio?.nombre,
                      homeScore: null,
                      awayScore: null,
                      isFinished: false
                    }
                    return <MatchCard key={match.idPartido} {...mappedMatch} />
                  })}
                </div>
                <div className="xl:col-span-1">
                  <MiniCalendar
                    partidos={team.partidosPendientes.map(match => {
                      const isLocal = match.condicion === 'Local'
                      const rival = isLocal ? match.equipoVisitante : match.equipoLocal
                      return { idPartido: match.idPartido, fecha: match.fecha, label: `vs ${rival.nombre}` }
                    })}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
                <p className="text-[#71717a] font-medium">No hay partidos pendientes.</p>
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a]/50 pb-3">Últimos Resultados</h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <MatchCardSkeleton />
                <MatchCardSkeleton />
              </div>
            ) : team.partidosJugados && team.partidosJugados.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {team.partidosJugados.map(match => {
                  const isLocal = match.condicion === 'Local'
                  const rival = isLocal ? match.equipoVisitante : match.equipoLocal
                  const myScore = isLocal ? match.puntosLocal : match.puntosVisitante;
                  const rivalScore = isLocal ? match.puntosVisitante : match.puntosLocal;
                  const won = myScore > rivalScore;
                  const tied = myScore === rivalScore;

                  const mappedMatch = {
                    idPartido: match.idPartido,
                    fase: match.fase,
                    date: new Date(`${match.fecha}T${match.hora}`).toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase(),
                    time: match.hora.substring(0, 5),
                    localTeam: isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                    visitorTeam: !isLocal ? { initials: team.nombre.substring(0, 2).toUpperCase(), name: team.nombre } : { initials: rival.nombre.substring(0, 2).toUpperCase(), name: rival.nombre },
                    venue: match.Estadio?.nombre,
                    homeScore: match.puntosLocal,
                    awayScore: match.puntosVisitante,
                    isFinished: true
                  }
                  return (
                    <div key={match.idPartido} className="relative">
                      {/* Badge de resultado */}
                      <div className={`absolute -top-3 -right-3 z-20 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-lg pointer-events-none ${won ? 'bg-emerald-500 text-white shadow-emerald-500/20' : tied ? 'bg-yellow-500 text-white shadow-yellow-500/20' : 'bg-[#3f3f46] text-white shadow-black/20'}`}>
                        {won ? 'Victoria' : tied ? 'Empate' : 'Derrota'}
                      </div>
                      <MatchCard {...mappedMatch} />
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
                <p className="text-[#71717a] font-medium">No hay resultados registrados aún.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
