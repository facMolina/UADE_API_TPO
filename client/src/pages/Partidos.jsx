import { useEffect, useState } from 'react'
import { getPartidos } from '@/lib/api'
import { MatchCardSkeleton } from '@/components/MatchCardSkeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { MatchCard } from '@/components/MatchCard'
import { useDocumentTitle } from '@/lib/utils'

export function Partidos() {
  useDocumentTitle('Partidos')
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos') // 'todos', 'pendiente', 'jugado'

  const fetchMatches = () => {
    setLoading(true)
    setError(null)
    const fetchFilter = filter === 'todos' ? {} : { estado: filter }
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
  }, [filter])

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-[#fafafa] mb-2">Partidos</h1>
          <div className="flex items-center gap-3">
            <p className="text-[#71717a]">Calendario de la temporada.</p>
            {loading && <p className="text-[#a1a1aa] text-sm animate-pulse">Sincronizando fixture...</p>}
          </div>
        </div>
        
        <div className="flex bg-[#27272a] rounded-lg p-1">
          <button
            onClick={() => setFilter('todos')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'todos' ? 'bg-[#3f3f46] text-[#fafafa] shadow-sm' : 'text-[#a1a1aa] hover:text-[#fafafa]'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilter('pendiente')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'pendiente' ? 'bg-[#3f3f46] text-[#fafafa] shadow-sm' : 'text-[#a1a1aa] hover:text-[#fafafa]'
            }`}
          >
            Pendientes
          </button>
          <button
            onClick={() => setFilter('jugado')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'jugado' ? 'bg-[#3f3f46] text-[#fafafa] shadow-sm' : 'text-[#a1a1aa] hover:text-[#fafafa]'
            }`}
          >
            Jugados
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
        <div className="text-center py-16 bg-[#18181b] rounded-xl border border-[#27272a]">
          <p className="text-[#71717a]">No hay partidos que coincidan con el filtro seleccionado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => {
            const mappedMatch = {
              date: new Date(`${match.fecha}T${match.hora}`).toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase(),
              time: match.hora.substring(0, 5),
              localTeam: { initials: match.equipoLocal.nombre.substring(0, 2).toUpperCase(), name: match.equipoLocal.nombre },
              visitorTeam: { initials: match.equipoVisitante.nombre.substring(0, 2).toUpperCase(), name: match.equipoVisitante.nombre },
              venue: match.lugar,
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
