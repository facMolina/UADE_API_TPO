import { useEffect, useState } from 'react'
import { getClasificacion, getLigaActiva } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '@/lib/utils'

export function Clasificacion() {
  useDocumentTitle('Clasificación')
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchClasificacion = () => {
    setLoading(true)
    setError(null)
    getLigaActiva()
      .then(liga => {
        if (!liga) {
          setTeams([])
          setLoading(false)
          return
        }
        return getClasificacion(liga.idLiga).then(data => {
          setTeams(data.tabla)
          setLoading(false)
        })
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchClasificacion()
  }, [])

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#fafafa] mb-2 tracking-tight">Clasificación</h1>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[#a1a1aa] text-lg font-light">Tabla de posiciones de la liga actual.</p>
          {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Calculando posiciones...</p>}
        </div>
      </div>

      {error && !loading ? (
        <ErrorMessage 
          title="Error en Clasificación" 
          message="Hubo un inconveniente al traer los datos de la liga. Vuelve a intentarlo en breve."
          onRetry={fetchClasificacion}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#27272a] bg-[#18181b] shadow-xl">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[700px]">
            <thead className="text-xs text-[#a1a1aa] uppercase bg-[#27272a]/40 border-b border-[#27272a]">
              <tr>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-16">Pos</th>
                <th scope="col" className="px-6 py-5 font-semibold">Equipo</th>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-20">PTS</th>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-16">PJ</th>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-16">G</th>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-16">E</th>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-16">P</th>
                <th scope="col" className="px-6 py-5 font-semibold text-center w-20">DIF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272a]/50">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`skeleton-${i}`} className="hover:bg-[#27272a]/10 transition-colors">
                    <td className="px-6 py-4"><Skeleton className="h-6 w-6 rounded-full mx-auto" /></td>
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-32" /></div></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-6 mx-auto" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-6 mx-auto" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-6 mx-auto" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-6 mx-auto" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-6 mx-auto" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-4 w-8 mx-auto" /></td>
                  </tr>
                ))
              ) : teams.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center text-[#71717a] font-medium text-lg">
                    No hay equipos registrados en la clasificación aún.
                  </td>
                </tr>
              ) : (
                teams.map((team, index) => {
                  const isLeader = index === 0;
                  return (
                    <tr
                      key={team.idEquipo}
                      className={`hover:bg-[#27272a]/40 transition-colors ${isLeader ? 'bg-[#ffb599]/[0.03]' : ''}`}
                    >
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-bold text-sm ${isLeader ? 'bg-[#ffb599] text-[#09090b] shadow-[0_0_10px_rgba(255,181,153,0.5)]' : 'text-[#a1a1aa] bg-[#27272a]/50'}`}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#fafafa]">
                        <Link to={`/equipos/${team.idEquipo}`} className="hover:text-[#ffb599] transition-colors flex items-center gap-3 group">
                          <div className="w-9 h-9 rounded-full bg-[#27272a] border border-[#3f3f46] group-hover:border-[#ffb599]/50 flex items-center justify-center text-xs font-bold text-[#a1a1aa] group-hover:text-[#ffb599] transition-colors shadow-sm">
                            {team.nombre.substring(0, 2).toUpperCase()}
                          </div>
                          <span className="text-base">{team.nombre}</span>
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-center font-black text-lg text-[#ffb599]">{team.puntosTotales}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa] font-medium">{team.PJ}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa] font-medium">{team.PG}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa] font-medium">{team.PE}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa] font-medium">{team.PP}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa] font-medium">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${team.diferenciaPuntos > 0 ? 'text-emerald-400 bg-emerald-400/10' : team.diferenciaPuntos < 0 ? 'text-red-400 bg-red-400/10' : 'text-[#a1a1aa] bg-[#27272a]/50'}`}>
                          {team.diferenciaPuntos > 0 ? `+${team.diferenciaPuntos}` : team.diferenciaPuntos}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
