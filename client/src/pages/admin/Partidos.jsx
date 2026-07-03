import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  CircleDot,
  Plus,
  Pencil,
  Trash2,
  MoreHorizontal,
  Loader2,
  ClipboardEdit,
  MapPin,
  Search,
  ArrowUp,
  ArrowDown,
  RotateCcw,
} from 'lucide-react'
import {
  getPartidos,
  getLigas,
  getParticipaciones,
  getPlantel,
  getEstadios,
  getCategorias,
  createPartido,
  updatePartido,
  deletePartido,
  cargarResultado,
  revertirResultado,
} from '@/lib/api'
import { useDocumentTitle, formatFecha, formatHora } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Link, useSearchParams } from 'react-router-dom'
import { STAT_COLUMNS } from '@/lib/stats'
import { StatLabel } from '@/components/StatLabel'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

const EMPTY_FORM = { idLiga: '', idLocal: '', idVisitante: '', fecha: '', hora: '', idEstadio: '' }

const EMPTY_STAT_ROW = { puntos: '0', rebotes: '0', asistencias: '0', robos: '0', tapones: '0', perdidas: '0', faltas: '0' }

// Classname de los <input> de edición inline. Se reusa en ambos puntajes (local
// y visitante) para evitar duplicación de ~10 utility classes.
const INLINE_INPUT_BASE = 'w-12 text-center tabular-nums font-bold text-sm bg-surface rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
const INLINE_INPUT_VALID = INLINE_INPUT_BASE + ' border border-border focus:border-primary'
const INLINE_INPUT_INVALID = INLINE_INPUT_BASE + ' border border-destructive focus:border-destructive focus:ring-destructive'

// Valida un puntaje inline: vacío (incluye solo espacios) o fuera de [0, 999] devuelve false.
const isValidInlinePts = (v) => {
  if (v.trim() === '') return false
  const n = Number(v)
  return Number.isInteger(n) && n >= 0 && n <= 999
}
export function AdminPartidos() {
  useDocumentTitle('Partidos | Admin')
  const [partidos, setPartidos] = useState([])
  const [ligas, setLigas] = useState([])
  const [estadios, setEstadios] = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchParams] = useSearchParams()

  // Filtros
  const [estadoFilter, setEstadoFilter] = useState('todos')
  const [categoriaFilter, setCategoriaFilter] = useState('todas')
  const [ligaFilter, setLigaFilter] = useState('todas')
  const [equipoFilter, setEquipoFilter] = useState('')
  const [ordenFecha, setOrdenFecha] = useState('desc')
  const [visibleCount, setVisibleCount] = useState(20)

  // Modal crear/editar
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  // Equipos inscriptos en la liga seleccionada del form
  const [equiposLiga, setEquiposLiga] = useState([])
  const [loadingEquipos, setLoadingEquipos] = useState(false)

  // Resultado
  const [resultTarget, setResultTarget] = useState(null)
  const [resultError, setResultError] = useState(null)
  const [savingResult, setSavingResult] = useState(false)
  const [plantelPartido, setPlantelPartido] = useState([])
  const [loadingPlantel, setLoadingPlantel] = useState(false)
  const [statsForm, setStatsForm] = useState({})

  // Inline editing
  const [editingId, setEditingId] = useState(null)
  const [inlineVals, setInlineVals] = useState({ ptsLocal: '', ptsVisitante: '' })
  const [savingInline, setSavingInline] = useState(false)
  const localInputRef = useRef(null)

  // Eliminar
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Revertir a pendiente
  const [toRevert, setToRevert] = useState(null)
  const [reverting, setReverting] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([getPartidos(), getLigas(), getEstadios(), getCategorias()])
      .then(([parts, ls, ests, cats]) => {
        setPartidos(parts)
        setLigas(ls)
        setEstadios(ests)
        setCategorias(cats)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  // Preseleccionar liga desde ?idLiga= (atajo "Gestionar partidos" del detalle de liga)
  useEffect(() => {
    const idLiga = searchParams.get('idLiga')
    if (idLiga) setLigaFilter(idLiga)
  }, [searchParams])

  // Mapa idLiga -> idCategoria, para filtrar partidos por categoría de su liga
  const ligaCategoria = useMemo(() => new Map(ligas.map(l => [l.idLiga, l.idCategoria])), [ligas])
  const ligasDeCategoria = useMemo(
    () => categoriaFilter === 'todas' ? ligas : ligas.filter(l => String(l.idCategoria) === categoriaFilter),
    [ligas, categoriaFilter],
  )

  const handleCategoriaFilter = (v) => {
    setCategoriaFilter(v)
    // Si la liga elegida no pertenece a la nueva categoría, resetearla.
    if (v !== 'todas' && ligaFilter !== 'todas' && String(ligaCategoria.get(Number(ligaFilter))) !== v) {
      setLigaFilter('todas')
    }
  }

  const ligasActivas = useMemo(() => ligas.filter(l => l.estado === 'activa'), [ligas])

  const filtered = useMemo(() => partidos.filter(p => {
    if (estadoFilter === 'pendientes' && p.puntosLocal !== null) return false
    if (estadoFilter === 'jugados' && p.puntosLocal === null) return false
    if (categoriaFilter !== 'todas' && String(ligaCategoria.get(p.idLiga)) !== categoriaFilter) return false
    if (ligaFilter !== 'todas' && p.idLiga !== Number(ligaFilter)) return false
    if (equipoFilter.trim() !== '') {
      const q = equipoFilter.trim().toLowerCase()
      const local = p.equipoLocal?.nombre?.toLowerCase() || ''
      const visitante = p.equipoVisitante?.nombre?.toLowerCase() || ''
      if (!local.includes(q) && !visitante.includes(q)) return false
    }
    return true
  }).sort((a, b) => {
    const cmp = new Date(a.fecha) - new Date(b.fecha)
    return ordenFecha === 'asc' ? cmp : -cmp
  }), [partidos, estadoFilter, categoriaFilter, ligaCategoria, ligaFilter, equipoFilter, ordenFecha])

  useEffect(() => { setVisibleCount(20) }, [estadoFilter, categoriaFilter, ligaFilter, equipoFilter, ordenFecha])

  const visibles = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount])

  const loadEquiposDeLiga = useCallback((idLiga) => {
    setLoadingEquipos(true)
    setEquiposLiga([])
    getParticipaciones(Number(idLiga))
      .then(parts => setEquiposLiga(parts.map(p => p.Equipo).filter(Boolean)))
      .catch(err => toast.error('No se pudieron cargar los equipos de la liga', { description: err.message }))
      .finally(() => setLoadingEquipos(false))
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setEquiposLiga([])
    setFormError(null)
    setDialogOpen(true)
  }

  const openEdit = (partido) => {
    setEditing(partido)
    setForm({
      idLiga: String(partido.idLiga),
      idLocal: String(partido.idLocal),
      idVisitante: String(partido.idVisitante),
      fecha: partido.fecha,
      hora: formatHora(partido.hora),
      idEstadio: String(partido.idEstadio),
    })
    setFormError(null)
    setDialogOpen(true)
    loadEquiposDeLiga(partido.idLiga)
  }

  const handleLigaChange = (value) => {
    setForm(f => ({ ...f, idLiga: value, idLocal: '', idVisitante: '' }))
    loadEquiposDeLiga(value)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { idLiga, idLocal, idVisitante, fecha, hora, idEstadio } = form
    if (!idLiga || !idLocal || !idVisitante || !fecha || !hora || !idEstadio) {
      setFormError('Completá todos los campos.')
      return
    }
    if (idLocal === idVisitante) {
      setFormError('El equipo local y el visitante no pueden ser el mismo.')
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      if (editing) {
        const actualizado = await updatePartido(editing.idPartido, {
          fecha,
          hora: hora.slice(0, 5),
          idEstadio: Number(idEstadio),
          idLocal: Number(idLocal),
          idVisitante: Number(idVisitante),
        })
        setPartidos(prev => prev.map(p => p.idPartido === editing.idPartido ? actualizado : p))
        toast.success('Partido actualizado')
      } else {
        const creado = await createPartido({
          idLiga: Number(idLiga),
          fecha,
          hora: hora.slice(0, 5),
          idEstadio: Number(idEstadio),
          idLocal: Number(idLocal),
          idVisitante: Number(idVisitante),
        })
        setPartidos(prev => [...prev, creado])
        toast.success(`Partido ${creado.equipoLocal?.nombre} vs ${creado.equipoVisitante?.nombre} creado`)
      }
      setDialogOpen(false)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const openResultado = (partido) => {
    setResultTarget(partido)
    setResultError(null)
    setPlantelPartido([])
    setStatsForm({})
    setLoadingPlantel(true)
    getPlantel(partido.idLiga)
      .then(entries => {
        const delPartido = entries.filter(e => e.idEquipo === partido.idLocal || e.idEquipo === partido.idVisitante)
        setPlantelPartido(delPartido)
        const existentes = new Map((partido.EstadisticaJugadorPartidos || []).map(e => [e.idJugador, e]))
        const initial = {}
        delPartido.forEach(entry => {
          const previa = existentes.get(entry.idJugador)
          initial[entry.idJugador] = previa
            ? Object.fromEntries(STAT_COLUMNS.map(c => [c.key, String(previa[c.key] ?? 0)]))
            : { ...EMPTY_STAT_ROW }
        })
        setStatsForm(initial)
      })
      .catch(err => toast.error('No se pudo cargar el plantel de la liga', { description: err.message }))
      .finally(() => setLoadingPlantel(false))
  }

  const handleStatChange = (idJugador, campo, valor) => {
    setStatsForm(prev => ({ ...prev, [idJugador]: { ...prev[idJugador], [campo]: valor } }))
  }

  // El puntaje de cada equipo es la suma de los puntos de sus jugadores en el plantel.
  const sumaPuntosEquipo = (idEquipo) => plantelPartido
    .filter(entry => entry.idEquipo === idEquipo)
    .reduce((acc, entry) => acc + (Number(statsForm[entry.idJugador]?.puntos) || 0), 0)

  const handleSubmitResultado = async (e) => {
    e.preventDefault()
    if (plantelPartido.length === 0) {
      setResultError('Ninguno de los dos equipos tiene jugadores en el plantel. Agregá jugadores desde el detalle de la liga antes de cargar el resultado.')
      return
    }
    const pl = sumaPuntosEquipo(resultTarget.idLocal)
    const pv = sumaPuntosEquipo(resultTarget.idVisitante)
    if (pl === 0 && pv === 0) {
      setResultError('Cargá los puntos de los jugadores para calcular el resultado.')
      return
    }
    if (pl > 999 || pv > 999) {
      setResultError('El total de puntos de un equipo no puede superar 999.')
      return
    }
    setResultError(null)
    const estadisticas = plantelPartido.map(entry => {
      const stats = statsForm[entry.idJugador] || EMPTY_STAT_ROW
      const row = { idJugador: entry.idJugador }
      STAT_COLUMNS.forEach(c => { row[c.key] = Number(stats[c.key]) || 0 })
      return row
    })

    setSavingResult(true)
    try {
      const actualizado = await cargarResultado(resultTarget.idPartido, pl, pv, estadisticas)
      setPartidos(prev => prev.map(p =>
        p.idPartido === resultTarget.idPartido ? { ...p, puntosLocal: pl, puntosVisitante: pv } : p
      ))
      toast.success('Resultado cargado', {
        description: `${resultTarget.equipoLocal?.nombre} ${pl} - ${pv} ${resultTarget.equipoVisitante?.nombre}. Las estadísticas se actualizaron automáticamente.`,
      })
      if (actualizado.warnings?.length > 0) {
        actualizado.warnings.forEach(w => toast.warning('Atención', { description: w }))
      }
      setResultTarget(null)
    } catch (err) {
      setResultError(err.message)
    } finally {
      setSavingResult(false)
    }
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deletePartido(toDelete.idPartido)
      setPartidos(prev => prev.filter(p => p.idPartido !== toDelete.idPartido))
      toast.success('Partido eliminado')
    } catch (err) {
      toast.error('No se pudo eliminar', { description: err.message })
    } finally {
      setToDelete(null)
      setDeleting(false)
    }
  }

  const handleRevert = async () => {
    if (!toRevert) return
    setReverting(true)
    try {
      const actualizado = await revertirResultado(toRevert.idPartido)
      setPartidos(prev => prev.map(p => p.idPartido === toRevert.idPartido ? actualizado : p))
      toast.success('Partido revertido a pendiente')
    } catch (err) {
      toast.error('No se pudo revertir', { description: err.message })
    } finally {
      setToRevert(null)
      setReverting(false)
    }
  }

  const startInlineEdit = (partido, { skipWarning = false } = {}) => {
    // Si había una edición activa en otro partido con cambios sin guardar,
    // avisamos para que el usuario sepa que pierde lo que estaba escribiendo.
    // skipWarning=true cuando lo llama commitInlineEdit tras guardar con éxito.
    if (!skipWarning && editingId && editingId !== partido.idPartido) {
      const current = partidos.find(p => p.idPartido === editingId)
      const originalLocal = current?.puntosLocal !== null ? String(current.puntosLocal) : ''
      const originalVisitante = current?.puntosVisitante !== null ? String(current.puntosVisitante) : ''
      if (inlineVals.ptsLocal !== originalLocal || inlineVals.ptsVisitante !== originalVisitante) {
        toast.warning('Cambios sin guardar descartados')
      }
    }
    setEditingId(partido.idPartido)
    setInlineVals({
      ptsLocal: partido.puntosLocal !== null ? String(partido.puntosLocal) : '',
      ptsVisitante: partido.puntosVisitante !== null ? String(partido.puntosVisitante) : '',
    })
  }

  // Foco al input local cuando se inicia o cambia la edición.
  // useLayoutEffect garantiza que el ref ya esté apuntando al DOM montado,
  // evita el setTimeout(0) hack que sí funciona pero es más oscuro.
  useLayoutEffect(() => {
    if (editingId != null) {
      localInputRef.current?.focus()
    }
  }, [editingId])

  const cancelInlineEdit = () => {
    setEditingId(null)
    setInlineVals({ ptsLocal: '', ptsVisitante: '' })
  }

  const commitInlineEdit = async (partido, nextPartido = null) => {
    if (savingInline) return
    const pl = Number(inlineVals.ptsLocal)
    const pv = Number(inlineVals.ptsVisitante)
    if (!isValidInlinePts(inlineVals.ptsLocal) || !isValidInlinePts(inlineVals.ptsVisitante)) {
      toast.error('Puntajes inválidos', { description: 'Ingresá enteros entre 0 y 999.' })
      return
    }
    setSavingInline(true)
    try {
      await cargarResultado(partido.idPartido, pl, pv)
      setPartidos(prev => prev.map(p =>
        p.idPartido === partido.idPartido ? { ...p, puntosLocal: pl, puntosVisitante: pv } : p
      ))
      toast.success('Resultado cargado', {
        description: `${partido.equipoLocal?.nombre} ${pl} – ${pv} ${partido.equipoVisitante?.nombre}`,
      })
      if (nextPartido) {
        startInlineEdit(nextPartido, { skipWarning: true })
      } else {
        setEditingId(null)
      }
    } catch (err) {
      toast.error('No se pudo guardar', { description: err.message })
    } finally {
      setSavingInline(false)
    }
  }

  const handleInlineKeyDown = (e, partido, field) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      cancelInlineEdit()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      commitInlineEdit(partido)
    } else if (e.key === 'Tab' && field === 'visitante') {
      // Tab from visitante: save and move to next partido
      e.preventDefault()
      const idx = visibles.findIndex(p => p.idPartido === partido.idPartido)
      const nextPartido = idx !== -1 && idx < visibles.length - 1 ? visibles[idx + 1] : null
      commitInlineEdit(partido, nextPartido)
    }
  }

  if (error) {
    return <ErrorMessage title="Error al cargar partidos" message={error} onRetry={load} />
  }

  const equiposParaSelect = editing && equiposLiga.length === 0 && loadingEquipos
    ? []
    : equiposLiga

  const sumaLocal = resultTarget ? sumaPuntosEquipo(resultTarget.idLocal) : 0
  const sumaVisitante = resultTarget ? sumaPuntosEquipo(resultTarget.idVisitante) : 0

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Partidos</h1>
          <p className="text-muted-foreground mt-1">Programá partidos y cargá los resultados.</p>
        </div>
        <Button onClick={openCreate} className="font-semibold" disabled={loading || ligasActivas.length === 0}>
          <Plus />
          Nuevo partido
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <Tabs value={estadoFilter} onValueChange={setEstadoFilter}>
          <TabsList>
            <TabsTrigger value="todos">Todos</TabsTrigger>
            <TabsTrigger value="pendientes">Pendientes</TabsTrigger>
            <TabsTrigger value="jugados">Jugados</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por equipo..."
              value={equipoFilter}
              onChange={e => setEquipoFilter(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={categoriaFilter} onValueChange={handleCategoriaFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las categorías</SelectItem>
              {categorias.map(c => (
                <SelectItem key={c.idCategoria} value={String(c.idCategoria)}>{c.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={ligaFilter} onValueChange={setLigaFilter}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="Liga" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las ligas</SelectItem>
              {ligasDeCategoria.map(l => (
                <SelectItem key={l.idLiga} value={String(l.idLiga)}>
                  {l.nombre} · {l.Temporada?.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="py-0 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button
                    onClick={() => setOrdenFecha(o => o === 'asc' ? 'desc' : 'asc')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                    title="Ordenar por fecha"
                  >
                    Fecha
                    {ordenFecha === 'asc' ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                  </button>
                </TableHead>
                <TableHead>Partido</TableHead>
                <TableHead className="text-center">Resultado</TableHead>
                <TableHead className="hidden md:table-cell">Liga</TableHead>
                <TableHead className="hidden lg:table-cell">Estadio</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-14 mx-auto rounded-full" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="p-0">
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><CircleDot /></EmptyMedia>
                        <EmptyTitle>
                          {partidos.length === 0 ? 'No hay partidos' : 'Sin resultados con estos filtros'}
                        </EmptyTitle>
                        <EmptyDescription>
                          {partidos.length === 0
                            ? ligasActivas.length === 0
                              ? 'Necesitás una liga activa con equipos inscriptos para programar partidos.'
                              : 'Programá el primer partido de la liga.'
                            : 'Probá cambiando el estado o la liga seleccionada.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      {partidos.length === 0 && ligasActivas.length > 0 && (
                        <EmptyContent>
                          <Button onClick={openCreate} size="sm">
                            <Plus />
                            Nuevo partido
                          </Button>
                        </EmptyContent>
                      )}
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                visibles.map((partido) => {
                  const jugado = partido.puntosLocal !== null
                  const isEditing = editingId === partido.idPartido
                  const isSaving = isEditing && savingInline
                  return (
                    <TableRow key={partido.idPartido}>
                      <TableCell className="whitespace-nowrap">
                        <p className="text-sm font-medium">{formatFecha(partido.fecha)}</p>
                        <p className="text-xs text-muted-foreground">{formatHora(partido.hora)} hs</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">
                          {partido.equipoLocal?.nombre}
                          <span className="text-muted-foreground mx-1.5 text-xs font-normal">vs</span>
                          {partido.equipoVisitante?.nombre}
                        </p>
                      </TableCell>
                      <TableCell className="text-center">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-1">
                            <input
                              ref={localInputRef}
                              type="number"
                              min={0}
                              max={999}
                              inputMode="numeric"
                              value={inlineVals.ptsLocal}
                              onChange={e => setInlineVals(v => ({ ...v, ptsLocal: e.target.value }))}
                              onKeyDown={e => handleInlineKeyDown(e, partido, 'local')}
                              disabled={isSaving}
                              className={inlineVals.ptsLocal !== '' && !isValidInlinePts(inlineVals.ptsLocal) ? INLINE_INPUT_INVALID : INLINE_INPUT_VALID}
                              aria-label={`Puntos ${partido.equipoLocal?.nombre}`}
                              aria-invalid={inlineVals.ptsLocal !== '' && !isValidInlinePts(inlineVals.ptsLocal)}
                            />
                            {isSaving
                              ? <Loader2 className="size-3 animate-spin text-muted-foreground shrink-0" />
                              : <span className="text-muted-foreground text-xs select-none">–</span>
                            }
                            <input
                              type="number"
                              min={0}
                              max={999}
                              inputMode="numeric"
                              value={inlineVals.ptsVisitante}
                              onChange={e => setInlineVals(v => ({ ...v, ptsVisitante: e.target.value }))}
                              onKeyDown={e => handleInlineKeyDown(e, partido, 'visitante')}
                              disabled={isSaving}
                              className={inlineVals.ptsVisitante !== '' && !isValidInlinePts(inlineVals.ptsVisitante) ? INLINE_INPUT_INVALID : INLINE_INPUT_VALID}
                              aria-label={`Puntos ${partido.equipoVisitante?.nombre}`}
                              aria-invalid={inlineVals.ptsVisitante !== '' && !isValidInlinePts(inlineVals.ptsVisitante)}
                            />
                          </div>
                        ) : jugado ? (
                          <button
                            onClick={() => startInlineEdit(partido)}
                            className="font-bold tabular-nums text-[#ffb599] hover:underline cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary rounded px-1"
                            title="Clic para editar resultado"
                          >
                            {partido.puntosLocal} - {partido.puntosVisitante}
                          </button>
                        ) : (
                          <button
                            onClick={() => startInlineEdit(partido)}
                            className="focus:outline-none rounded"
                            title="Clic para cargar resultado"
                          >
                            <Badge variant="outline" className="text-amber-400 border-amber-400/30 bg-amber-400/5 cursor-pointer hover:bg-amber-400/10 transition-colors">
                              Pendiente
                            </Badge>
                          </button>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                        {partido.Liga?.nombre}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {partido.Estadio?.nombre}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label="Acciones del partido">
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openResultado(partido)}>
                              <ClipboardEdit />
                              {jugado ? 'Modificar resultado' : 'Cargar resultado'}
                            </DropdownMenuItem>
                            {jugado ? (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" onClick={() => setToRevert(partido)}>
                                  <RotateCcw />
                                  Revertir a pendiente
                                </DropdownMenuItem>
                              </>
                            ) : (
                              <>
                                <DropdownMenuItem onClick={() => openEdit(partido)}>
                                  <Pencil />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" onClick={() => setToDelete(partido)}>
                                  <Trash2 />
                                  Eliminar
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {!loading && filtered.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {visibles.length} de {filtered.length} partido{filtered.length !== 1 ? 's' : ''}
            {filtered.length !== partidos.length && ` (de ${partidos.length} en total)`}
          </p>
          {visibleCount < filtered.length && (
            <Button variant="outline" size="sm" onClick={() => setVisibleCount(c => c + 20)}>
              Cargar más
            </Button>
          )}
        </div>
      )}

      {/* Modal crear/editar partido */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar partido' : 'Nuevo partido'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Modificá los datos del partido. Solo se pueden editar partidos sin resultado.'
                : 'Los equipos deben estar inscriptos en la liga seleccionada.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>Liga</Label>
              {editing ? (
                <Input value={`${editing.Liga?.nombre || ''} · ${editing.Liga?.Temporada?.nombre || ''}`} disabled />
              ) : (
                <Select value={form.idLiga} onValueChange={handleLigaChange} disabled={saving}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Elegí una liga activa" />
                  </SelectTrigger>
                  <SelectContent>
                    {ligasActivas.map(l => (
                      <SelectItem key={l.idLiga} value={String(l.idLiga)}>
                        {l.nombre} · {l.Temporada?.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Equipo local</Label>
                <Select
                  value={form.idLocal}
                  onValueChange={v => setForm(f => ({ ...f, idLocal: v }))}
                  disabled={saving || !form.idLiga || loadingEquipos}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={loadingEquipos ? 'Cargando equipos...' : 'Local'} />
                  </SelectTrigger>
                  <SelectContent>
                    {equiposParaSelect.map(e => (
                      <SelectItem key={e.idEquipo} value={String(e.idEquipo)} disabled={String(e.idEquipo) === form.idVisitante}>
                        {e.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Equipo visitante</Label>
                <Select
                  value={form.idVisitante}
                  onValueChange={v => setForm(f => ({ ...f, idVisitante: v }))}
                  disabled={saving || !form.idLiga || loadingEquipos}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={loadingEquipos ? 'Cargando equipos...' : 'Visitante'} />
                  </SelectTrigger>
                  <SelectContent>
                    {equiposParaSelect.map(e => (
                      <SelectItem key={e.idEquipo} value={String(e.idEquipo)} disabled={String(e.idEquipo) === form.idLocal}>
                        {e.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={form.fecha}
                  onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))}
                  disabled={saving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hora">Hora</Label>
                <Input
                  id="hora"
                  type="time"
                  value={form.hora}
                  onChange={e => setForm(f => ({ ...f, hora: e.target.value }))}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Estadio</Label>
              <Select
                value={form.idEstadio}
                onValueChange={v => setForm(f => ({ ...f, idEstadio: v }))}
                disabled={saving}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Elegí un estadio" />
                </SelectTrigger>
                <SelectContent>
                  {estadios.map(e => (
                    <SelectItem key={e.idEstadio} value={String(e.idEstadio)}>
                      {e.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formError && (
              <p className="text-sm text-destructive border border-destructive/30 bg-destructive/5 rounded-md px-3 py-2">
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving} className="font-semibold">
                {saving && <Loader2 className="animate-spin" />}
                {editing ? 'Guardar cambios' : 'Crear partido'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal resultado */}
      <Dialog open={!!resultTarget} onOpenChange={(open) => !open && !savingResult && setResultTarget(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {resultTarget?.puntosLocal !== null ? 'Modificar resultado' : 'Cargar resultado'}
            </DialogTitle>
            <DialogDescription>
              {resultTarget && `${resultTarget.equipoLocal?.nombre} vs ${resultTarget.equipoVisitante?.nombre} · ${formatFecha(resultTarget.fecha)}`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitResultado} className="space-y-5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-lg border bg-muted/20 py-4">
              <div className="space-y-1 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {resultTarget?.equipoLocal?.nombre} <span className="text-xs">(Local)</span>
                </p>
                <p className="text-4xl font-black tabular-nums">{sumaLocal}</p>
              </div>
              <span className="text-muted-foreground text-sm font-medium">vs</span>
              <div className="space-y-1 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {resultTarget?.equipoVisitante?.nombre} <span className="text-xs">(Visitante)</span>
                </p>
                <p className="text-4xl font-black tabular-nums">{sumaVisitante}</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              El resultado se calcula automáticamente sumando los puntos (PTS) de cada jugador.
              {resultTarget?.puntosLocal !== null && ' Al guardar se reemplazan las estadísticas anteriores.'}
            </p>

            <div className="space-y-4">
              <Label>Estadísticas por jugador</Label>
              {loadingPlantel ? (
                <Skeleton className="h-32 w-full" />
              ) : plantelPartido.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Ningún jugador de estos equipos está en el plantel de la liga.
                </p>
              ) : (
                [resultTarget?.idLocal, resultTarget?.idVisitante].map(idEquipo => {
                  const jugadoresEquipo = plantelPartido.filter(e => e.idEquipo === idEquipo)
                  if (jugadoresEquipo.length === 0) return null
                  const nombreEquipo = idEquipo === resultTarget?.idLocal
                    ? resultTarget?.equipoLocal?.nombre
                    : resultTarget?.equipoVisitante?.nombre
                  return (
                    <div key={idEquipo} className="space-y-2">
                      <p className="text-sm font-semibold">{nombreEquipo}</p>
                      <div className="overflow-x-auto rounded-md border">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b bg-muted/40">
                              <th className="text-left font-medium px-2 py-1.5 min-w-32">Jugador</th>
                              {STAT_COLUMNS.map(c => (
                                <th key={c.key} className="text-center font-medium px-1 py-1.5 w-14">
                                  <StatLabel label={c.label} description={c.description} />
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {jugadoresEquipo.map(entry => (
                              <tr key={entry.idJugador} className="border-b last:border-0">
                                <td className="px-2 py-1 truncate max-w-40">
                                  <Link
                                    to={`/jugadores/${entry.idJugador}`}
                                    target="_blank"
                                    className="hover:text-[#ffb599] transition-colors"
                                  >
                                    {entry.Jugador?.nombre} {entry.Jugador?.apellido}
                                  </Link>
                                </td>
                                {STAT_COLUMNS.map(c => (
                                  <td key={c.key} className="px-1 py-1">
                                    <Input
                                      type="number"
                                      min={0}
                                      max={999}
                                      className="h-8 text-center tabular-nums px-1"
                                      value={statsForm[entry.idJugador]?.[c.key] ?? '0'}
                                      onChange={e => handleStatChange(entry.idJugador, c.key, e.target.value)}
                                      disabled={savingResult}
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {resultError && (
              <p className="text-sm text-destructive border border-destructive/30 bg-destructive/5 rounded-md px-3 py-2">
                {resultError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setResultTarget(null)} disabled={savingResult}>
                Cancelar
              </Button>
              <Button type="submit" disabled={savingResult} className="font-semibold">
                {savingResult && <Loader2 className="animate-spin" />}
                {resultTarget?.puntosLocal !== null ? 'Actualizar resultado' : 'Confirmar resultado'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmación eliminar */}
      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este partido?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete && `${toDelete.equipoLocal?.nombre} vs ${toDelete.equipoVisitante?.nombre} · ${formatFecha(toDelete.fecha)}. `}
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDelete() }}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting && <Loader2 className="animate-spin" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmación revertir a pendiente */}
      <AlertDialog open={!!toRevert} onOpenChange={(open) => !open && !reverting && setToRevert(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Revertir este partido a pendiente?</AlertDialogTitle>
            <AlertDialogDescription>
              {toRevert && `${toRevert.equipoLocal?.nombre} vs ${toRevert.equipoVisitante?.nombre} · ${formatFecha(toRevert.fecha)}. `}
              Se va a borrar el resultado cargado y revertir las estadísticas de ambos equipos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={reverting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleRevert() }}
              disabled={reverting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {reverting && <Loader2 className="animate-spin" />}
              Revertir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
