import { useEffect, useState, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getJugadores, getEquipos, getLigas } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'

const FILTER_DEBOUNCE_MS = 200

export function Jugadores() {
  const [players, setPlayers] = useState([])
  const [teams, setTeams] = useState([])
  const [ligas, setLigas] = useState([])
  // Conjunto de idEquipo con al menos un jugador en algún plantel: usado para
  // filtrar el select de Equipo y no ofrecer opciones que devuelvan 0 resultados.
  const [equiposConJugadores, setEquiposConJugadores] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [sort, setSort] = useState('apellido')
  const [order, setOrder] = useState('ASC')
  const [equipoFilter, setEquipoFilter] = useState('')
  const [temporadaFilter, setTemporadaFilter] = useState('')
  const [categoriaFilter, setCategoriaFilter] = useState('')

  useEffect(() => {
    Promise.all([getEquipos(), getLigas(), getJugadores()])
      .then(([teamsData, ligasData, allPlayers]) => {
        setTeams(teamsData)
        setLigas(ligasData)
        // Derivar qué equipos tienen al menos un jugador en plantel
        const setIds = new Set()
        allPlayers.forEach(j => {
          (j.Plantels || []).forEach(p => setIds.add(p.idEquipo))
        })
        setEquiposConJugadores(setIds)
      })
      .catch(console.error)
  }, [])

  const fetchPlayers = useCallback(() => {
    setLoading(true)
    setError(null)
    const filters = { sort, order }
    if (equipoFilter) filters.equipo = equipoFilter
    if (temporadaFilter) filters.temporada = temporadaFilter
    if (categoriaFilter) filters.categoria = categoriaFilter

    getJugadores(filters)
      .then(data => {
        setPlayers(Array.isArray(data) ? data : (data.data || []))
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [sort, order, equipoFilter, temporadaFilter, categoriaFilter])

  // Debounce: si el usuario cambia varios filtros seguidos solo se dispara el
  // último fetch tras 200ms de inactividad. Respeta el rate limiter (300/15min)
  // y evita pisar la UI con respuestas fuera de orden.
  useEffect(() => {
    const handle = setTimeout(fetchPlayers, FILTER_DEBOUNCE_MS)
    return () => clearTimeout(handle)
  }, [fetchPlayers])

  const temporadas = useMemo(
    () => Array.from(new Set(ligas.map(l => l.temporada))).filter(Boolean),
    [ligas],
  )

  // Si ya cargamos el set, filtramos. Si todavía está vacío (cargando), mostramos
  // todos para no esconder opciones sin razón visible.
  const teamsParaFiltro = useMemo(() => {
    if (equiposConJugadores.size === 0) return teams
    return teams.filter(t => equiposConJugadores.has(t.idEquipo))
  }, [teams, equiposConJugadores])

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#fafafa] mb-2 tracking-tight">Directorio de Jugadores</h1>
        <p className="text-[#a1a1aa] text-lg font-light mb-6">
          Explora todos los jugadores de la liga con sus equipos y torneos.
        </p>

        <div className="flex flex-col md:flex-row gap-4 bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
          <div className="flex-1">
            <label className="text-xs text-[#a1a1aa] font-semibold mb-1 block uppercase tracking-wider">Equipo</label>
            <select
              className="w-full bg-[#27272a] text-[#fafafa] border border-[#3f3f46] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ffb599]"
              value={equipoFilter}
              onChange={e => setEquipoFilter(e.target.value)}
            >
              <option value="">Todos</option>
              {teamsParaFiltro.map(t => (
                <option key={t.idEquipo} value={t.idEquipo}>{t.nombre}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#a1a1aa] font-semibold mb-1 block uppercase tracking-wider">Temporada</label>
            <select
              className="w-full bg-[#27272a] text-[#fafafa] border border-[#3f3f46] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ffb599]"
              value={temporadaFilter}
              onChange={e => setTemporadaFilter(e.target.value)}
            >
              <option value="">Todas</option>
              {temporadas.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#a1a1aa] font-semibold mb-1 block uppercase tracking-wider">Categoria</label>
            <select
              className="w-full bg-[#27272a] text-[#fafafa] border border-[#3f3f46] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ffb599]"
              value={categoriaFilter}
              onChange={e => setCategoriaFilter(e.target.value)}
            >
              <option value="">Todas</option>
              <option value="Mayores">Mayores</option>
              <option value="U19">U19</option>
              <option value="U17">U17</option>
              <option value="Juvenil">Juvenil</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#a1a1aa] font-semibold mb-1 block uppercase tracking-wider">Ordenar por</label>
            <select
              className="w-full bg-[#27272a] text-[#fafafa] border border-[#3f3f46] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ffb599]"
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              <option value="apellido">Apellido (A-Z)</option>
              <option value="nombre">Nombre (A-Z)</option>
              <option value="categoria">Categoria</option>
              <option value="torneosJugados">Torneos Jugados</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#a1a1aa] font-semibold mb-1 block uppercase tracking-wider">Orden</label>
            <select
              className="w-full bg-[#27272a] text-[#fafafa] border border-[#3f3f46] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ffb599]"
              value={order}
              onChange={e => setOrder(e.target.value)}
            >
              <option value="ASC">Ascendente</option>
              <option value="DESC">Descendente</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 flex flex-col items-center gap-4">
              <Skeleton className="w-20 h-20 rounded-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorMessage
          title="No pudimos cargar los jugadores"
          message={error}
          onRetry={fetchPlayers}
        />
      ) : players.length === 0 ? (
        <div className="text-center py-16 bg-[#18181b] rounded-2xl border border-[#27272a]">
          <p className="text-[#71717a] text-lg">No se encontraron jugadores con los filtros seleccionados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {players.map(player => (
            <Link
              key={player.idJugador}
              to={`/jugadores/${player.idJugador}`}
              className="group bg-[#18181b] border border-[#27272a] rounded-2xl p-6 hover:border-[#ffb599]/50 hover:bg-[#ffb599]/[0.02] hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#ffb599]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="w-16 h-16 rounded-full border border-[#3f3f46] group-hover:border-[#ffb599]/30 bg-[#27272a]/50 group-hover:bg-[#ffb599]/10 flex items-center justify-center text-xl font-black text-[#fafafa] group-hover:text-[#ffb599] transition-all duration-300 shrink-0">
                  {player.nombre.charAt(0)}{player.apellido.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base text-[#fafafa] leading-tight group-hover:text-[#ffb599] transition-colors truncate">
                    {player.apellido}, {player.nombre}
                  </h3>
                  <p className="text-[#a1a1aa] text-xs font-medium mt-0.5">{player.categoria}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-auto relative z-10">
                <div className="bg-[#27272a]/40 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-[#a1a1aa] uppercase font-semibold">Torneos</p>
                  <p className="text-lg font-black text-[#ffb599]">{player.torneosJugados ?? 0}</p>
                </div>
                <div className="bg-[#27272a]/40 rounded-lg p-2 text-center">
                  <p className="text-[10px] text-[#a1a1aa] uppercase font-semibold">Ganados</p>
                  <p className="text-lg font-bold text-[#fafafa]">{player.torneosGanados ?? 0}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
