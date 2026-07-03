import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Users, User, Plus, Trash2, Loader2, Lock, Check, Trophy, ListOrdered, CalendarDays, ChevronDown, Search, ClipboardEdit, ExternalLink } from 'lucide-react'
import {
  getLigaById,
  getParticipaciones,
  getPlantel,
  getEquipos,
  getJugadores,
  getEstadios,
  getPartidos,
  inscribirEquipo,
  desinscribirEquipo,
  agregarAlPlantel,
  actualizarNumeroPlantel,
  quitarDelPlantel,
  generarFaseLiga,
  generarPlayoffs,
  cargarResultado,
} from '@/lib/api'
import { useDocumentTitle } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { EstadoLigaBadge } from '@/pages/admin/Ligas'

const FASE_LABEL = { liga: 'Liga', cuartos: 'Cuartos', semifinal: 'Semifinal', final: 'Final' }

export function AdminLigaDetalle() {
  const { id } = useParams()
  const idLiga = Number(id)

  const [liga, setLiga] = useState(null)
  const [participaciones, setParticipaciones] = useState([])
  const [plantel, setPlantel] = useState([])
  const [equipos, setEquipos] = useState([])
  const [jugadores, setJugadores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useDocumentTitle(liga ? `${liga.nombre} | Admin` : 'Liga | Admin')

  // Inscribir equipo
  const [equipoAInscribir, setEquipoAInscribir] = useState('')
  const [inscribiendo, setInscribiendo] = useState(false)
  const [toUnsubscribe, setToUnsubscribe] = useState(null)
  const [unsubscribing, setUnsubscribing] = useState(false)

  // Plantel
  const [plantelEquipo, setPlantelEquipo] = useState('')
  const [plantelJugador, setPlantelJugador] = useState('')
  const [plantelNumero, setPlantelNumero] = useState('')
  const [agregando, setAgregando] = useState(false)
  const [toRemove, setToRemove] = useState(null)
  const [removing, setRemoving] = useState(false)

  // Edición de dorsal
  const [editingNumero, setEditingNumero] = useState(null) // idJugador en edición
  const [numeroValue, setNumeroValue] = useState('')
  const [savingNumero, setSavingNumero] = useState(false)

  // Fixture / playoffs
  const [estadios, setEstadios] = useState([])
  const [partidos, setPartidos] = useState([])
  const [fixtureForm, setFixtureForm] = useState({ fecha: '', hora: '20:00', diasEntreFechas: '7', idEstadio: '' })
  const [generandoFixture, setGenerandoFixture] = useState(false)
  const [playoffForm, setPlayoffForm] = useState({ fecha: '', hora: '20:00', idEstadio: '' })
  const [generandoPlayoffs, setGenerandoPlayoffs] = useState(false)

  // Combobox jugador
  const [jugadorQuery, setJugadorQuery] = useState('')
  const [jugadorOpen, setJugadorOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const comboboxRef = useRef(null)
  const listboxId = 'plantel-jugador-listbox'

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([
      getLigaById(idLiga),
      getParticipaciones(idLiga),
      getPlantel(idLiga),
      getEquipos(),
      getJugadores(),
      getEstadios(),
      getPartidos({ idLiga }),
    ])
      .then(([l, parts, plant, eqs, jugs, ests, parts2]) => {
        setLiga(l)
        setParticipaciones(parts)
        setPlantel(plant)
        setEquipos(eqs)
        setJugadores(jugs)
        setEstadios(ests)
        setPartidos(parts2)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [idLiga])

  useEffect(() => { load() }, [load])

  const esActiva = liga?.estado === 'activa'

  const partidosPlayoff = useMemo(() => partidos.filter(p => p.fase && p.fase !== 'liga'), [partidos])
  const partidosLiga = useMemo(() => partidos.filter(p => !p.fase || p.fase === 'liga'), [partidos])

  // Carga rápida de resultado (solo marcador) desde el detalle de liga. La
  // edición completa con estadísticas por jugador vive en /admin/partidos.
  const [resultTarget, setResultTarget] = useState(null)
  const [resultForm, setResultForm] = useState({ ptsLocal: '', ptsVisitante: '' })
  const [resultError, setResultError] = useState(null)
  const [savingResult, setSavingResult] = useState(false)

  const openResult = (p) => {
    setResultTarget(p)
    setResultForm({
      ptsLocal: p.puntosLocal != null ? String(p.puntosLocal) : '',
      ptsVisitante: p.puntosVisitante != null ? String(p.puntosVisitante) : '',
    })
    setResultError(null)
  }

  const handleSaveResult = async () => {
    const pl = Number(resultForm.ptsLocal)
    const pv = Number(resultForm.ptsVisitante)
    if (resultForm.ptsLocal === '' || resultForm.ptsVisitante === '' || !Number.isInteger(pl) || !Number.isInteger(pv) || pl < 0 || pv < 0) {
      setResultError('Ingresá dos puntajes válidos (enteros ≥ 0).')
      return
    }
    setSavingResult(true)
    setResultError(null)
    try {
      await cargarResultado(resultTarget.idPartido, pl, pv)
      toast.success('Resultado cargado')
      setResultTarget(null)
      load()
    } catch (err) {
      setResultError(err.message)
    } finally {
      setSavingResult(false)
    }
  }

  const equiposDisponibles = useMemo(() => {
    const inscriptos = new Set(participaciones.map(p => p.idEquipo))
    return equipos.filter(e => !inscriptos.has(e.idEquipo))
  }, [equipos, participaciones])

  const jugadoresDisponibles = useMemo(() => {
    const enPlantel = new Set(plantel.map(p => p.idJugador))
    return jugadores.filter(j => !enPlantel.has(j.idJugador))
  }, [jugadores, plantel])

  const jugadoresFiltrados = useMemo(() => {
    const q = jugadorQuery.toLowerCase()
    if (!q) return jugadoresDisponibles
    // Busca por nombre, apellido y categoría (todos los campos visibles en cada item)
    return jugadoresDisponibles.filter(j =>
      `${j.nombre} ${j.apellido} ${j.categoria}`.toLowerCase().includes(q)
    )
  }, [jugadoresDisponibles, jugadorQuery])

  // Resetea el item resaltado cada vez que cambia el filtro o se abre la lista
  useEffect(() => {
    setHighlightedIndex(0)
  }, [jugadorQuery, jugadorOpen])

  useEffect(() => {
    if (!jugadorOpen) return
    const handler = (e) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target)) {
        setJugadorOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [jugadorOpen])

  const selectJugador = (j) => {
    setPlantelJugador(String(j.idJugador))
    setJugadorQuery('')
    setJugadorOpen(false)
  }

  const handleComboboxKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!jugadorOpen) {
        setJugadorOpen(true)
        return
      }
      setHighlightedIndex(prev => Math.min(prev + 1, jugadoresFiltrados.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      if (jugadorOpen && jugadoresFiltrados[highlightedIndex]) {
        e.preventDefault()
        selectJugador(jugadoresFiltrados[highlightedIndex])
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (jugadorOpen) {
        // Escape cierra siempre. Tab cierra y permite que el navegador siga al
        // próximo elemento focusable (no llamamos preventDefault para Tab).
        setJugadorOpen(false)
        if (e.key === 'Escape') e.preventDefault()
      }
    }
  }

  // Texto a mostrar en el input: el query mientras está abierto, o el nombre del
  // jugador seleccionado cuando está cerrado. Extraído del JSX para legibilidad.
  const jugadorSeleccionado = plantelJugador
    ? jugadoresDisponibles.find(j => String(j.idJugador) === plantelJugador)
    : null
  const inputDisplayValue = jugadorOpen
    ? jugadorQuery
    : (jugadorSeleccionado ? `${jugadorSeleccionado.nombre} ${jugadorSeleccionado.apellido}` : jugadorQuery)

  const plantelPorEquipo = useMemo(() => {
    const grupos = new Map()
    participaciones.forEach(p => {
      grupos.set(p.idEquipo, { equipo: p.Equipo, jugadores: [] })
    })
    plantel.forEach(entry => {
      const grupo = grupos.get(entry.idEquipo)
      if (grupo) grupo.jugadores.push(entry)
    })
    return [...grupos.values()]
  }, [participaciones, plantel])

  const handleInscribir = async () => {
    if (!equipoAInscribir) return
    setInscribiendo(true)
    try {
      const nueva = await inscribirEquipo(idLiga, Number(equipoAInscribir))
      setParticipaciones(prev => [...prev, nueva])
      toast.success(`"${nueva.Equipo?.nombre}" inscripto en la liga`)
      setEquipoAInscribir('')
    } catch (err) {
      toast.error('No se pudo inscribir', { description: err.message })
    } finally {
      setInscribiendo(false)
    }
  }

  const handleDesinscribir = async () => {
    if (!toUnsubscribe) return
    setUnsubscribing(true)
    try {
      await desinscribirEquipo(idLiga, toUnsubscribe.idEquipo)
      setParticipaciones(prev => prev.filter(p => p.idEquipo !== toUnsubscribe.idEquipo))
      setPlantel(prev => prev.filter(p => p.idEquipo !== toUnsubscribe.idEquipo))
      toast.success(`"${toUnsubscribe.Equipo?.nombre}" desinscripto de la liga`)
    } catch (err) {
      toast.error('No se pudo desinscribir', { description: err.message })
    } finally {
      setToUnsubscribe(null)
      setUnsubscribing(false)
    }
  }

  const handleAgregarJugador = async () => {
    if (!plantelEquipo || !plantelJugador) return
    setAgregando(true)
    try {
      const nuevo = await agregarAlPlantel(idLiga, Number(plantelJugador), Number(plantelEquipo), plantelNumero ? Number(plantelNumero) : null)
      setPlantel(prev => [...prev, nuevo])
      toast.success(`${nuevo.Jugador?.nombre} ${nuevo.Jugador?.apellido} agregado a ${nuevo.Equipo?.nombre}`)
      setPlantelJugador('')
      setPlantelNumero('')
      setJugadorQuery('')
    } catch (err) {
      toast.error('No se pudo agregar al plantel', { description: err.message })
    } finally {
      setAgregando(false)
    }
  }

  const handleEditarNumero = (entry) => {
    setEditingNumero(entry.idJugador)
    setNumeroValue(entry.numero != null ? String(entry.numero) : '')
  }

  const handleGuardarNumero = async (entry) => {
    setSavingNumero(true)
    try {
      const numero = numeroValue === '' ? null : Number(numeroValue)
      await actualizarNumeroPlantel(idLiga, entry.idJugador, numero)
      setPlantel(prev => prev.map(p => p.idJugador === entry.idJugador ? { ...p, numero } : p))
      setEditingNumero(null)
    } catch (err) {
      toast.error('No se pudo actualizar el dorsal', { description: err.message })
    } finally {
      setSavingNumero(false)
    }
  }

  const handleQuitarJugador = async () => {
    if (!toRemove) return
    setRemoving(true)
    try {
      await quitarDelPlantel(idLiga, toRemove.idJugador)
      setPlantel(prev => prev.filter(p => p.idJugador !== toRemove.idJugador))
      toast.success(`${toRemove.Jugador?.nombre} ${toRemove.Jugador?.apellido} quitado del plantel`)
    } catch (err) {
      toast.error('No se pudo quitar del plantel', { description: err.message })
    } finally {
      setToRemove(null)
      setRemoving(false)
    }
  }

  const handleGenerarFixture = async () => {
    const { fecha, hora, diasEntreFechas, idEstadio } = fixtureForm
    if (!fecha || !hora || !idEstadio) {
      toast.error('Completá fecha, hora y estadio')
      return
    }
    if (Number(diasEntreFechas) < 1) {
      toast.error('Los días entre fechas deben ser 1 o más')
      return
    }
    setGenerandoFixture(true)
    try {
      const r = await generarFaseLiga(idLiga, {
        fecha, hora, idEstadio: Number(idEstadio), diasEntreFechas: Number(diasEntreFechas) || 7,
      })
      toast.success('Fase de liga generada', { description: `${r.partidos} partidos en ${r.rondas} fechas` })
      load()
    } catch (err) {
      toast.error('No se pudo generar el fixture', { description: err.message })
    } finally {
      setGenerandoFixture(false)
    }
  }

  const handleGenerarPlayoffs = async () => {
    const { fecha, hora, idEstadio } = playoffForm
    if (!fecha || !hora || !idEstadio) {
      toast.error('Completá fecha, hora y estadio')
      return
    }
    setGenerandoPlayoffs(true)
    try {
      const r = await generarPlayoffs(idLiga, { fecha, hora, idEstadio: Number(idEstadio) })
      toast.success('Playoffs generados', { description: `Ronda inicial: ${r.fase} (${r.partidos} partidos)` })
      load()
    } catch (err) {
      toast.error('No se pudieron generar los playoffs', { description: err.message })
    } finally {
      setGenerandoPlayoffs(false)
    }
  }

  if (error) {
    return <ErrorMessage title="Error al cargar la liga" message={error} onRetry={load} />
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3 text-muted-foreground">
          <Link to="/admin/ligas">
            <ArrowLeft />
            Volver a ligas
          </Link>
        </Button>

        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-9 w-72" />
            <Skeleton className="h-4 w-48" />
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 w-full">
            <h1 className="text-3xl font-bold tracking-tight">{liga.nombre}</h1>
            <EstadoLigaBadge estado={liga.estado} />
          </div>
        )}
        {!loading && (
          <p className="text-muted-foreground mt-1">
            Temporada {liga.Temporada?.nombre} · {liga.Categoria?.nombre}
            {liga.descripcion ? ` · ${liga.descripcion}` : ''}
          </p>
        )}
      </div>

      {!loading && !esActiva && (
        <div className="flex items-center gap-2.5 rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" />
          La liga está finalizada: las inscripciones y planteles son de solo lectura.
        </div>
      )}

      <Tabs defaultValue="equipos">
        <TabsList>
          <TabsTrigger value="equipos">
            <Users className="size-4" />
            Equipos inscriptos {!loading && `(${participaciones.length})`}
          </TabsTrigger>
          <TabsTrigger value="plantel">
            <User className="size-4" />
            Plantel {!loading && `(${plantel.length})`}
          </TabsTrigger>
          <TabsTrigger value="partidos">
            <CalendarDays className="size-4" />
            Partidos {!loading && `(${partidos.length})`}
          </TabsTrigger>
          <TabsTrigger value="fixture">
            <ListOrdered className="size-4" />
            Fixture
          </TabsTrigger>
        </TabsList>

        {/* ------ Tab equipos inscriptos ------ */}
        <TabsContent value="equipos" className="space-y-4 mt-4">
          {esActiva && !loading && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Inscribir equipo</CardTitle>
                <CardDescription>Sumá un equipo existente a esta liga.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                  <div className="flex-1 max-w-sm space-y-2">
                    <Label>Equipo</Label>
                    <Select value={equipoAInscribir} onValueChange={setEquipoAInscribir} disabled={inscribiendo || equiposDisponibles.length === 0}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={equiposDisponibles.length === 0 ? 'No quedan equipos disponibles' : 'Elegí un equipo'} />
                      </SelectTrigger>
                      <SelectContent>
                        {equiposDisponibles.map(e => (
                          <SelectItem key={e.idEquipo} value={String(e.idEquipo)}>
                            {e.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleInscribir} disabled={!equipoAInscribir || inscribiendo} className="font-semibold">
                    {inscribiendo ? <Loader2 className="animate-spin" /> : <Plus />}
                    Inscribir
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="py-0 overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Equipo</TableHead>
                    <TableHead className="hidden sm:table-cell">Entrenador</TableHead>
                    <TableHead className="text-center">PJ</TableHead>
                    <TableHead className="text-center">G</TableHead>
                    <TableHead className="text-center">E</TableHead>
                    <TableHead className="text-center">P</TableHead>
                    <TableHead className="text-center">PTS</TableHead>
                    {esActiva && <TableHead className="w-16 text-right">Acciones</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                        <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                        {Array.from({ length: 5 }).map((_, k) => (
                          <TableCell key={k}><Skeleton className="h-4 w-5 mx-auto" /></TableCell>
                        ))}
                        <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                      </TableRow>
                    ))
                  ) : participaciones.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={esActiva ? 8 : 7} className="p-0">
                        <Empty>
                          <EmptyHeader>
                            <EmptyMedia variant="icon"><Users /></EmptyMedia>
                            <EmptyTitle>Sin equipos inscriptos</EmptyTitle>
                            <EmptyDescription>
                              {esActiva
                                ? 'Inscribí equipos para poder programar partidos.'
                                : 'Esta liga no tuvo equipos inscriptos.'}
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      </TableCell>
                    </TableRow>
                  ) : (
                    [...participaciones]
                      .sort((a, b) => b.puntosTotales - a.puntosTotales
                        || b.diferenciaPuntos - a.diferenciaPuntos
                        || b.puntosFavor - a.puntosFavor)
                      .map(p => (
                      <TableRow key={p.idEquipo}>
                        <TableCell className="font-medium">{p.Equipo?.nombre}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">{p.Equipo?.entrenador}</TableCell>
                        <TableCell className="text-center text-muted-foreground tabular-nums">{p.partidosJugados}</TableCell>
                        <TableCell className="text-center text-emerald-400 tabular-nums">{p.partidosGanados}</TableCell>
                        <TableCell className="text-center text-muted-foreground tabular-nums">{p.partidosEmpatados}</TableCell>
                        <TableCell className="text-center text-red-400 tabular-nums">{p.partidosPerdidos}</TableCell>
                        <TableCell className="text-center font-bold text-[#ffb599] tabular-nums">{p.puntosTotales}</TableCell>
                        {esActiva && (
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Desinscribir a ${p.Equipo?.nombre}`}
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => setToUnsubscribe(p)}
                            >
                              <Trash2 />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ------ Tab plantel ------ */}
        <TabsContent value="plantel" className="space-y-4 mt-4">
          {esActiva && !loading && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Agregar jugador al plantel</CardTitle>
                <CardDescription>
                  El jugador queda asociado a un equipo inscripto solo para esta liga.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                  <div className="flex-1 max-w-xs space-y-2">
                    <Label>Equipo</Label>
                    <Select value={plantelEquipo} onValueChange={setPlantelEquipo} disabled={agregando || participaciones.length === 0}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={participaciones.length === 0 ? 'No hay equipos inscriptos' : 'Elegí un equipo'} />
                      </SelectTrigger>
                      <SelectContent>
                        {participaciones.map(p => (
                          <SelectItem key={p.idEquipo} value={String(p.idEquipo)}>
                            {p.Equipo?.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1 max-w-xs space-y-2" ref={comboboxRef}>
                    <Label htmlFor="plantel-jugador-input">Jugador</Label>
                    <div className="relative">
                      <div className="relative flex items-center">
                        <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
                        <Input
                          id="plantel-jugador-input"
                          className="pl-9 pr-8"
                          placeholder={jugadoresDisponibles.length === 0 ? 'No quedan jugadores libres' : 'Buscar jugador...'}
                          disabled={agregando || jugadoresDisponibles.length === 0}
                          value={inputDisplayValue}
                          onFocus={() => { setJugadorOpen(true); setJugadorQuery('') }}
                          onChange={e => { setJugadorQuery(e.target.value); setPlantelJugador('') }}
                          onKeyDown={handleComboboxKeyDown}
                          role="combobox"
                          aria-expanded={jugadorOpen}
                          aria-controls={listboxId}
                          aria-autocomplete="list"
                          aria-activedescendant={
                            jugadorOpen && jugadoresFiltrados[highlightedIndex]
                              ? `${listboxId}-option-${jugadoresFiltrados[highlightedIndex].idJugador}`
                              : undefined
                          }
                        />
                        <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted-foreground" />
                      </div>
                      {jugadorOpen && (
                        <ul
                          id={listboxId}
                          role="listbox"
                          aria-label="Jugadores disponibles"
                          className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md overflow-y-auto max-h-56 list-none p-0 m-0"
                        >
                          {jugadoresFiltrados.length === 0 ? (
                            <li className="px-3 py-2 text-sm text-muted-foreground">No se encontraron jugadores.</li>
                          ) : (
                            jugadoresFiltrados.map((j, index) => {
                              const isHighlighted = index === highlightedIndex
                              return (
                                <li
                                  key={j.idJugador}
                                  id={`${listboxId}-option-${j.idJugador}`}
                                  role="option"
                                  aria-selected={isHighlighted}
                                  className={`flex flex-col items-start gap-0.5 px-3 py-2 text-left text-sm cursor-pointer ${isHighlighted ? 'bg-accent text-accent-foreground' : 'hover:bg-accent hover:text-accent-foreground'}`}
                                  onMouseEnter={() => setHighlightedIndex(index)}
                                  onMouseDown={e => {
                                    e.preventDefault()
                                    selectJugador(j)
                                  }}
                                >
                                  <span className="font-medium">{j.nombre} {j.apellido}</span>
                                  {j.posicion && <span className="text-xs text-muted-foreground">{j.posicion}</span>}
                                </li>
                              )
                            })
                          )}
                        </ul>
                      )}
                    </div>
                  </div>
                  <div className="w-full sm:w-24 space-y-2">
                    <Label htmlFor="plantelNumero">Dorsal</Label>
                    <Input
                      id="plantelNumero"
                      type="number"
                      min={0}
                      max={99}
                      placeholder="N°"
                      value={plantelNumero}
                      onChange={e => setPlantelNumero(e.target.value)}
                      disabled={agregando}
                    />
                  </div>
                  <Button
                    onClick={handleAgregarJugador}
                    disabled={!plantelEquipo || !plantelJugador || agregando}
                    className="font-semibold"
                  >
                    {agregando ? <Loader2 className="animate-spin" /> : <Plus />}
                    Agregar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-5 w-40" />
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-5/6" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : plantelPorEquipo.length === 0 ? (
            <Card>
              <CardContent>
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><User /></EmptyMedia>
                    <EmptyTitle>Sin plantel</EmptyTitle>
                    <EmptyDescription>
                      Primero inscribí equipos en la pestaña "Equipos inscriptos".
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {plantelPorEquipo.map(({ equipo, jugadores: lista }) => (
                <Card key={equipo?.idEquipo}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <div className="flex size-7 items-center justify-center rounded-full bg-secondary border text-[10px] font-bold text-muted-foreground uppercase">
                        {equipo?.nombre?.substring(0, 2)}
                      </div>
                      {equipo?.nombre}
                    </CardTitle>
                    <CardDescription>
                      {lista.length} jugador{lista.length !== 1 ? 'es' : ''} en plantel
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {lista.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-2">Sin jugadores asignados.</p>
                    ) : (
                      <ul className="divide-y">
                        {lista.map(entry => (
                          <li key={entry.idJugador} className="flex items-center justify-between py-2 gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">
                                {entry.Jugador?.nombre} {entry.Jugador?.apellido}
                              </p>
                              <p className="text-xs text-muted-foreground">{entry.Jugador?.posicion || 'Sin posición'}</p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {esActiva && editingNumero === entry.idJugador ? (
                                <>
                                  <Input
                                    type="number"
                                    min={0}
                                    max={99}
                                    autoFocus
                                    value={numeroValue}
                                    onChange={e => setNumeroValue(e.target.value)}
                                    className="w-16 h-8"
                                    disabled={savingNumero}
                                  />
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label="Guardar dorsal"
                                    disabled={savingNumero}
                                    onClick={() => handleGuardarNumero(entry)}
                                  >
                                    <Check />
                                  </Button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!esActiva}
                                  onClick={() => handleEditarNumero(entry)}
                                  className="flex size-8 items-center justify-center rounded-full border text-xs font-bold text-muted-foreground hover:border-foreground/30 disabled:cursor-default disabled:hover:border-border"
                                  aria-label={`Editar dorsal de ${entry.Jugador?.nombre} ${entry.Jugador?.apellido}`}
                                >
                                  {entry.numero ?? '–'}
                                </button>
                              )}
                              {esActiva && (
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Quitar a ${entry.Jugador?.nombre} ${entry.Jugador?.apellido}`}
                                  className="text-muted-foreground hover:text-destructive shrink-0"
                                  onClick={() => setToRemove(entry)}
                                >
                                  <Trash2 />
                                </Button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ------ Tab partidos ------ */}
        <TabsContent value="partidos" className="space-y-4 mt-4">
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : partidos.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Esta liga todavía no tiene partidos. Generá la fase de liga desde la pestaña Fixture.
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Partidos de la liga</CardTitle>
                  <CardDescription>
                    {partidosLiga.length} de fase regular
                    {partidosPlayoff.length > 0 ? ` · ${partidosPlayoff.length} de playoffs` : ''}
                  </CardDescription>
                </div>
                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link to={`/admin/partidos?idLiga=${idLiga}`}>
                    <ExternalLink />
                    Gestionar partidos
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Partido</TableHead>
                      <TableHead>Fase</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {partidos.map(p => {
                      const jugado = p.puntosLocal !== null
                      const ganoLocal = jugado && p.puntosLocal > p.puntosVisitante
                      const ganoVis = jugado && p.puntosVisitante > p.puntosLocal
                      return (
                        <TableRow key={p.idPartido}>
                          <TableCell className="text-muted-foreground whitespace-nowrap">{p.fecha}</TableCell>
                          <TableCell>
                            <span className={ganoLocal ? 'font-bold text-foreground' : ''}>{p.equipoLocal?.nombre}</span>
                            <span className="mx-1.5 text-muted-foreground">{jugado ? `${p.puntosLocal} - ${p.puntosVisitante}` : 'vs'}</span>
                            <span className={ganoVis ? 'font-bold text-foreground' : ''}>{p.equipoVisitante?.nombre}</span>
                          </TableCell>
                          <TableCell><Badge variant="outline">{FASE_LABEL[p.fase] || 'Liga'}</Badge></TableCell>
                          <TableCell>
                            <Badge variant={jugado ? 'secondary' : 'outline'}>{jugado ? 'Jugado' : 'Pendiente'}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" onClick={() => openResult(p)}>
                              <ClipboardEdit />
                              {jugado ? 'Modificar' : 'Cargar'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ------ Tab fixture / playoffs ------ */}
        <TabsContent value="fixture" className="space-y-4 mt-4">
          {!esActiva ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                La liga está finalizada: no se puede generar fixture ni playoffs.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><ListOrdered className="size-4" /> Fase de liga</CardTitle>
                  <CardDescription>
                    Genera el fixture todos contra todos a una rueda (mitad local, mitad visitante) con los equipos inscriptos.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="fxFecha">Fecha de inicio</Label>
                      <Input id="fxFecha" type="date" value={fixtureForm.fecha} onChange={e => setFixtureForm(f => ({ ...f, fecha: e.target.value }))} disabled={generandoFixture} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fxHora">Hora</Label>
                      <Input id="fxHora" type="time" value={fixtureForm.hora} onChange={e => setFixtureForm(f => ({ ...f, hora: e.target.value }))} disabled={generandoFixture} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fxDias">Días entre fechas</Label>
                      <Input id="fxDias" type="number" min={1} max={60} value={fixtureForm.diasEntreFechas} onChange={e => setFixtureForm(f => ({ ...f, diasEntreFechas: e.target.value }))} disabled={generandoFixture} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Estadio</Label>
                      <Select value={fixtureForm.idEstadio} onValueChange={v => setFixtureForm(f => ({ ...f, idEstadio: v }))} disabled={generandoFixture}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Elegí" /></SelectTrigger>
                        <SelectContent>
                          {estadios.map(e => <SelectItem key={e.idEstadio} value={String(e.idEstadio)}>{e.nombre}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleGenerarFixture} disabled={generandoFixture || participaciones.length < 2} className="w-full font-semibold">
                    {generandoFixture ? <Loader2 className="animate-spin" /> : <ListOrdered />}
                    Generar fase de liga
                  </Button>
                  <p className="text-xs text-muted-foreground">Regenerar borra los partidos pendientes. No se puede si ya hay resultados cargados.</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><Trophy className="size-4" /> Playoffs</CardTitle>
                  <CardDescription>
                    Genera la llave eliminatoria según la tabla. ≥8 equipos: cuartos · 4–7: semis · 2–3: final. Avanza solo al cargar los resultados.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {partidosPlayoff.length > 0 && (
                    <div className="flex items-center gap-2 rounded-md border border-[#ffb599]/30 bg-[#ffb599]/10 px-3 py-2 text-sm">
                      <Trophy className="size-4 shrink-0 text-[#ffb599]" />
                      <span className="text-foreground">Playoffs generados — {partidosPlayoff.length} partidos en juego.</span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="poFecha">Fecha</Label>
                      <Input id="poFecha" type="date" value={playoffForm.fecha} onChange={e => setPlayoffForm(f => ({ ...f, fecha: e.target.value }))} disabled={generandoPlayoffs} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="poHora">Hora</Label>
                      <Input id="poHora" type="time" value={playoffForm.hora} onChange={e => setPlayoffForm(f => ({ ...f, hora: e.target.value }))} disabled={generandoPlayoffs} />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Estadio</Label>
                      <Select value={playoffForm.idEstadio} onValueChange={v => setPlayoffForm(f => ({ ...f, idEstadio: v }))} disabled={generandoPlayoffs}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Elegí" /></SelectTrigger>
                        <SelectContent>
                          {estadios.map(e => <SelectItem key={e.idEstadio} value={String(e.idEstadio)}>{e.nombre}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleGenerarPlayoffs} disabled={generandoPlayoffs || partidosPlayoff.length > 0} className="w-full font-semibold">
                    {generandoPlayoffs ? <Loader2 className="animate-spin" /> : <Trophy />}
                    {partidosPlayoff.length > 0 ? 'Playoffs ya generados' : 'Generar playoffs'}
                  </Button>
                  <p className="text-xs text-muted-foreground">Requiere que la fase de liga esté completa (todos los partidos jugados).</p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Confirmación desinscribir equipo */}
      <AlertDialog open={!!toUnsubscribe} onOpenChange={(open) => !open && !unsubscribing && setToUnsubscribe(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Desinscribir a "{toUnsubscribe?.Equipo?.nombre}"?</AlertDialogTitle>
            <AlertDialogDescription>
              El equipo sale de esta liga. Si tiene partidos programados acá, el sistema lo va a impedir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={unsubscribing}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDesinscribir() }}
              disabled={unsubscribing}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {unsubscribing && <Loader2 className="animate-spin" />}
              Desinscribir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmación quitar jugador */}
      <AlertDialog open={!!toRemove} onOpenChange={(open) => !open && !removing && setToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Quitar a "{toRemove?.Jugador?.nombre} {toRemove?.Jugador?.apellido}" del plantel?
            </AlertDialogTitle>
            <AlertDialogDescription>
              El jugador deja de pertenecer a {toRemove?.Equipo?.nombre} en esta liga.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removing}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleQuitarJugador() }}
              disabled={removing}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {removing && <Loader2 className="animate-spin" />}
              Quitar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Carga rápida de resultado (solo marcador) */}
      <Dialog open={!!resultTarget} onOpenChange={(open) => !open && !savingResult && setResultTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{resultTarget?.puntosLocal !== null ? 'Modificar resultado' : 'Cargar resultado'}</DialogTitle>
            <DialogDescription>
              {resultTarget && `${resultTarget.equipoLocal?.nombre} vs ${resultTarget.equipoVisitante?.nombre}`}
              {' · '}Para editar estadísticas por jugador, usá "Gestionar partidos".
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center gap-4 py-2">
            <div className="flex-1 space-y-2 text-center">
              <Label className="block truncate">{resultTarget?.equipoLocal?.nombre}</Label>
              <Input
                type="number" min={0} inputMode="numeric"
                value={resultForm.ptsLocal}
                onChange={e => setResultForm(f => ({ ...f, ptsLocal: e.target.value }))}
                className="text-center text-lg font-bold"
                autoFocus disabled={savingResult}
              />
            </div>
            <span className="text-muted-foreground pt-6">-</span>
            <div className="flex-1 space-y-2 text-center">
              <Label className="block truncate">{resultTarget?.equipoVisitante?.nombre}</Label>
              <Input
                type="number" min={0} inputMode="numeric"
                value={resultForm.ptsVisitante}
                onChange={e => setResultForm(f => ({ ...f, ptsVisitante: e.target.value }))}
                className="text-center text-lg font-bold"
                disabled={savingResult}
              />
            </div>
          </div>
          {resultError && (
            <Badge variant="destructive" className="whitespace-normal text-left h-auto py-1.5">{resultError}</Badge>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setResultTarget(null)} disabled={savingResult}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleSaveResult} disabled={savingResult} className="font-semibold">
              {savingResult && <Loader2 className="animate-spin" />}
              Guardar resultado
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
