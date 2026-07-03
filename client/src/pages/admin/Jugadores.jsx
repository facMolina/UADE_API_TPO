import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { User, Plus, Pencil, Trash2, MoreHorizontal, Search, Loader2, Trophy, X } from 'lucide-react'
import { getJugadores, createJugador, updateJugador, deleteJugador } from '@/lib/api'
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

const POSICIONES = ['Base', 'Escolta', 'Alero', 'Ala-Pívot', 'Pívot']

const EMPTY_FORM = { nombre: '', apellido: '', fechaNacimiento: '', altura: '', posicion: '' }

export function AdminJugadores() {
  useDocumentTitle('Jugadores | Admin')
  const [jugadores, setJugadores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [posicionFilter, setPosicionFilter] = useState('todas')
  const searchInputRef = useRef(null)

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
    getJugadores()
      .then(setJugadores)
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

  const openEdit = (jugador) => {
    setEditing(jugador)
    setForm({
      nombre: jugador.nombre,
      apellido: jugador.apellido,
      fechaNacimiento: jugador.fechaNacimiento || '',
      altura: jugador.altura != null ? String(jugador.altura) : '',
      posicion: jugador.posicion || '',
    })
    setFormError(null)
    setDialogOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nombre = form.nombre.trim()
    const apellido = form.apellido.trim()
    if (!nombre || !apellido) {
      setFormError('Completá nombre y apellido.')
      return
    }
    const data = {
      nombre,
      apellido,
      fechaNacimiento: form.fechaNacimiento || null,
      altura: form.altura ? Number(form.altura) : null,
      posicion: form.posicion || null,
    }
    setFormError(null)
    setSaving(true)
    try {
      if (editing) {
        const actualizado = await updateJugador(editing.idJugador, data)
        setJugadores(prev => prev.map(j => j.idJugador === editing.idJugador ? { ...j, ...actualizado } : j))
        toast.success(`Jugador "${data.nombre} ${data.apellido}" actualizado`)
      } else {
        const creado = await createJugador(data)
        setJugadores(prev => [...prev, creado])
        toast.success(`Jugador "${data.nombre} ${data.apellido}" creado`)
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
      await deleteJugador(toDelete.idJugador)
      setJugadores(prev => prev.filter(j => j.idJugador !== toDelete.idJugador))
      toast.success(`Jugador "${toDelete.nombre} ${toDelete.apellido}" eliminado`)
      setToDelete(null)
    } catch (err) {
      toast.error('No se pudo eliminar', { description: err.message })
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const filtered = jugadores.filter(j =>
    `${j.nombre} ${j.apellido}`.toLowerCase().includes(search.toLowerCase()) &&
    (posicionFilter === 'todas' || j.posicion === posicionFilter)
  )

  if (error) {
    return <ErrorMessage title="Error al cargar jugadores" message={error} onRetry={load} />
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Jugadores</h1>
          <p className="text-muted-foreground mt-1">Administrá los jugadores registrados.</p>
        </div>
        <Button onClick={openCreate} className="font-semibold">
          <Plus />
          Nuevo jugador
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            placeholder="Buscar por nombre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={posicionFilter} onValueChange={setPosicionFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Posición" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las posiciones</SelectItem>
            {POSICIONES.map(p => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="py-0 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Jugador</TableHead>
                <TableHead>Posición</TableHead>
                <TableHead className="text-center">Edad</TableHead>
                <TableHead className="text-center">Altura</TableHead>
                <TableHead className="text-center">Torneos jugados</TableHead>
                <TableHead className="text-center">Torneos ganados</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-full" />
                        <Skeleton className="h-4 w-36" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="size-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="p-0">
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><User /></EmptyMedia>
                        <EmptyTitle>{search || posicionFilter !== 'todas' ? 'Sin resultados' : 'No hay jugadores'}</EmptyTitle>
                        <EmptyDescription>
                          {search || posicionFilter !== 'todas'
                            ? 'Ningún jugador coincide con los filtros aplicados.'
                            : 'Registrá jugadores para poder armar los planteles.'}
                        </EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent>
                        {search || posicionFilter !== 'todas' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => { setSearch(''); setPosicionFilter('todas'); searchInputRef.current?.focus() }}
                          >
                            <X />
                            Limpiar filtros
                          </Button>
                        ) : (
                          <Button onClick={openCreate} size="sm">
                            <Plus />
                            Nuevo jugador
                          </Button>
                        )}
                      </EmptyContent>
                    </Empty>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(jugador => (
                  <TableRow key={jugador.idJugador}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#3f3f46] bg-[#27272a] text-xs font-bold text-[#a1a1aa] shadow-sm">
                          {jugador.nombre.charAt(0)}{jugador.apellido.charAt(0)}
                        </div>
                        <span className="font-medium">{jugador.nombre} {jugador.apellido}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {jugador.posicion
                        ? <Badge variant="secondary">{jugador.posicion}</Badge>
                        : <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground tabular-nums">
                      {jugador.edad ?? '—'}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground tabular-nums">
                      {jugador.altura ? `${jugador.altura} cm` : '—'}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground tabular-nums">
                      {jugador.torneosJugados ?? 0}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      <span className={`inline-flex items-center gap-1 ${jugador.torneosGanados > 0 ? 'text-[#ffb599] font-semibold' : 'text-muted-foreground'}`}>
                        {jugador.torneosGanados > 0 && <Trophy className="size-3.5" />}
                        {jugador.torneosGanados ?? 0}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${jugador.nombre} ${jugador.apellido}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(jugador)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => setToDelete(jugador)}>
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
          {filtered.length} jugador{filtered.length !== 1 ? 'es' : ''}
          {(search || posicionFilter !== 'todas') && ` (de ${jugadores.length})`}
        </p>
      )}

      {/* Modal crear/editar */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar jugador' : 'Nuevo jugador'}</DialogTitle>
            <DialogDescription>
              {editing
                ? `Modificá los datos de ${editing.nombre} ${editing.apellido}.`
                : 'Completá los datos del nuevo jugador.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre</Label>
                <Input
                  id="nombre"
                  value={form.nombre}
                  onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                  placeholder="Ej: Facundo"
                  maxLength={255}
                  autoFocus
                  disabled={saving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="apellido">Apellido</Label>
                <Input
                  id="apellido"
                  value={form.apellido}
                  onChange={e => setForm(f => ({ ...f, apellido: e.target.value }))}
                  placeholder="Ej: Campazzo"
                  maxLength={255}
                  disabled={saving}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fechaNacimiento">Fecha de nacimiento</Label>
                <Input
                  id="fechaNacimiento"
                  type="date"
                  value={form.fechaNacimiento}
                  onChange={e => setForm(f => ({ ...f, fechaNacimiento: e.target.value }))}
                  disabled={saving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="altura">Altura (cm)</Label>
                <Input
                  id="altura"
                  type="number"
                  min={50}
                  max={260}
                  value={form.altura}
                  onChange={e => setForm(f => ({ ...f, altura: e.target.value }))}
                  placeholder="Ej: 188"
                  disabled={saving}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="posicion">Posición</Label>
              <Select
                value={form.posicion}
                onValueChange={v => setForm(f => ({ ...f, posicion: v }))}
                disabled={saving}
              >
                <SelectTrigger className="w-full" id="posicion">
                  <SelectValue placeholder="Elegí una posición" />
                </SelectTrigger>
                <SelectContent>
                  {POSICIONES.map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                {editing ? 'Guardar cambios' : 'Crear jugador'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmación eliminar */}
      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar a "{toDelete?.nombre} {toDelete?.apellido}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Si el jugador está en el plantel de una liga,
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
    </div>
  )
}
