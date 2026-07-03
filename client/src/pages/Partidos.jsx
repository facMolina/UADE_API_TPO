import { useEffect, useState } from 'react'
import { getPartidos, getLigas } from '@/lib/api'
import { MatchCardSkeleton } from '@/components/MatchCardSkeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { MatchCard } from '@/components/MatchCard'
import { useDocumentTitle } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function Partidos() {
  useDocumentTitle('Partidos')
  const [matches, setMatches] = useState([])
  const [ligas, setLigas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos') // 'todos', 'pendiente', 'jugado'
  const [ligaFilter, setLigaFilter] = useState('todas')

  useEffect(() => {
    getLigas().then(setLigas).catch(() => {})
  }, [])

  const fetchMatches = () => {
    setLoading(true)
    setError(null)
    const fetchFilter = {
      ...(filter === 'todos' ? {} : { estado: filter }),
      ...(ligaFilter === 'todas' ? {} : { idLiga: ligaFilter }),
    }
    getPartidos(fetchFilter)
      .then(data => {
        setMatches(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchMatches()
  }, [filter, ligaFilter])

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-[#fafafa] mb-2 tracking-tight">Partidos</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-[#a1a1aa] text-lg font-light">Calendario de la temporada.</p>
            {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Sincronizando fixture...</p>}
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        <Select value={ligaFilter} onValueChange={setLigaFilter}>
          <SelectTrigger className="w-full sm:w-52"><SelectValue placeholder="Liga" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las ligas</SelectItem>
            {ligas.map(l => (
              <SelectItem key={l.idLiga} value={String(l.idLiga)}>{l.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative scroll-fade-x w-full md:w-auto">
          <div className="flex bg-[#18181b] border border-[#27272a] rounded-lg p-1 overflow-x-auto no-scrollbar w-full shadow-sm">
            <button
              onClick={() => setFilter('todos')}
              className={`px-5 py-2.5 rounded-md text-sm font-semibold transition-all flex-1 whitespace-nowrap ${
                filter === 'todos' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilter('pendiente')}
              className={`px-5 py-2.5 rounded-md text-sm font-semibold transition-all flex-1 whitespace-nowrap ${
                filter === 'pendiente' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
              }`}
            >
              Pendientes
            </button>
            <button
              onClick={() => setFilter('jugado')}
              className={`px-5 py-2.5 rounded-md text-sm font-semibold transition-all flex-1 whitespace-nowrap ${
                filter === 'jugado' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
              }`}
            >
              Jugados
            </button>
          </div>
        </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <MatchCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorMessage 
          title="Fallo al cargar partidos" 
          message="Hubo un problema descargando el fixture de la base de datos."
          onRetry={fetchMatches}
        />
      ) : matches.length === 0 ? (
        <div className="text-center py-16 bg-[#18181b] rounded-2xl border border-[#27272a]">
          <p className="text-[#71717a] text-lg">No hay partidos que coincidan con el filtro seleccionado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {matches.map((match) => {
            const mappedMatch = {
              idPartido: match.idPartido,
              fase: match.fase,
              date: new Date(`${match.fecha}T${match.hora}`).toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase(),
              time: match.hora.substring(0, 5),
              localTeam: { initials: match.equipoLocal.nombre.substring(0, 2).toUpperCase(), name: match.equipoLocal.nombre },
              visitorTeam: { initials: match.equipoVisitante.nombre.substring(0, 2).toUpperCase(), name: match.equipoVisitante.nombre },
              venue: match.Estadio?.nombre,
              homeScore: match.puntosLocal,
              awayScore: match.puntosVisitante,
              isFinished: match.puntosLocal !== null
            }
            return <MatchCard key={match.idPartido} {...mappedMatch} />
          })}
        </div>
      )}
    </div>
  )
}
