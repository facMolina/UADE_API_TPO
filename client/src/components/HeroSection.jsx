import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const HERO_IMAGE = 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=2090&auto=format&fit=crop'

export function HeroSection({ diasRestantesCierre } = {}) {
  return (
    <section className="relative flex items-center justify-center overflow-hidden py-24 md:py-32 lg:py-48 min-h-[80vh]">
      {/* Background layers */}
      <div className="absolute inset-0 bg-[#09090b]" aria-hidden>
        <img
          alt="Basketball match"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
          src={HERO_IMAGE}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/50 via-transparent to-[#09090b]/50" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-8 items-center max-w-[896px] px-4 md:px-8 text-center animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out">
        {/* Badge */}
        <div className="backdrop-blur-md bg-black/40 border border-[#ffb599]/30 flex gap-3 items-center px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(255,181,153,0.15)] transition-transform hover:scale-105 cursor-default">
          <div className="bg-[#ffb599] rounded-full size-2 shrink-0 animate-pulse" />
          <span className="font-semibold text-[#fafafa] text-xs tracking-widest uppercase">
            TEMPORADA OFICIAL
          </span>
        </div>

        {/* Countdown hacia el cierre de la fase de liga (solo si hay dato) */}
        {diasRestantesCierre != null && (
          <div className="backdrop-blur-md bg-[#ffb599]/10 border border-[#ffb599]/20 flex gap-2 items-center px-4 py-1.5 rounded-full">
            <span className="font-semibold text-[#ffb599] text-xs tracking-wide uppercase">
              {diasRestantesCierre === 0
                ? 'Cierra hoy'
                : `Cierra en ${diasRestantesCierre} día${diasRestantesCierre === 1 ? '' : 's'}`}
            </span>
          </div>
        )}

        {/* Title */}
        <h1 className="font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-[#a1a1aa] text-5xl md:text-6xl lg:text-7xl tracking-tighter leading-tight m-0 drop-shadow-sm">
          Liga de <span className="text-[#ffb599] bg-none bg-clip-border text-transparent bg-gradient-to-br from-[#ffb599] to-[#ea580c]">Básquet</span>
        </h1>

        {/* Description */}
        <p className="text-[#a1a1aa] text-lg md:text-xl leading-relaxed max-w-[672px] m-0 font-light">
          La máxima competición de baloncesto. Sigue cada partido, analiza las estadísticas y vive
          la intensidad de la liga más competitiva.
        </p>

        {/* CTA buttons */}
        <div className="flex gap-4 items-center flex-col sm:flex-row justify-center mt-4">
          <Button asChild className="w-full sm:w-auto text-lg px-8 py-6 rounded-full font-semibold shadow-[0_0_20px_rgba(255,181,153,0.3)] hover:shadow-[0_0_30px_rgba(255,181,153,0.5)] transition-all">
            <Link to="/clasificacion">Ver Clasificación</Link>
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto text-lg px-8 py-6 rounded-full bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-sm transition-all">
            <Link to="/partidos">Próximos Partidos</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
