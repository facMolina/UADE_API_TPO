import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getJugadores, getCategorias } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Input } from '@/components/ui/input'
import { useDocumentTitle } from '@/lib/utils'
import { ScrollFade } from '@/components/ScrollFade'

const POSICIONES = ['Base', 'Escolta', 'Alero', 'Ala-Pívot', 'Pívot']

export function Jugadores() {
  useDocumentTitle('Jugadores')
  const [jugadores, setJugadores] = useState([])
  const [categorias, setCategorias] = useState([])
  const [categoriaFilter, setCategoriaFilter] = useState('todas')
  const [posicionFilter, setPosicionFilter] = useState('todas')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getCategorias().then(setCategorias).catch(() => {})
  }, [])

  const fetchJugadores = () => {
    setLoading(true)
    setError(null)
    const filters = categoriaFilter === 'todas' ? {} : { idCategoria: categoriaFilter }
    getJugadores(filters)
      .then(data => {
        setJugadores(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchJugadores()
  }, [categoriaFilter])

  const jugadoresFiltrados = jugadores.filter(j =>
    `${j.nombre} ${j.apellido}`.toLowerCase().includes(search.toLowerCase()) &&
    (posicionFilter === 'todas' || j.posicion === posicionFilter)
  )

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-[#fafafa] mb-2 tracking-tight">Jugadores</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-[#a1a1aa] text-lg font-light">Directorio de jugadores de la liga.</p>
            {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Cargando directorio...</p>}
          </div>
        </div>

        <ScrollFade wrapperClassName="w-full md:w-auto" className="flex bg-[#18181b] border border-[#27272a] rounded-lg p-1 overflow-x-auto no-scrollbar w-full shadow-sm">
          <button
            onClick={() => setCategoriaFilter('todas')}
            className={`px-5 py-2.5 rounded-md text-sm font-semibold transition-all flex-1 whitespace-nowrap ${
              categoriaFilter === 'todas' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
            }`}
          >
            Todas
          </button>
          {categorias.map(c => (
            <button
              key={c.idCategoria}
              onClick={() => setCategoriaFilter(String(c.idCategoria))}
              className={`px-5 py-2.5 rounded-md text-sm font-semibold transition-all flex-1 whitespace-nowrap ${
                categoriaFilter === String(c.idCategoria) ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </ScrollFade>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#71717a]" />
          <Input
            placeholder="Buscar por nombre o apellido..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-[#18181b] border-[#27272a] text-[#fafafa] placeholder:text-[#71717a]"
          />
        </div>
        <ScrollFade wrapperClassName="w-full sm:w-auto" className="flex bg-[#18181b] border border-[#27272a] rounded-lg p-1 overflow-x-auto no-scrollbar w-full shadow-sm">
          <button
            onClick={() => setPosicionFilter('todas')}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
              posicionFilter === 'todas' ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
            }`}
          >
            Todas
          </button>
          {POSICIONES.map(pos => (
            <button
              key={pos}
              onClick={() => setPosicionFilter(pos)}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
                posicionFilter === pos ? 'bg-[#3f3f46] text-[#fafafa] shadow-md' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#27272a]/50'
              }`}
            >
              {pos}
            </button>
          ))}
        </ScrollFade>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#18181b] border border-[#27272a] rounded-2xl p-6 flex flex-col items-center">
              <Skeleton className="w-20 h-20 rounded-full mb-4" />
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorMessage
          title="No pudimos cargar los jugadores"
          message="Ocurrió un error de conexión al buscar el directorio de jugadores."
          onRetry={fetchJugadores}
        />
      ) : jugadoresFiltrados.length === 0 ? (
        <div className="text-center py-16 bg-[#18181b] rounded-2xl border border-[#27272a]">
          <p className="text-[#71717a] text-lg">No hay jugadores que coincidan con el filtro seleccionado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {jugadoresFiltrados.map(jugador => (
            <Link
              key={jugador.idJugador}
              to={`/jugadores/${jugador.idJugador}`}
              className="group bg-[#18181b] border border-[#27272a] rounded-2xl p-6 hover:border-[#ffb599]/50 hover:bg-[#ffb599]/[0.02] hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#ffb599]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="w-20 h-20 rounded-full border border-[#3f3f46] group-hover:border-[#ffb599]/30 bg-[#27272a]/50 group-hover:bg-[#ffb599]/10 flex items-center justify-center text-2xl font-black text-[#fafafa] group-hover:text-[#ffb599] transition-all duration-300 shadow-sm mb-4 group-hover:shadow-[0_0_20px_rgba(255,181,153,0.15)] group-hover:scale-105">
                {jugador.nombre.charAt(0)}{jugador.apellido.charAt(0)}
              </div>
              <h3 className="font-bold text-lg text-[#fafafa] mb-1 group-hover:text-[#ffb599] transition-colors">
                {jugador.nombre} {jugador.apellido}
              </h3>
              <p className="text-[#a1a1aa] text-sm font-medium">
                {jugador.posicion || 'Sin posición'}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
