import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Trophy,
  Plus,
  Pencil,
  Trash2,
  MoreHorizontal,
  Loader2,
  Copy,
  Flag,
  Settings2,
  Search,
} from 'lucide-react'
import { getLigas, createLiga, updateLiga, deleteLiga, clonarLiga, finalizarLiga, getTemporadas, getCategorias } from '@/lib/api'
import { useDocumentTitle } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

const EMPTY_FORM = { nombre: '', idTemporada: '', idCategoria: '', descripcion: '' }

export function EstadoLigaBadge({ estado }) {
  return estado === 'activa' ? (
    <Badge className="bg-emerald-400/10 text-emerald-400 border border-emerald-400/20">Activa</Badge>
  ) : (
    <Badge variant="secondary">Finalizada</Badge>
  )
}

export function AdminLigas() {
  useDocumentTitle('Ligas | Admin')
  const navigate = useNavigate()
  const [ligas, setLigas] = useState([])
  const [temporadas, setTemporadas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('todos')
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas')

  // Modal crear/editar/clonar — mode: 'create' | 'edit' | 'clone'
  const [dialogMode, setDialogMode] = useState(null)
  const [target, setTarget] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [toFinalize, setToFinalize] = useState(null)
  const [finalizing, setFinalizing] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([getLigas(), getTemporadas(), getCategorias()])
      .then(([ligasData, temporadasData, categoriasData]) => {
        setLigas(ligasData)
        setTemporadas(temporadasData)
        setCategorias(categoriasData)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  // Combos (temporada, categoría) ya usados por otra liga; deshabilitados en el form salvo el propio.
  const combosTomados = (idLigaExcluida) =>
    new Set(
      ligas
        .filter(l => l.idLiga !== idLigaExcluida)
        .map(l => `${l.idTemporada}-${l.idCategoria}`),
    )

  const openDialog = (mode, liga = null) => {
    setDialogMode(mode)
    setTarget(liga)
    setFormError(null)
    if (mode === 'edit') {
      setForm({
        nombre: liga.nombre,
        idTemporada: String(liga.idTemporada),
        idCategoria: String(liga.idCategoria),
        descripcion: liga.descripcion || '',
      })
    } else if (mode === 'clone') {
      setForm({ nombre: `${liga.nombre} (nueva edición)`, idTemporada: '', idCategoria: '', descripcion: liga.descripcion || '' })
    } else {
      setForm(EMPTY_FORM)
    }
  }

  const closeDialog = () => {
    if (!saving) setDialogMode(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.idTemporada || !form.idCategoria) {
      setFormError('Completá nombre, temporada y categoría.')
      return
    }
    const data = {
      nombre: form.nombre.trim(),
      idTemporada: Number(form.idTemporada),
      idCategoria: Number(form.idCategoria),
      descripcion: form.descripcion.trim() || null,
    }
    setFormError(null)
    setSaving(true)
    try {
      if (dialogMode === 'edit') {
        const actualizada = await updateLiga(target.idLiga, data)
        setLigas(prev => prev.map(l => l.idLiga === target.idLiga ? { ...l, ...actualizada } : l))
        toast.success(`Liga "${data.nombre}" actualizada`)
      } else if (dialogMode === 'clone') {
        const nueva = await clonarLiga(target.idLiga, data)
        setLigas(prev => [...prev, nueva])
        toast.success(`Liga "${data.nombre}" creada a partir de "${target.nombre}"`, {
          description: 'Se copiaron los equipos inscriptos y sus planteles con estadísticas en cero.',
        })
      } else {
        const creada = await createLiga(data)
        setLigas(prev => [...prev, creada])
        toast.success(`Liga "${data.nombre}" creada`)
      }
      setDialogMode(null)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteLiga(toDelete.idLiga)
      setLigas(prev => prev.filter(l => l.idLiga !== toDelete.idLiga))
      toast.success(`Liga "${toDelete.nombre}" eliminada`)
    } catch (err) {
      toast.error('No se pudo eliminar', { description: err.message })
    } finally {
      setToDelete(null)
      setDeleting(false)
    }
  }

  const handleFinalize = async () => {
    if (!toFinalize) return
    setFinalizing(true)
    try {
      const resultado = await finalizarLiga(toFinalize.idLiga)
      setLigas(prev => prev.map(l => l.idLiga === toFinalize.idLiga ? { ...l, estado: 'finalizada' } : l))
      toast.success(`Liga "${toFinalize.nombre}" finalizada`, {
        description: resultado.ganador
          ? `Campeón: ${resultado.ganador.nombre}. Se actualizaron los torneos de ${resultado.jugadoresActualizados} jugador(es).`
          : undefined,
        duration: 8000,
      })
      setToFinalize(null)
    } catch (err) {
      toast.error('No se pudo finalizar', { description: err.message, duration: 8000 })
      setToFinalize(null)
    } finally {
      setFinalizing(false)
    }
  }

  const filtered = ligas
    .filter(l => l.nombre.toLowerCase().includes(search.toLowerCase()))
    .filter(l => estadoFiltro === 'todos' || l.estado === estadoFiltro)
    .filter(l => categoriaFiltro === 'todas' || String(l.idCategoria) === categoriaFiltro)

  if (error) {
    return <ErrorMessage title="Error al cargar ligas" message={error} onRetry={load} />
  }

  const dialogTitles = {
    create: 'Nueva liga',
    edit: `Editar ${target?.nombre || 'liga'}`,
    clone: `Clonar ${target?.nombre || 'liga'}`,
  }
  const dialogDescriptions = {
    create: 'Creá una nueva liga. Después vas a poder inscribir equipos y armar planteles.',
    edit: 'Modificá los datos de la liga.',
    clone: 'Se crea una liga nueva copiando los equipos inscriptos y sus planteles, con estadísticas en cero.',
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ligas</h1>
          <p className="text-muted-foreground mt-1">Administrá las ligas, sus inscripciones y planteles.</p>
        </div>
        <Button onClick={() => openDialog('create')} className="font-semibold">
          <Plus />
          Nueva liga
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="activa">Activa</SelectItem>
            <SelectItem value="finalizada">Finalizada</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoriaFiltro} onValueChange={setCategoriaFiltro}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las categorías</SelectItem>
            {categorias.map(c => (
              <SelectItem key={c.idCategoria} value={String(c.idCategoria)}>{c.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="py-0 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Liga</TableHead>
                <TableHead>Temporada</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden md:table-cell">Descripción</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-52" /></TableCell>
                    <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="p-0">
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><Trophy /></EmptyMedia>
                        <EmptyTitle>{search || estadoFiltro !== 'todos' ? 'Sin resultados' : 'No hay ligas'}</EmptyTitle>
                        <EmptyDescription>
                          {search || estadoFiltro !== 'todos'
                            ? 'Ninguna liga coincide con la búsqueda o el filtro aplicado.'
                            : 'Creá la primera liga para empezar.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      {!search && estadoFiltro === 'todos' && (
                        <EmptyContent>
                          <Button onClick={() => openDialog('create')} size="sm">
                            <Plus />
                            Nueva liga
                          </Button>
                        </EmptyContent>
                      )}
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(liga => {
                  const urlLiga = `/admin/ligas/${liga.idLiga}`
                  return (
                    <TableRow
                      key={liga.idLiga}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver detalle de ${liga.nombre}`}
                      className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb599] focus-visible:ring-inset"
                      onClick={() => navigate(urlLiga)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          navigate(urlLiga)
                        }
                      }}
                    >
                      <TableCell>
                        <span className="font-medium hover:text-[#ffb599] transition-colors">
                          {liga.nombre}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{liga.Temporada?.nombre}</TableCell>
                      <TableCell className="text-muted-foreground">{liga.Categoria?.nombre}</TableCell>
                      <TableCell><EstadoLigaBadge estado={liga.estado} /></TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground max-w-xs truncate">
                        {liga.descripcion || '—'}
                      </TableCell>
                      <TableCell className="text-right" onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
                        <DropdownMenu>

                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${liga.nombre}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/admin/ligas/${liga.idLiga}`}>
                              <Settings2 />
                              Gestionar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openDialog('edit', liga)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openDialog('clone', liga)}>
                            <Copy />
                            Clonar
                          </DropdownMenuItem>
                          {liga.estado === 'activa' && (
                            <DropdownMenuItem onClick={() => setToFinalize(liga)}>
                              <Flag />
                              Finalizar
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => setToDelete(liga)}>
                            <Trash2 />
                            Eliminar
                          </DropdownMenuItem>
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

      {/* Modal crear/editar/clonar */}
      <Dialog open={!!dialogMode} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogTitles[dialogMode] || ''}</DialogTitle>
            <DialogDescription>{dialogDescriptions[dialogMode] || ''}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                value={form.nombre}
                onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej: Liga Nacional"
                maxLength={255}
                autoFocus
                disabled={saving}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Temporada</Label>
                <Select
                  value={form.idTemporada}
                  onValueChange={v => setForm(f => ({ ...f, idTemporada: v }))}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Elegí una temporada" />
                  </SelectTrigger>
                  <SelectContent>
                    {temporadas.map(t => (
                      <SelectItem key={t.idTemporada} value={String(t.idTemporada)}>
                        {t.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <Select
                  value={form.idCategoria}
                  onValueChange={v => setForm(f => ({ ...f, idCategoria: v }))}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Elegí una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map(c => {
                      const tomado = form.idTemporada &&
                        combosTomados(dialogMode === 'edit' ? target?.idLiga : null).has(`${form.idTemporada}-${c.idCategoria}`)
                      return (
                        <SelectItem key={c.idCategoria} value={String(c.idCategoria)} disabled={tomado}>
                          {c.nombre}{tomado ? ' (ya tiene liga)' : ''}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción (opcional)</Label>
              <Textarea
                id="descripcion"
                value={form.descripcion}
                onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
                placeholder="Breve descripción de la liga..."
                maxLength={1000}
                disabled={saving}
              />
            </div>
            {formError && (
              <Badge variant="destructive" className="whitespace-normal text-left h-auto py-1.5">
                {formError}
              </Badge>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving} className="font-semibold">
                {saving && <Loader2 className="animate-spin" />}
                {dialogMode === 'edit' ? 'Guardar cambios' : dialogMode === 'clone' ? 'Clonar liga' : 'Crear liga'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmación eliminar */}
      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar "{toDelete?.nombre}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Si la liga tiene partidos asociados,
              el sistema lo va a impedir.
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

      {/* Confirmación finalizar */}
      <AlertDialog open={!!toFinalize} onOpenChange={(open) => !open && !finalizing && setToFinalize(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Finalizar "{toFinalize?.nombre}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Se cierra la liga de forma definitiva: se determina el campeón por método olímpico y se
              actualizan los torneos jugados y ganados de cada jugador del plantel. Todos los partidos
              deben tener resultado cargado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={finalizing}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleFinalize() }}
              disabled={finalizing}
            >
              {finalizing && <Loader2 className="animate-spin" />}
              Finalizar liga
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
