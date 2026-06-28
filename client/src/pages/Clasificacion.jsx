import { useEffect, useMemo, useState } from 'react'
import { getClasificacion, getRankings, getLigas, getTemporadas, getCategorias, getLigaActiva, getPartidos } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

const RANKING_STATS = [
  { key: 'puntos', label: 'Máximos anotadores' },
  { key: 'rebotes', label: 'Máximos reboteros' },
  { key: 'asistencias', label: 'Máximos asistidores' },
]

function RankingRow({ jugador, posicion }) {
  return (
    <li className="flex items-center justify-between gap-2 py-1.5">
      <Link to={`/jugadores/${jugador.idJugador}`} className="flex items-center gap-3 min-w-0 group">
        <span className={`w-6 text-center text-sm font-bold ${posicion === 1 ? 'text-[#ffb599]' : 'text-[#71717a]'}`}>{posicion}</span>
        <span className="text-sm text-[#fafafa] truncate group-hover:text-[#ffb599] transition-colors">{jugador.nombre} {jugador.apellido}</span>
      </Link>
      <span className="text-sm font-black text-[#ffb599] tabular-nums shrink-0">{jugador.valor}</span>
    </li>
  )
}

const FASE_PLAYOFF_ORDEN = ['cuartos', 'semifinal', 'final']
const FASE_PLAYOFF_LABEL = { cuartos: 'Cuartos de final', semifinal: 'Semifinal', final: 'Final' }

function PlayoffMatch({ partido }) {
  const jugado = partido.puntosLocal !== null
  const ganoLocal = jugado && partido.puntosLocal > partido.puntosVisitante
  const ganoVisitante = jugado && partido.puntosVisitante > partido.puntosLocal
  return (
    <div className="bg-[#18181b] border border-[#27272a] rounded-xl px-4 py-3 space-y-2 min-w-[220px]">
      <div className={`flex items-center justify-between gap-3 ${ganoLocal ? 'text-[#ffb599] font-bold' : 'text-[#fafafa]'}`}>
        <Link to={`/equipos/${partido.equipoLocal.idEquipo}`} className="truncate hover:underline">{partido.equipoLocal.nombre}</Link>
        <span className="tabular-nums shrink-0">{jugado ? partido.puntosLocal : '-'}</span>
      </div>
      <div className={`flex items-center justify-between gap-3 ${ganoVisitante ? 'text-[#ffb599] font-bold' : 'text-[#fafafa]'}`}>
        <Link to={`/equipos/${partido.equipoVisitante.idEquipo}`} className="truncate hover:underline">{partido.equipoVisitante.nombre}</Link>
        <span className="tabular-nums shrink-0">{jugado ? partido.puntosVisitante : '-'}</span>
      </div>
    </div>
  )
}

function PlayoffBracket({ partidos }) {
  const rondas = FASE_PLAYOFF_ORDEN
    .map(fase => ({
      fase,
      partidos: partidos.filter(p => p.fase === fase).sort((a, b) => (a.ordenLlave ?? 0) - (b.ordenLlave ?? 0)),
    }))
    .filter(r => r.partidos.length > 0)

  if (rondas.length === 0) return null

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-[#fafafa] mb-6">Playoffs</h2>
      <div className="flex flex-wrap gap-8">
        {rondas.map(({ fase, partidos: partidosFase }) => (
          <div key={fase} className="space-y-3">
            <h3 className="text-sm font-bold text-[#a1a1aa] uppercase tracking-wider">{FASE_PLAYOFF_LABEL[fase]}</h3>
            <div className="space-y-3">
              {partidosFase.map(p => <PlayoffMatch key={p.idPartido} partido={p} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RankingCard({ titulo, jugadores }) {
  const top5 = jugadores.slice(0, 5)
  return (
    <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5 shadow-lg">
      <h3 className="text-base font-bold text-[#fafafa] mb-4">{titulo}</h3>
      {top5.length === 0 ? (
        <p className="text-[#71717a] text-sm">Sin estadísticas cargadas.</p>
      ) : (
        <>
          <ol className="divide-y divide-[#27272a]/50">
            {top5.map((j, i) => <RankingRow key={j.idJugador} jugador={j} posicion={i + 1} />)}
          </ol>
          {jugadores.length > 5 && (
            <Dialog>
              <DialogTrigger asChild>
                <button className="mt-4 w-full text-xs font-semibold text-[#a1a1aa] hover:text-[#ffb599] bg-[#27272a]/40 hover:bg-[#27272a] rounded-lg py-2 transition-colors">
                  Ver más
                </button>
              </DialogTrigger>
              <DialogContent className="max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{titulo}</DialogTitle>
                </DialogHeader>
                <ol className="divide-y divide-[#27272a]/50">
                  {jugadores.map((j, i) => <RankingRow key={j.idJugador} jugador={j} posicion={i + 1} />)}
                </ol>
              </DialogContent>
            </Dialog>
          )}
        </>
      )}
    </div>
  )
}

export function Clasificacion() {
  useDocumentTitle('Clasificación')
  const [ligas, setLigas] = useState([])
  const [temporadas, setTemporadas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [temporadaSel, setTemporadaSel] = useState('')
  const [categoriaSel, setCategoriaSel] = useState('')
  const [teams, setTeams] = useState([])
  const [rankings, setRankings] = useState(null)
  const [playoffMatches, setPlayoffMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [initing, setIniting] = useState(true)

  // Carga inicial: catálogos + liga activa para el default.
  useEffect(() => {
    Promise.all([getLigas(), getTemporadas(), getCategorias(), getLigaActiva().catch(() => null)])
      .then(([ls, temps, cats, activa]) => {
        setLigas(ls)
        setTemporadas(temps)
        setCategorias(cats)
        const def = activa || ls[0]
        if (def) {
          setTemporadaSel(String(def.idTemporada))
          setCategoriaSel(String(def.idCategoria))
        } else {
          setLoading(false)
        }
        setIniting(false)
      })
      .catch(err => { setError(err.message); setLoading(false); setIniting(false) })
  }, [])

  const ligaSel = useMemo(
    () => ligas.find(l => String(l.idTemporada) === temporadaSel && String(l.idCategoria) === categoriaSel),
    [ligas, temporadaSel, categoriaSel],
  )

  // Al cambiar la liga elegida, traer tabla + rankings.
  useEffect(() => {
    if (initing) return
    if (!ligaSel) { setTeams([]); setRankings(null); setPlayoffMatches([]); setLoading(false); return }
    setLoading(true)
    setError(null)
    Promise.all([getClasificacion(ligaSel.idLiga), getRankings(ligaSel.idLiga), getPartidos({ idLiga: ligaSel.idLiga })])
      .then(([clas, rank, partidos]) => {
        setTeams(clas.tabla)
        setRankings(rank.rankings)
        setPlayoffMatches(partidos.filter(p => p.fase !== 'liga'))
        setLoading(false)
      })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [ligaSel?.idLiga, initing])

  const temporadasConLiga = temporadas.filter(t => ligas.some(l => l.idTemporada === t.idTemporada))
  const categoriasDeTemporada = categorias.filter(
    c => ligas.some(l => String(l.idTemporada) === temporadaSel && l.idCategoria === c.idCategoria),
  )

  const handleTemporada = (v) => {
    setTemporadaSel(v)
    const cats = categorias.filter(c => ligas.some(l => String(l.idTemporada) === v && l.idCategoria === c.idCategoria))
    if (!cats.some(c => String(c.idCategoria) === categoriaSel)) {
      setCategoriaSel(cats[0] ? String(cats[0].idCategoria) : '')
    }
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-[#fafafa] mb-2 tracking-tight">Clasificación</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-[#a1a1aa] text-lg font-light">
              {ligaSel ? ligaSel.nombre : 'Tabla de posiciones'}
            </p>
            {loading && <p className="text-[#ffb599] text-sm font-medium animate-pulse">Calculando posiciones...</p>}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={temporadaSel} onValueChange={handleTemporada} disabled={initing}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Temporada" /></SelectTrigger>
            <SelectContent>
              {temporadasConLiga.map(t => (
                <SelectItem key={t.idTemporada} value={String(t.idTemporada)}>{t.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoriaSel} onValueChange={setCategoriaSel} disabled={initing || categoriasDeTemporada.length === 0}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Categoría" /></SelectTrigger>
            <SelectContent>
              {categoriasDeTemporada.map(c => (
                <SelectItem key={c.idCategoria} value={String(c.idCategoria)}>{c.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && !loading ? (
        <ErrorMessage
          title="Error en Clasificación"
          message="Hubo un inconveniente al traer los datos de la liga. Vuelve a intentarlo en breve."
          onRetry={() => { setTemporadaSel(s => s) }}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-[#27272a] bg-[#18181b] shadow-xl">
            <table className="w-full text-sm text-left whitespace-nowrap min-w-[700px]">
              <thead className="text-xs text-[#a1a1aa] uppercase bg-[#27272a]/40 border-b border-[#27272a]">
                <tr>
                  <th scope="col" className="px-6 py-5 font-semibold text-center w-16">Pos</th>
                  <th scope="col" className="px-6 py-5 font-semibold">Equipo</th>
                  <th scope="col" className="px-6 py-5 font-semibold text-center w-20">PTS</th>
                  <th scope="col" className="px-6 py-5 font-semibold text-center w-16">PJ</th>
                  <th scope="col" className="px-6 py-5 font-semibold text-center w-16">G</th>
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
                      <td className="px-6 py-4"><Skeleton className="h-4 w-8 mx-auto" /></td>
                    </tr>
                  ))
                ) : teams.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center text-[#71717a] font-medium text-lg">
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

          {!loading && <PlayoffBracket partidos={playoffMatches} />}

          {/* Rankings de jugadores */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-[#fafafa] mb-6">Mejores jugadores</h2>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {RANKING_STATS.map(({ key, label }) => (
                  <RankingCard key={key} titulo={label} jugadores={rankings?.[key] || []} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
