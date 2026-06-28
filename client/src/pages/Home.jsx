import { useEffect, useState } from 'react'
import { HeroSection } from '@/components/HeroSection'
import { MatchCard } from '@/components/MatchCard'
import { MatchCardSkeleton } from '@/components/MatchCardSkeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Link } from 'react-router-dom'
import { getPartidos } from '@/lib/api'
import { useDocumentTitle } from '@/lib/utils'

export function Home() {
  useDocumentTitle('Inicio')
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchMatches = () => {
    setLoading(true)
    setError(null)
    getPartidos({ estado: 'pendiente' })
      .then(data => {
        setMatches(data.slice(0, 3))
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchMatches()
  }, [])

  return (
    <>
      <HeroSection />

      {/* Próximos Partidos */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-bold text-[#fafafa] text-2xl m-0">Próximos Partidos</h2>
            {loading && <p className="text-[#a1a1aa] text-sm mt-1 animate-pulse">Buscando encuentros...</p>}
          </div>
          <Link to="/partidos" className="text-[#ffb599] text-sm font-medium hover:underline transition-colors flex items-center gap-1 group">
            Ver todos 
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <MatchCardSkeleton />
            <MatchCardSkeleton />
            <MatchCardSkeleton />
          </div>
        ) : error ? (
          <ErrorMessage 
            title="Error al cargar partidos" 
            message="No pudimos recuperar los próximos encuentros. Verifica tu conexión o intenta de nuevo."
            onRetry={fetchMatches}
          />
        ) : matches.length === 0 ? (
          <div className="text-center py-12 bg-[#18181b] rounded-xl border border-[#27272a]">
            <p className="text-[#71717a]">No hay próximos partidos agendados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
      </section>
    </>
  )
}
