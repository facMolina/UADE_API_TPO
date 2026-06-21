import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, User, CircleDot, CalendarClock, Trophy, ArrowRight } from 'lucide-react'
import { getEquipos, getJugadores, getPartidos, getLigaActiva, getClasificacion } from '@/lib/api'
import { useDocumentTitle, formatFecha, formatHora } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ErrorMessage } from '@/components/ui/error-message'
import { OnboardingCard } from '@/components/admin/OnboardingCard'

const STATS = [
  { key: 'equipos', label: 'Equipos', icon: Users },
  { key: 'jugadores', label: 'Jugadores', icon: User },
  { key: 'jugados', label: 'Partidos jugados', icon: CircleDot },
  { key: 'pendientes', label: 'Partidos pendientes', icon: CalendarClock, accent: true },
]

export function AdminDashboard() {
  useDocumentTitle('Dashboard | Admin')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([
      getEquipos().catch(() => []),
      getJugadores().catch(() => []),
      getPartidos().catch(() => []),
      getLigaActiva().catch(() => null)
    ])
      .then(async ([equipos, jugadores, partidos, ligaActiva]) => {
        const clasificacion = ligaActiva
          ? await getClasificacion(ligaActiva.idLiga).catch(() => null)
          : null
        const pendientes = partidos.filter(p => p.puntosLocal === null)
        setData({
          equipos: equipos.length,
          jugadores: jugadores.length,
          jugados: partidos.length - pendientes.length,
          pendientes: pendientes.length,
          proximos: pendientes.slice(0, 5),
          ligaActiva,
          tabla: clasificacion?.tabla?.slice(0, 5) ?? [],
        })
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  if (error) {
    return <ErrorMessage title="Error al cargar el dashboard" message={error} onRetry={load} />
  }

  if (data?.equipos === 0 && data?.jugadores === 0 && !data?.ligaActiva) {
    return <OnboardingCard />
  }


  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Resumen general de la liga{data?.ligaActiva ? `: ${data.ligaActiva.nombre} · ${data.ligaActiva.temporada}` : '.'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(({ key, label, icon: Icon, accent }) => (
          <Card key={key}>
            <CardHeader>
              <CardDescription className="uppercase text-xs font-semibold tracking-wider">{label}</CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                {loading ? <Skeleton className="h-9 w-12" /> : (
                  <span className={accent ? 'text-orange-400' : ''}>{data[key]}</span>
                )}
              </CardTitle>
              <CardAction>
                <Icon className="size-5 text-muted-foreground" />
              </CardAction>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Clasificación top 5 */}
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="size-4 text-orange-400" />
              Clasificación
            </CardTitle>
            <CardDescription>
              {data?.ligaActiva ? `Top 5 de ${data.ligaActiva.nombre}` : 'Sin liga activa'}
            </CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/ligas">
                  Gestionar ligas
                  <ArrowRight />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">Pos</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead className="text-center">PJ</TableHead>
                  <TableHead className="text-center">G</TableHead>
                  <TableHead className="text-center">P</TableHead>
                  <TableHead className="text-center">PTS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-5 mx-auto rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-5 mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-5 mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-5 mx-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : data.tabla.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No hay equipos en la clasificación.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.tabla.map((team, i) => (
                    <TableRow key={team.idEquipo}>
                      <TableCell className="text-center">
                        <span className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>
                          {i + 1}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">{team.nombre}</TableCell>
                      <TableCell className="text-center text-muted-foreground">{team.PJ}</TableCell>
                      <TableCell className="text-center text-emerald-400">{team.PG}</TableCell>
                      <TableCell className="text-center text-red-400">{team.PP}</TableCell>
                      <TableCell className="text-center font-bold text-orange-400">{team.puntosTotales}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Próximos partidos */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="size-4 text-orange-400" />
              Próximos partidos
            </CardTitle>
            <CardDescription>Pendientes de jugarse</CardDescription>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/partidos">
                  Ver todos
                  <ArrowRight />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-lg border p-3 space-y-2">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))
            ) : data.proximos.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No hay partidos pendientes.
              </p>
            ) : (
              data.proximos.map(p => (
                <div key={p.idPartido} className="rounded-lg border p-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-medium text-orange-400 whitespace-nowrap">
                      {formatFecha(p.fecha)} · {formatHora(p.hora)}
                    </span>
                    <Badge variant="outline" className="text-[10px] max-w-[45%]">
                      <span className="truncate">{p.Liga?.nombre ?? 'Sin liga'}</span>
                    </Badge>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm font-medium min-w-0">
                    <span className="truncate">{p.equipoLocal?.nombre}</span>
                    <span className="text-muted-foreground text-xs shrink-0">vs</span>
                    <span className="truncate">{p.equipoVisitante?.nombre}</span>
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
