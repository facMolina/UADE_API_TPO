import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Users, Plus, Pencil, Trash2, MoreHorizontal, Search, Loader2, X, Info, ArrowRight, Layers } from 'lucide-react'
import { getEquipos, getEquipoById, createEquipo, updateEquipo, deleteEquipo } from '@/lib/api'
import { useDocumentTitle } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorMessage } from '@/components/ui/error-message'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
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

const EMPTY_FORM = { nombre: '', entrenador: '' }

export function AdminEquipos() {
  useDocumentTitle('Equipos | Admin')
  const [equipos, setEquipos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const searchInputRef = useRef(null)

  // Modal crear/editar
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  // Eliminar
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Hub: ligas/planteles del equipo (atajo para gestionarlos sin buscar la liga a mano)
  const [hubTarget, setHubTarget] = useState(null)
  const [hubLigas, setHubLigas] = useState([])
  const [hubLoading, setHubLoading] = useState(false)

  const openHub = async (equipo) => {
    setHubTarget(equipo)
    setHubLigas([])
    setHubLoading(true)
    try {
      const data = await getEquipoById(equipo.idEquipo)
      setHubLigas(data.Participacions || [])
    } catch (err) {
      toast.error('No se pudieron cargar las ligas del equipo', { description: err.message })
    } finally {
      setHubLoading(false)
    }
  }

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    getEquipos()
      .then(setEquipos)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setDialogOpen(true)
  }

  const openEdit = (equipo) => {
    setEditing(equipo)
    setForm({ nombre: equipo.nombre, entrenador: equipo.entrenador })
    setFormError(null)
    setDialogOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nombre = form.nombre.trim()
    const entrenador = form.entrenador.trim()
    if (!nombre || !entrenador) {
      setFormError('Completá nombre y entrenador.')
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      if (editing) {
        const actualizado = await updateEquipo(editing.idEquipo, { nombre, entrenador })
        setEquipos(prev => prev.map(eq => eq.idEquipo === editing.idEquipo ? { ...eq, ...actualizado } : eq))
        toast.success(`Equipo "${nombre}" actualizado`)
      } else {
        const creado = await createEquipo({ nombre, entrenador })
        setEquipos(prev => [...prev, creado])
        toast.success(`Equipo "${nombre}" creado`)
      }
      setDialogOpen(false)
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
      await deleteEquipo(toDelete.idEquipo)
      setEquipos(prev => prev.filter(eq => eq.idEquipo !== toDelete.idEquipo))
      toast.success(`Equipo "${toDelete.nombre}" eliminado`)
      setToDelete(null)
    } catch (err) {
      toast.error('No se pudo eliminar', { description: err.message })
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const filtered = equipos.filter(eq =>
    eq.nombre.toLowerCase().includes(search.toLowerCase()) ||
    eq.entrenador.toLowerCase().includes(search.toLowerCase())
  )

  if (error) {
    return <ErrorMessage title="Error al cargar equipos" message={error} onRetry={load} />
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Equipos</h1>
          <p className="text-muted-foreground mt-1">Administrá los equipos de la liga.</p>
        </div>
        <Button onClick={openCreate} className="font-semibold">
          <Plus />
          Nuevo equipo
        </Button>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[#ffb599]/30 bg-[#ffb599]/10 px-3 py-2 text-sm">
        <Info className="size-4 shrink-0 text-[#ffb599]" />
        <span className="text-foreground">
          Acá administrás el catálogo de equipos (nombre, entrenador). Los planteles e inscripciones de cada equipo se gestionan por liga, en Ligas → la liga → pestaña Equipo.
        </span>
        <Button asChild variant="ghost" size="sm" className="ml-auto shrink-0">
          <Link to="/admin/ligas">
            Ir a Ligas
            <ArrowRight />
          </Link>
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={searchInputRef}
          placeholder="Buscar por nombre o entrenador..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card className="py-0 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Equipo</TableHead>
                <TableHead>Entrenador</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-full" />
                        <Skeleton className="h-4 w-36" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="p-0">
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><Users /></EmptyMedia>
                        <EmptyTitle>{search ? 'Sin resultados' : 'No hay equipos'}</EmptyTitle>
                        <EmptyDescription>
                          {search
                            ? `Ningún equipo coincide con "${search}".`
                            : 'Creá el primer equipo para empezar a armar la liga.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent>
                        {search ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => { setSearch(''); searchInputRef.current?.focus() }}
                          >
                            <X />
                            Limpiar búsqueda
                          </Button>
                        ) : (
                          <Button onClick={openCreate} size="sm">
                            <Plus />
                            Nuevo equipo
                          </Button>
                        )}
                      </EmptyContent>
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(equipo => (
                  <TableRow key={equipo.idEquipo}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-full bg-secondary border text-xs font-bold text-muted-foreground uppercase">
                          {equipo.nombre.substring(0, 2)}
                        </div>
                        <span className="font-medium">{equipo.nombre}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{equipo.entrenador}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${equipo.nombre}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openHub(equipo)}>
                            <Layers />
                            Ligas y plantel
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(equipo)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => setToDelete(equipo)}>
                            <Trash2 />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {!loading && filtered.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {filtered.length} equipo{filtered.length !== 1 ? 's' : ''}
          {search && ` (de ${equipos.length})`}
        </p>
      )}

      {/* Modal crear/editar */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar equipo' : 'Nuevo equipo'}</DialogTitle>
            <DialogDescription>
              {editing
                ? `Modificá los datos de ${editing.nombre}.`
                : 'Completá los datos del nuevo equipo.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                value={form.nombre}
                onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej: San Lorenzo"
                maxLength={255}
                autoFocus
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entrenador">Entrenador</Label>
              <Input
                id="entrenador"
                value={form.entrenador}
                onChange={e => setForm(f => ({ ...f, entrenador: e.target.value }))}
                placeholder="Ej: Gabriel Deck"
                maxLength={255}
                disabled={saving}
              />
            </div>
            {formError && (
              <Badge variant="destructive" className="whitespace-normal text-left h-auto py-1.5">
                {formError}
              </Badge>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving} className="font-semibold">
                {saving && <Loader2 className="animate-spin" />}
                {editing ? 'Guardar cambios' : 'Crear equipo'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Hub: ligas y plantel del equipo */}
      <Dialog open={!!hubTarget} onOpenChange={(open) => !open && setHubTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ligas de {hubTarget?.nombre}</DialogTitle>
            <DialogDescription>
              Ligas en las que participa el equipo. Entrá a una para gestionar su plantel e inscripción.
            </DialogDescription>
          </DialogHeader>
          {hubLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
            </div>
          ) : hubLigas.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Este equipo todavía no está inscripto en ninguna liga.
            </p>
          ) : (
            <ul className="space-y-2 max-h-[50vh] overflow-y-auto">
              {hubLigas.map(part => (
                <li key={part.idLiga} className="flex items-center justify-between gap-3 rounded-lg border bg-secondary/30 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{part.Liga?.nombre}</p>
                    <Badge variant={part.Liga?.estado === 'activa' ? 'default' : 'secondary'} className="mt-1">
                      {part.Liga?.estado === 'activa' ? 'Activa' : 'Finalizada'}
                    </Badge>
                  </div>
                  <Button asChild variant="outline" size="sm" className="shrink-0">
                    <Link to={`/admin/ligas/${part.idLiga}`}>
                      Gestionar
                      <ArrowRight />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmación eliminar */}
      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar "{toDelete?.nombre}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Si el equipo tiene partidos asociados o está inscripto
              en una liga, el sistema lo va a impedir.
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
    </div>
  )
}
