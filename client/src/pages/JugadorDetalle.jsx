import { useCallback, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getJugadorById } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { useDocumentTitle } from '@/lib/utils'
import { STAT_COLUMNS } from '@/lib/stats'
import { StatLabel } from '@/components/StatLabel'
import { ScrollFade } from '@/components/ScrollFade'

export function JugadorDetalle() {
  const { id } = useParams()
  const [jugador, setJugador] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [temporadaFilter, setTemporadaFilter] = useState('total')

  useDocumentTitle(jugador ? `${jugador.nombre} ${jugador.apellido}` : 'Cargando Jugador')

  const fetchJugador = useCallback(() => {
    setLoading(true)
    setError(null)
    const filters = temporadaFilter === 'total' ? {} : { idTemporada: temporadaFilter }
    getJugadorById(id, filters)
      .then(data => {
        setJugador(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [id, temporadaFilter])

  useEffect(() => {
    fetchJugador()
  }, [fetchJugador])

  if (error && !loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
        <Link to="/jugadores" className="inline-flex items-center gap-2 mb-8 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors">
          <span>←</span> Volver a jugadores
        </Link>
        <ErrorMessage
          title="Error al cargar el jugador"
          message="No pudimos encontrar la información del jugador que buscas. Puede que no exista o haya un error de conexión."
          onRetry={fetchJugador}
        />
      </div>
    )
  }

  const historial = jugador?.Plantels || []
  const temporadas = [...new Map(
    historial
      .filter(entry => entry.Liga?.Temporada)
      .map(entry => [entry.Liga.Temporada.idTemporada, entry.Liga.Temporada])
  ).values()]
  const estadisticas = jugador?.estadisticas

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <Link to="/jugadores" className="inline-flex items-center gap-2 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors">
          <span>←</span> Volver a jugadores
        </Link>
        {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Obteniendo datos...</p>}
      </div>

      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-[#18181b] border border-[#27272a] rounded-[24px] p-6 md:p-10 mb-12 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb599]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />

        {loading ? (
          <Skeleton className="w-32 h-32 md:w-40 md:h-40 rounded-full flex-shrink-0" />
        ) : (
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-[#27272a]/50 border border-[#3f3f46] shadow-md flex items-center justify-center text-5xl font-black text-[#fafafa] flex-shrink-0">
            {jugador.nombre.charAt(0)}{jugador.apellido.charAt(0)}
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
              <h1 className="text-4xl md:text-5xl font-black text-[#fafafa] mb-2 tracking-tight">
                {jugador.nombre} {jugador.apellido}
              </h1>
              <p className="text-[#a1a1aa] mb-8 font-medium">
                Posición: <span className="text-[#fafafa]">{jugador.posicion || 'No asignada'}</span>
              </p>
            </>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Edad</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#ffb599]">{jugador.edad ?? '—'}</p>}
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Altura</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#fafafa]">{jugador.altura ? `${jugador.altura}cm` : '—'}</p>}
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Torneos jugados</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#fafafa]">{jugador.torneosJugados ?? 0}</p>}
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4 flex flex-col justify-center">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Torneos ganados</p>
              {loading ? <Skeleton className="h-8 w-12" /> : <p className="text-3xl font-black text-[#ffb599]">{jugador.torneosGanados ?? 0}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-[#27272a]/50 pb-3">
          <h2 className="text-2xl font-bold text-[#fafafa]">Estadísticas</h2>
          {temporadas.length > 0 && (
            <ScrollFade className="flex bg-[#18181b] border border-[#27272a] rounded-lg p-1 overflow-x-auto no-scrollbar shadow-sm">
              <button
                onClick={() => setTemporadaFilter('total')}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
                  temporadaFilter === 'total' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
                }`}
              >
                Total
              </button>
              {temporadas.map(t => (
                <button
                  key={t.idTemporada}
                  onClick={() => setTemporadaFilter(String(t.idTemporada))}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
                    temporadaFilter === String(t.idTemporada) ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
                  }`}
                >
                  {t.nombre}
                </button>
              ))}
            </ScrollFade>
          )}
        </div>

        {loading ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : !estadisticas || estadisticas.partidosJugados === 0 ? (
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
            <p className="text-[#71717a] font-medium">
              {temporadaFilter === 'total' ? 'Todavía no tiene estadísticas registradas.' : 'No jugó partidos con estadísticas en esta temporada.'}
            </p>
          </div>
        ) : (
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#27272a]/50 p-px">
              <div className="bg-[#18181b] p-4 text-center">
                <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Partidos</p>
                <p className="text-2xl font-black text-[#fafafa]">{estadisticas.partidosJugados}</p>
              </div>
              <div className="bg-[#18181b] p-4 text-center">
                <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Puntos/PJ</p>
                <p className="text-2xl font-black text-[#ffb599]">{estadisticas.promedios.puntos}</p>
              </div>
              <div className="bg-[#18181b] p-4 text-center">
                <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Valoración</p>
                <p className="text-2xl font-black text-[#fafafa]">{estadisticas.valoracionTotal}</p>
              </div>
              <div className="bg-[#18181b] p-4 text-center">
                <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Valoración/PJ</p>
                <p className="text-2xl font-black text-[#fafafa]">{estadisticas.valoracionPromedio}</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#27272a]">
                    <th className="text-left font-semibold text-[#a1a1aa] px-4 py-3"></th>
                    {STAT_COLUMNS.map(c => (
                      <th key={c.key} className="text-center font-semibold text-[#a1a1aa] px-2 py-3">
                        <StatLabel label={c.label} description={c.description} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#27272a]/50">
                    <td className="px-4 py-2.5 text-[#71717a] font-medium">Totales</td>
                    {STAT_COLUMNS.map(c => (
                      <td key={c.key} className="text-center px-2 py-2.5 font-bold text-[#fafafa] tabular-nums">{estadisticas.totales[c.key]}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-[#71717a] font-medium">Por partido</td>
                    {STAT_COLUMNS.map(c => (
                      <td key={c.key} className="text-center px-2 py-2.5 text-[#a1a1aa] tabular-nums">{estadisticas.promedios[c.key]}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a]/50 pb-3">Historial</h2>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : historial.length > 0 ? (
          <ul className="space-y-3">
            {historial.map(entry => (
              <li key={`${entry.idLiga}-${entry.idJugador}`}>
                <Link
                  to={entry.Equipo?.idEquipo ? `/equipos/${entry.Equipo.idEquipo}?liga=${entry.idLiga}` : '#'}
                  className="group bg-[#18181b] border border-[#27272a] rounded-xl p-4 flex justify-between items-center hover:border-[#ffb599]/50 hover:bg-[#ffb599]/[0.02] transition-all"
                >
                  <div>
                    <p className="font-bold text-[#fafafa] group-hover:text-[#ffb599] transition-colors">{entry.Equipo?.nombre}</p>
                    <p className="text-xs font-medium text-[#a1a1aa] mt-1">
                      {entry.Liga?.nombre} · {entry.Liga?.Categoria?.nombre} · {entry.Liga?.Temporada?.nombre}
                    </p>
                  </div>
                  {entry.numero != null && (
                    <div className="w-10 h-10 rounded-full bg-[#27272a] border border-[#3f3f46] group-hover:border-[#ffb599]/30 flex items-center justify-center font-bold text-[#fafafa] shrink-0">
                      {entry.numero}
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
            <p className="text-[#71717a] font-medium">Este jugador no jugó en ninguna liga todavía.</p>
          </div>
        )}
      </div>
    </div>
  )
}
