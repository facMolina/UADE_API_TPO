import { useEffect, useState } from 'react'
import { HeroSection } from '@/components/HeroSection'
import { MatchCard } from '@/components/MatchCard'
import { MatchCardSkeleton } from '@/components/MatchCardSkeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from 'react-router-dom'
import { getPartidos, getLigaActiva, getClasificacion } from '@/lib/api'
import { useDocumentTitle } from '@/lib/utils'

function TablaLigaActiva({ liga, tabla, loading }) {
  if (!loading && !liga) return null
  return (
    <div className="bg-[#18181b] border border-[#27272a] rounded-2xl overflow-hidden shadow-lg">
      <div className="px-5 py-4 border-b border-[#27272a]">
        <h3 className="font-bold text-[#fafafa] text-base m-0">Tabla de posiciones</h3>
        <p className="text-[#71717a] text-xs mt-0.5">{loading ? 'Cargando...' : liga?.nombre}</p>
      </div>
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-[#a1a1aa] uppercase bg-[#27272a]/40">
          <tr>
            <th className="px-4 py-2.5 font-semibold text-center w-10">Pos</th>
            <th className="px-4 py-2.5 font-semibold">Equipo</th>
            <th className="px-4 py-2.5 font-semibold text-center w-12">PJ</th>
            <th className="px-4 py-2.5 font-semibold text-center w-10">G</th>
            <th className="px-4 py-2.5 font-semibold text-center w-10">P</th>
            <th className="px-4 py-2.5 font-semibold text-center w-12">PTS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#27272a]/50">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`skeleton-${i}`}>
                <td className="px-4 py-3"><Skeleton className="h-4 w-4 mx-auto rounded-full" /></td>
                <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                <td className="px-4 py-3"><Skeleton className="h-4 w-4 mx-auto" /></td>
                <td className="px-4 py-3"><Skeleton className="h-4 w-4 mx-auto" /></td>
                <td className="px-4 py-3"><Skeleton className="h-4 w-4 mx-auto" /></td>
                <td className="px-4 py-3"><Skeleton className="h-4 w-6 mx-auto" /></td>
              </tr>
            ))
          ) : tabla.length === 0 ? (
            <tr>
              <td colSpan="6" className="px-4 py-8 text-center text-[#71717a] text-sm">
                Sin equipos en la tabla todavía.
              </td>
            </tr>
          ) : (
            tabla.slice(0, 5).map((team, index) => (
              <tr key={team.idEquipo} className="hover:bg-[#27272a]/30 transition-colors">
                <td className="px-4 py-3 text-center text-[#a1a1aa] font-medium">{index + 1}</td>
                <td className="px-4 py-3 font-medium text-[#fafafa] truncate max-w-0">{team.nombre}</td>
                <td className="px-4 py-3 text-center text-[#a1a1aa]">{team.PJ}</td>
                <td className="px-4 py-3 text-center text-emerald-400">{team.PG}</td>
                <td className="px-4 py-3 text-center text-red-400">{team.PP}</td>
                <td className="px-4 py-3 text-center font-bold text-[#ffb599]">{team.puntosTotales}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      {!loading && liga && (
        <Link to="/clasificacion" className="block text-center text-[#ffb599] text-xs font-medium hover:underline py-3 border-t border-[#27272a]">
          Ver clasificación completa →
        </Link>
      )}
    </div>
  )
}

export function Home() {
  useDocumentTitle('Inicio')
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [ligaActiva, setLigaActiva] = useState(null)
  const [tabla, setTabla] = useState([])
  const [loadingTabla, setLoadingTabla] = useState(true)
  const [diasRestantesCierre, setDiasRestantesCierre] = useState(null)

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

  const fetchTabla = () => {
    setLoadingTabla(true)
    getLigaActiva()
      .then(liga => {
        setLigaActiva(liga)
        if (!liga) {
          setLoadingTabla(false)
          return
        }
        return Promise.all([
          getClasificacion(liga.idLiga).then(clas => setTabla(clas.tabla)),
          getPartidos({ idLiga: liga.idLiga, estado: 'pendiente' }).then(partidos => {
            const fechasFaseLiga = partidos.filter(p => p.fase === 'liga').map(p => p.fecha)
            if (fechasFaseLiga.length === 0) return
            const ultimaFecha = fechasFaseLiga.reduce((max, f) => (f > max ? f : max))
            const hoy = new Date().toISOString().slice(0, 10)
            const dias = Math.ceil((new Date(`${ultimaFecha}T00:00:00Z`) - new Date(`${hoy}T00:00:00Z`)) / 86400000)
            if (dias >= 0) setDiasRestantesCierre(dias)
          }),
        ]).finally(() => setLoadingTabla(false))
      })
      .catch(() => {
        setLigaActiva(null)
        setLoadingTabla(false)
      })
  }

  useEffect(() => {
    fetchMatches()
    fetchTabla()
  }, [])

  return (
    <>
      <HeroSection diasRestantesCierre={diasRestantesCierre} />

      {/* Próximos Partidos + tabla de la liga activa */}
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

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

          <div className="xl:col-span-1">
            <TablaLigaActiva liga={ligaActiva} tabla={tabla} loading={loadingTabla} />
          </div>
        </div>
      </section>
    </>
  )
}
