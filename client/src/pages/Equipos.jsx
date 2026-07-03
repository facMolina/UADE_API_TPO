import { useEffect, useState } from 'react'
import { getEquipos, getLigas, getParticipaciones, getCategorias } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '@/lib/utils'
import { ScrollFade } from '@/components/ScrollFade'

export function Equipos() {
  useDocumentTitle('Equipos')
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [categorias, setCategorias] = useState([])
  const [categoriaFilter, setCategoriaFilter] = useState('todas')
  const [ligasDeCategoria, setLigasDeCategoria] = useState([])
  const [ligaFilter, setLigaFilter] = useState('')

  useEffect(() => {
    getCategorias().then(setCategorias).catch(() => {})
  }, [])

  const fetchEquipos = () => {
    setLoading(true)
    setError(null)

    if (categoriaFilter === 'todas') {
      getEquipos()
        .then(data => {
          setTeams(data)
          setLoading(false)
        })
        .catch(err => {
          setError(err.message)
          setLoading(false)
        })
      return
    }

    if (!ligaFilter) {
      setTeams([])
      setLoading(false)
      return
    }

    getParticipaciones(Number(ligaFilter))
      .then(parts => {
        setTeams(parts.map(p => p.Equipo).filter(Boolean))
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchEquipos()
  }, [categoriaFilter, ligaFilter])

  const handleCategoriaChange = (idCategoria) => {
    setCategoriaFilter(idCategoria)
    setLigaFilter('')
    setLigasDeCategoria([])
    if (idCategoria !== 'todas') {
      getLigas(idCategoria).then(ligas => {
        setLigasDeCategoria(ligas)
        // Default: liga activa; si no hay, la más reciente (mayor idTemporada).
        // Así al elegir categoría aparecen equipos sin tener que elegir liga a mano.
        const activa = ligas.find(l => l.estado === 'activa')
        const reciente = [...ligas].sort((a, b) => b.idTemporada - a.idTemporada)[0]
        const def = activa || reciente
        if (def) setLigaFilter(String(def.idLiga))
      }).catch(() => {})
    }
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#fafafa] mb-2 tracking-tight">Equipos</h1>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[#a1a1aa] text-lg font-light">Todos los equipos participando en la temporada actual.</p>
          {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Cargando directorio...</p>}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <ScrollFade className="flex bg-[#18181b] border border-[#27272a] rounded-lg p-1 overflow-x-auto no-scrollbar shadow-sm">
          <button
            onClick={() => handleCategoriaChange('todas')}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
              categoriaFilter === 'todas' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
            }`}
          >
            Todos
          </button>
          {categorias.map(c => (
            <button
              key={c.idCategoria}
              onClick={() => handleCategoriaChange(String(c.idCategoria))}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
                categoriaFilter === String(c.idCategoria) ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </ScrollFade>

        {categoriaFilter !== 'todas' && (
          <select
            value={ligaFilter}
            onChange={e => setLigaFilter(e.target.value)}
            className={`bg-[#18181b] rounded-lg px-4 py-2 text-sm font-medium text-[#fafafa] shadow-sm focus:outline-none focus:border-[#ffb599]/50 transition-all ${
              ligaFilter === '' && ligasDeCategoria.length > 0
                ? 'border border-[#ffb599]/60 ring-2 ring-[#ffb599]/40'
                : 'border border-[#27272a]'
            }`}
          >
            <option value="">
              {ligasDeCategoria.length === 0 ? 'No hay ligas en esta categoría' : 'Elegí una liga'}
            </option>
            {ligasDeCategoria.map(l => (
              <option key={l.idLiga} value={l.idLiga}>{l.nombre} · {l.Temporada?.nombre}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 flex flex-col items-center">
              <Skeleton className="w-24 h-24 rounded-[1rem] mb-4" />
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
        <div className="text-center py-16 bg-[#18181b] rounded-2xl border border-[#27272a]">
          <p className="text-[#71717a] text-lg">
            {categoriaFilter !== 'todas' && !ligaFilter
              ? 'Elegí una liga para ver sus equipos.'
              : 'No hay equipos registrados.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {teams.map((team) => (
            <Link
              key={team.idEquipo}
              to={`/equipos/${team.idEquipo}`}
              className="group bg-[#18181b] border border-[#27272a] rounded-2xl p-6 hover:border-[#ffb599]/50 hover:bg-[#ffb599]/[0.02] hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#ffb599]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              
              <div className="w-24 h-24 rounded-[1rem] border border-[#3f3f46] group-hover:border-[#ffb599]/30 bg-[#27272a]/50 group-hover:bg-[#ffb599]/10 flex items-center justify-center text-3xl font-black text-[#fafafa] group-hover:text-[#ffb599] transition-all duration-300 shadow-sm mb-5 group-hover:shadow-[0_0_20px_rgba(255,181,153,0.15)] group-hover:scale-105">
                {team.nombre.substring(0, 2).toUpperCase()}
              </div>
              <h3 className="font-bold text-xl text-[#fafafa] mb-1.5 group-hover:text-[#ffb599] transition-colors">{team.nombre}</h3>
              <p className="text-[#a1a1aa] text-sm font-medium">Entrenador: <span className="text-[#71717a] font-normal">{team.entrenador || 'No asignado'}</span></p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
