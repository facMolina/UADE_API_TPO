import { Routes, Route, Outlet } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { AccessibilityToggle } from '@/components/AccessibilityToggle'
import { Home } from '@/pages/Home'
import { Clasificacion } from '@/pages/Clasificacion'
import { Partidos } from '@/pages/Partidos'
import { PartidoDetalle } from '@/pages/PartidoDetalle'
import { Equipos } from '@/pages/Equipos'
import { EquipoDetalle } from '@/pages/EquipoDetalle'
import { Jugadores } from '@/pages/Jugadores'
import { JugadorDetalle } from '@/pages/JugadorDetalle'
import { Login } from '@/pages/Login'
import { AuthProvider } from '@/lib/auth'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { RequireAuth } from '@/components/admin/RequireAuth'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { AdminDashboard } from '@/pages/admin/Dashboard'
import { AdminLigas } from '@/pages/admin/Ligas'
import { AdminLigaDetalle } from '@/pages/admin/LigaDetalle'
import { AdminEquipos } from '@/pages/admin/Equipos'
import { AdminJugadores } from '@/pages/admin/Jugadores'
import { AdminPartidos } from '@/pages/admin/Partidos'
import { AdminTemporadas } from '@/pages/admin/Temporadas'
import { AdminCategorias } from '@/pages/admin/Categorias'
import { AdminEstadios } from '@/pages/admin/Estadios'

function PublicLayout() {
  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AccessibilityToggle />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <TooltipProvider delayDuration={150}>
        <Toaster position="bottom-right" richColors closeButton />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/clasificacion" element={<Clasificacion />} />
            <Route path="/partidos" element={<Partidos />} />
            <Route path="/partidos/:id" element={<PartidoDetalle />} />
            <Route path="/equipos" element={<Equipos />} />
            <Route path="/equipos/:id" element={<EquipoDetalle />} />
            <Route path="/jugadores" element={<Jugadores />} />
            <Route path="/jugadores/:id" element={<JugadorDetalle />} />
          </Route>

          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="ligas" element={<AdminLigas />} />
            <Route path="ligas/:id" element={<AdminLigaDetalle />} />
            <Route path="equipos" element={<AdminEquipos />} />
            <Route path="jugadores" element={<AdminJugadores />} />
            <Route path="partidos" element={<AdminPartidos />} />
            <Route path="temporadas" element={<AdminTemporadas />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="estadios" element={<AdminEstadios />} />
          </Route>
        </Routes>
      </TooltipProvider>
    </AuthProvider>
  )
}
