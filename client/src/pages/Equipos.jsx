import { useEffect, useState } from 'react'
import { getEquipos } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '@/lib/utils'

export function Equipos() {
  useDocumentTitle('Equipos')
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchEquipos = () => {
    setLoading(true)
    setError(null)
    getEquipos()
      .then(data => {
        setTeams(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchEquipos()
  }, [])

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-16">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#fafafa] mb-2">Equipos</h1>
        <div className="flex items-center gap-3">
          <p className="text-[#71717a]">Todos los equipos participando en la temporada actual.</p>
          {loading && <p className="text-[#a1a1aa] text-sm animate-pulse">Cargando directorio...</p>}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 flex flex-col items-center">
              <Skeleton className="w-20 h-20 rounded-full mb-4" />
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorMessage 
          title="No pudimos cargar los equipos" 
          message="Ocurrió un error de conexión al buscar el directorio de equipos de la liga."
          onRetry={fetchEquipos}
        />
      ) : teams.length === 0 ? (
        <div className="text-center py-16 bg-[#18181b] rounded-xl border border-[#27272a]">
          <p className="text-[#71717a]">No hay equipos registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {teams.map((team) => (
            <Link
              key={team.idEquipo}
              to={`/equipos/${team.idEquipo}`}
              className="group bg-[#18181b] border border-[#27272a] rounded-xl p-6 hover:border-[#ffb599]/50 hover:bg-[#ffb599]/5 transition-all flex flex-col items-center text-center"
            >
              <div className="w-20 h-20 rounded-full bg-[#27272a] group-hover:bg-[#ffb599]/20 flex items-center justify-center text-2xl font-bold text-[#a1a1aa] group-hover:text-[#ffb599] transition-colors mb-4">
                {team.nombre.substring(0, 2).toUpperCase()}
              </div>
              <h3 className="font-bold text-lg text-[#fafafa] mb-1">{team.nombre}</h3>
              <p className="text-[#71717a] text-sm">Entrenador: {team.entrenador || 'No asignado'}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
