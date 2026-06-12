import { Button } from '@/components/ui/button'

// Figma asset — valid for 7 days from generation. Replace with a local asset for production.
const HERO_IMAGE = 'https://www.figma.com/api/mcp/asset/b87670ad-6944-4018-ba23-39696b5ee833'

export function HeroSection() {
  return (
    <section className="relative flex items-center justify-center overflow-hidden" style={{ paddingTop: '228px', paddingBottom: '228px' }}>
      {/* Background layers */}
      <div className="absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[#09090b]" />
        <div className="absolute inset-0 overflow-hidden">
          <img
            alt=""
            className="absolute left-0 w-full max-w-none"
            style={{ top: '-39%', height: '179%' }}
            src={HERO_IMAGE}
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(90deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.2) 100%), linear-gradient(180deg, rgba(9,9,11,0) 0%, rgba(9,9,11,0.8) 50%, rgb(9,9,11) 100%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-8 items-center max-w-[896px] px-4 text-center">
        {/* Badge */}
        <div className="backdrop-blur-[2px] bg-[rgba(23,11,7,0.5)] border border-[#27272a] flex gap-2 items-center px-[13px] py-[5px] rounded-[12px]">
          <div className="bg-[#ffb599] rounded-full size-2 shrink-0" />
          <span className="font-semibold text-[#71717a] text-xs tracking-[1.2px] uppercase">
            TEMPORADA OFICIAL
          </span>
        </div>

        {/* Title */}
        <h1 className="font-bold text-[#fafafa] text-5xl md:text-[48px] tracking-[-1.92px] leading-[1.1] m-0">
          Liga Nacional 2026
        </h1>

        {/* Description */}
        <p className="text-[#71717a] text-base leading-[1.5] max-w-[672px] m-0">
          La máxima competición de baloncesto. Sigue cada partido, analiza las estadísticas y vive
          la intensidad de la liga más competitiva.
        </p>

        {/* CTA buttons */}
        <div className="flex gap-4 items-center flex-wrap justify-center">
          <Button variant="primary">Ver Clasificación</Button>
          <Button variant="outline">Próximos Partidos</Button>
        </div>
      </div>
    </section>
  )
}
