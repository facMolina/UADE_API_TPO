import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { CalendarRange, Plus, Pencil, Trash2, MoreHorizontal, Search, Loader2 } from 'lucide-react'
import { getTemporadas, createTemporada, updateTemporada, deleteTemporada } from '@/lib/api'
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

const EMPTY_FORM = { nombre: '', anio: '' }

export function AdminTemporadas() {
  useDocumentTitle('Temporadas | Admin')
  const [temporadas, setTemporadas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    getTemporadas()
      .then(setTemporadas)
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

  const openEdit = (temporada) => {
    setEditing(temporada)
    setForm({ nombre: temporada.nombre, anio: temporada.anio != null ? String(temporada.anio) : '' })
    setFormError(null)
    setDialogOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nombre = form.nombre.trim()
    if (!nombre) {
      setFormError('Completá el nombre de la temporada.')
      return
    }
    const payload = { nombre, anio: form.anio ? Number(form.anio) : null }
    setFormError(null)
    setSaving(true)
    try {
      if (editing) {
        const actualizada = await updateTemporada(editing.idTemporada, payload)
        setTemporadas(prev => prev.map(t => t.idTemporada === editing.idTemporada ? { ...t, ...actualizada } : t))
        toast.success(`Temporada "${nombre}" actualizada`)
      } else {
        const creada = await createTemporada(payload)
        setTemporadas(prev => [...prev, creada])
        toast.success(`Temporada "${nombre}" creada`)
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
      await deleteTemporada(toDelete.idTemporada)
      setTemporadas(prev => prev.filter(t => t.idTemporada !== toDelete.idTemporada))
      toast.success(`Temporada "${toDelete.nombre}" eliminada`)
      setToDelete(null)
    } catch (err) {
      toast.error('No se pudo eliminar', { description: err.message })
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const filtered = temporadas.filter(t => t.nombre.toLowerCase().includes(search.toLowerCase()))

  if (error) {
    return <ErrorMessage title="Error al cargar temporadas" message={error} onRetry={load} />
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Temporadas</h1>
          <p className="text-muted-foreground mt-1">Catálogo de temporadas disponibles para crear ligas.</p>
        </div>
        <Button onClick={openCreate} className="font-semibold">
          <Plus />
          Nueva temporada
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre..."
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
                <TableHead>Temporada</TableHead>
                <TableHead className="text-center">Año</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-10 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="p-0">
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><CalendarRange /></EmptyMedia>
                        <EmptyTitle>{search ? 'Sin resultados' : 'No hay temporadas'}</EmptyTitle>
                        <EmptyDescription>
                          {search
                            ? `Ninguna temporada coincide con "${search}".`
                            : 'Creá la primera temporada para poder asignarla a una liga.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      {!search && (
                        <EmptyContent>
                          <Button onClick={openCreate} size="sm">
                            <Plus />
                            Nueva temporada
                          </Button>
                        </EmptyContent>
                      )}
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(temporada => (
                  <TableRow key={temporada.idTemporada}>
                    <TableCell className="font-medium">{temporada.nombre}</TableCell>
                    <TableCell className="text-center text-muted-foreground tabular-nums">{temporada.anio ?? '—'}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${temporada.nombre}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(temporada)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => setToDelete(temporada)}>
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
          {filtered.length} temporada{filtered.length !== 1 ? 's' : ''}
          {search && ` (de ${temporadas.length})`}
        </p>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar temporada' : 'Nueva temporada'}</DialogTitle>
            <DialogDescription>
              {editing
                ? `Modificá el nombre de "${editing.nombre}".`
                : 'Completá el nombre de la nueva temporada.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                value={form.nombre}
                onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej: 1C 2026"
                maxLength={100}
                autoFocus
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="anio">Año</Label>
              <Input
                id="anio"
                type="number"
                min={1900}
                max={2200}
                value={form.anio}
                onChange={e => setForm(f => ({ ...f, anio: e.target.value }))}
                placeholder="Ej: 2026"
                disabled={saving}
              />
              <p className="text-xs text-muted-foreground">Se usa para ordenar cronológicamente (el nombre puede ser texto libre).</p>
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
                {editing ? 'Guardar cambios' : 'Crear temporada'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar "{toDelete?.nombre}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Si la temporada tiene ligas asociadas, el sistema lo va a impedir.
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
