import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getJugadorById } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'

export function JugadorDetalle() {
  const { id } = useParams()
  const [player, setPlayer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPlayer = () => {
    setLoading(true)
    setError(null)
    getJugadorById(id)
      .then(data => {
        setPlayer(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchPlayer()
  }, [id])

  if (error && !loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
        <Link
          to="/jugadores"
          className="inline-flex items-center gap-2 mb-8 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors"
        >
          <span>&#8592;</span> Volver al directorio
        </Link>
        <ErrorMessage
          title="Error al cargar el jugador"
          message="No pudimos encontrar la informacion del jugador."
          onRetry={fetchPlayer}
        />
      </div>
    )
  }

  const planteles = player?.Plantels || []

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <Link
          to="/jugadores"
          className="inline-flex items-center gap-2 text-[#a1a1aa] hover:text-[#ffb599] font-medium transition-colors"
        >
          <span>&#8592;</span> Volver al directorio
        </Link>
      </div>

      {/* Header card */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-[#18181b] border border-[#27272a] rounded-[24px] p-6 md:p-10 mb-12 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb599]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />

        {loading ? (
          <Skeleton className="w-32 h-32 md:w-40 md:h-40 rounded-full shrink-0" />
        ) : (
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-[#27272a]/50 border border-[#3f3f46] flex items-center justify-center text-5xl font-black text-[#fafafa] shrink-0">
            {player.nombre.charAt(0)}{player.apellido.charAt(0)}
          </div>
        )}

        <div className="flex-1 w-full text-center md:text-left relative z-10">
          {loading ? (
            <>
              <Skeleton className="h-10 w-64 mb-4 mx-auto md:mx-0" />
              <Skeleton className="h-5 w-40 mb-8 mx-auto md:mx-0" />
            </>
          ) : (
            <>
              <h1 className="text-4xl md:text-5xl font-black text-[#fafafa] mb-2 tracking-tight">
                {player.nombre} {player.apellido}
              </h1>
              <p className="text-[#a1a1aa] mb-8 font-medium">
                Categoria: <span className="text-[#fafafa]">{player.categoria}</span>
              </p>
            </>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Torneos Jugados</p>
              {loading
                ? <Skeleton className="h-8 w-12" />
                : <p className="text-3xl font-black text-[#ffb599]">{player.torneosJugados ?? 0}</p>
              }
            </div>
            <div className="bg-[#27272a]/40 border border-[#3f3f46]/50 rounded-xl p-4">
              <p className="text-xs text-[#a1a1aa] uppercase font-semibold tracking-wider mb-1">Torneos Ganados</p>
              {loading
                ? <Skeleton className="h-8 w-12" />
                : <p className="text-3xl font-black text-[#fafafa]">{player.torneosGanados ?? 0}</p>
              }
            </div>
          </div>
        </div>
      </div>

      {/* Equipos inscriptos */}
      <div>
        <h2 className="text-2xl font-bold text-[#fafafa] mb-6 border-b border-[#27272a]/50 pb-3">
          Equipos Inscriptos
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : planteles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {planteles.map((plantel) => (
              <Link
                key={`${plantel.idLiga}-${plantel.idEquipo}`}
                to={`/equipos/${plantel.Equipo.idEquipo}`}
                className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 hover:border-[#3f3f46] hover:bg-[#27272a]/20 transition-all flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-[1rem] bg-[#27272a]/50 border border-[#3f3f46] flex items-center justify-center font-bold text-[#fafafa] group-hover:text-[#ffb599] transition-colors shrink-0">
                  {plantel.Equipo.nombre.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-[#fafafa] group-hover:text-[#ffb599] transition-colors truncate">
                    {plantel.Equipo.nombre}
                  </h3>
                  <p className="text-xs text-[#a1a1aa] mt-0.5">
                    {plantel.Liga.nombre} ({plantel.Liga.temporada})
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-8 text-center">
            <p className="text-[#71717a] font-medium">No esta inscripto en ningun equipo actualmente.</p>
          </div>
        )}
      </div>
    </div>
  )
}
