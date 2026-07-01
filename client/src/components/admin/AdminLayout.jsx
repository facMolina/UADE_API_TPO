import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Trophy,
  Users,
  User,
  CircleDot,
  LogOut,
  ExternalLink,
  ChevronsUpDown,
  CalendarRange,
  Tags,
  Building2,
} from 'lucide-react'
import { useAuth } from '@/lib/auth'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Ligas', path: '/admin/ligas', icon: Trophy },
  { label: 'Equipos', path: '/admin/equipos', icon: Users },
  { label: 'Jugadores', path: '/admin/jugadores', icon: User },
  { label: 'Partidos', path: '/admin/partidos', icon: CircleDot },
  { label: 'Temporadas', path: '/admin/temporadas', icon: CalendarRange },
  { label: 'Categorías', path: '/admin/categorias', icon: Tags },
  { label: 'Estadios', path: '/admin/estadios', icon: Building2 },
]

export function AdminLayout() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const username = auth?.usuario?.nombre ?? auth?.usuario?.usuario ?? 'Admin'

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const isActive = (item) =>
    item.end
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path)

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary">
              <CircleDot className="size-5 text-primary-foreground" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight">Liga de Básquet</p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Administración
              </p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Gestión</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.map((item) => (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={isActive(item)}>
                      <NavLink to={item.path} end={item.end}>
                        <item.icon />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/">
                  <ExternalLink />
                  <span>Ver sitio público</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <span className="text-sm font-semibold tracking-tight">Panel de control</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent transition-colors">
                <Avatar className="size-7">
                  <AvatarFallback className="bg-secondary text-xs font-bold uppercase text-[#ffb599]">
                    {username.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block font-medium text-muted-foreground">{username}</span>
                <ChevronsUpDown className="size-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Sesión de administrador</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                <LogOut />
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
