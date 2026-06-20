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
    <div className="max-w-[1280px] mx-auto px-8 py-16">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#fafafa] mb-2">Clasificación</h1>
        <div className="flex items-center justify-between">
          <p className="text-[#71717a]">Tabla de posiciones de la liga actual.</p>
          {loading && <p className="text-[#a1a1aa] text-sm animate-pulse">Calculando posiciones...</p>}
        </div>
      </div>

      {error && !loading ? (
        <ErrorMessage 
          title="Error en Clasificación" 
          message="Hubo un inconveniente al traer los datos de la liga. Vuelve a intentarlo en breve."
          onRetry={fetchClasificacion}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#27272a] bg-[#18181b]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#a1a1aa] uppercase bg-[#27272a]/50 border-b border-[#27272a]">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">Pos</th>
                <th scope="col" className="px-6 py-4 font-semibold">Equipo</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">PTS</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">PJ</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">G</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">E</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">P</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">DIF</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`skeleton-${i}`} className="border-b border-[#27272a]">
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
                  <td colSpan="8" className="px-6 py-12 text-center text-[#71717a]">
                    No hay equipos registrados en la clasificación aún.
                  </td>
                </tr>
              ) : (
                teams.map((team, index) => {
                  const isLeader = index === 0;
                  return (
                    <tr
                      key={team.idEquipo}
                      className={`border-b border-[#27272a] hover:bg-[#27272a]/30 transition-colors ${isLeader ? 'bg-[#ffb599]/5' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <span className={`flex items-center justify-center w-6 h-6 rounded-full font-bold ${isLeader ? 'bg-[#ffb599] text-[#09090b]' : 'text-[#71717a]'}`}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#fafafa]">
                        <Link to={`/equipos/${team.idEquipo}`} className="hover:text-[#ffb599] transition-colors flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#27272a] flex items-center justify-center text-xs font-bold text-[#a1a1aa]">
                            {team.nombre.substring(0, 2).toUpperCase()}
                          </div>
                          {team.nombre}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-[#ffb599]">{team.puntosTotales}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa]">{team.PJ}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa]">{team.PG}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa]">{team.PE}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa]">{team.PP}</td>
                      <td className="px-6 py-4 text-center text-[#a1a1aa]">{team.diferenciaPuntos > 0 ? `+${team.diferenciaPuntos}` : team.diferenciaPuntos}</td>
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
