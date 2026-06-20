import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Routes, Route } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { Clasificacion } from '@/pages/Clasificacion'
import { Partidos } from '@/pages/Partidos'
import { Equipos } from '@/pages/Equipos'
import { EquipoDetalle } from '@/pages/EquipoDetalle'

export default function App() {
  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/clasificacion" element={<Clasificacion />} />
          <Route path="/partidos" element={<Partidos />} />
          <Route path="/equipos" element={<Equipos />} />
          <Route path="/equipos/:id" element={<EquipoDetalle />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
