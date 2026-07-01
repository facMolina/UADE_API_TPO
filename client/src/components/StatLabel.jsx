import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'

// Abreviatura de estadística (PTS, REB, ...) con tooltip explicativo. Requiere un
// <TooltipProvider> ancestro (montado en App). Se usa en los headers de las tablas
// de stats: modal de resultado (admin/Partidos), perfil (JugadorDetalle) y box
// score (PartidoDetalle).
export function StatLabel({ label, description }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="cursor-help border-b border-dotted border-current/40">{label}</span>
      </TooltipTrigger>
      <TooltipContent>{description}</TooltipContent>
    </Tooltip>
  )
}
