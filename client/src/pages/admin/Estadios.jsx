import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Building2, Plus, Pencil, Trash2, MoreHorizontal, Search, Loader2 } from 'lucide-react'
import { getEstadios, createEstadio, updateEstadio, deleteEstadio } from '@/lib/api'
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

const EMPTY_FORM = { nombre: '', direccion: '' }

export function AdminEstadios() {
  useDocumentTitle('Estadios | Admin')
  const [estadios, setEstadios] = useState([])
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
    getEstadios()
      .then(setEstadios)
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

  const openEdit = (estadio) => {
    setEditing(estadio)
    setForm({ nombre: estadio.nombre, direccion: estadio.direccion || '' })
    setFormError(null)
    setDialogOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nombre = form.nombre.trim()
    if (!nombre) {
      setFormError('Completá el nombre del estadio.')
      return
    }
    setFormError(null)
    setSaving(true)
    const payload = { nombre, direccion: form.direccion.trim() || null }
    try {
      if (editing) {
        const actualizado = await updateEstadio(editing.idEstadio, payload)
        setEstadios(prev => prev.map(e => e.idEstadio === editing.idEstadio ? { ...e, ...actualizado } : e))
        toast.success(`Estadio "${nombre}" actualizado`)
      } else {
        const creado = await createEstadio(payload)
        setEstadios(prev => [...prev, creado])
        toast.success(`Estadio "${nombre}" creado`)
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
      await deleteEstadio(toDelete.idEstadio)
      setEstadios(prev => prev.filter(e => e.idEstadio !== toDelete.idEstadio))
      toast.success(`Estadio "${toDelete.nombre}" eliminado`)
      setToDelete(null)
    } catch (err) {
      toast.error('No se pudo eliminar', { description: err.message })
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const filtered = estadios.filter(e => e.nombre.toLowerCase().includes(search.toLowerCase()))

  if (error) {
    return <ErrorMessage title="Error al cargar estadios" message={error} onRetry={load} />
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Estadios</h1>
          <p className="text-muted-foreground mt-1">Catálogo de estadios disponibles para los partidos.</p>
        </div>
        <Button onClick={openCreate} className="font-semibold">
          <Plus />
          Nuevo estadio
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
                <TableHead>Estadio</TableHead>
                <TableHead>Dirección</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                    <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="p-0">
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><Building2 /></EmptyMedia>
                        <EmptyTitle>{search ? 'Sin resultados' : 'No hay estadios'}</EmptyTitle>
                        <EmptyDescription>
                          {search
                            ? `Ningún estadio coincide con "${search}".`
                            : 'Creá el primer estadio para poder asignarlo a un partido.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      {!search && (
                        <EmptyContent>
                          <Button onClick={openCreate} size="sm">
                            <Plus />
                            Nuevo estadio
                          </Button>
                        </EmptyContent>
                      )}
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(estadio => (
                  <TableRow key={estadio.idEstadio}>
                    <TableCell className="font-medium">{estadio.nombre}</TableCell>
                    <TableCell className="text-muted-foreground">{estadio.direccion || '—'}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${estadio.nombre}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(estadio)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => setToDelete(estadio)}>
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
          {filtered.length} estadio{filtered.length !== 1 ? 's' : ''}
          {search && ` (de ${estadios.length})`}
        </p>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar estadio' : 'Nuevo estadio'}</DialogTitle>
            <DialogDescription>
              {editing
                ? `Modificá los datos de "${editing.nombre}".`
                : 'Completá los datos del nuevo estadio.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                value={form.nombre}
                onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej: Polideportivo Municipal"
                maxLength={120}
                autoFocus
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="direccion">Dirección (opcional)</Label>
              <Input
                id="direccion"
                value={form.direccion}
                onChange={e => setForm(f => ({ ...f, direccion: e.target.value }))}
                placeholder="Ej: Av. Siempreviva 742"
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
                {editing ? 'Guardar cambios' : 'Crear estadio'}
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
              Esta acción no se puede deshacer. Si el estadio tiene partidos asociados, el sistema lo va a impedir.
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
