import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'

const DIAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

// Calendario de un mes con los días de partido resaltados. `partidos` es un
// array de { idPartido, fecha: 'YYYY-MM-DD', label } ya armado por quien
// llama (label = texto del tooltip, ej. "vs Rival"). Muestra el mes del
// primer partido pendiente (o el mes actual si no hay ninguno); no tiene
// navegación entre meses, alcance acotado a "ver qué tan seguido juega
// este equipo".
export function MiniCalendar({ partidos }) {
  const porFecha = new Map()
  partidos.forEach(p => {
    const lista = porFecha.get(p.fecha) || []
    lista.push(p)
    porFecha.set(p.fecha, lista)
  })

  const primeraFecha = partidos.length > 0 ? partidos[0].fecha : new Date().toISOString().slice(0, 10)
  const [anio, mes] = primeraFecha.split('-').map(Number)

  const primerDiaSemana = new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay()
  const diasEnMes = new Date(Date.UTC(anio, mes, 0)).getUTCDate()

  const celdas = []
  for (let i = 0; i < primerDiaSemana; i++) celdas.push(null)
  for (let d = 1; d <= diasEnMes; d++) celdas.push(d)

  return (
    <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5 shadow-lg">
      <h3 className="font-bold text-[#fafafa] text-base mb-4">{MESES[mes - 1]} {anio}</h3>
      <div className="grid grid-cols-7 gap-1 text-center">
        {DIAS.map((d, i) => (
          <span key={i} className="text-[10px] font-semibold text-[#71717a] uppercase pb-1">{d}</span>
        ))}
        {celdas.map((dia, i) => {
          if (dia === null) return <span key={`vacio-${i}`} />
          const fecha = `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
          const partidosDelDia = porFecha.get(fecha)
          if (!partidosDelDia) {
            return (
              <span key={fecha} className="text-sm text-[#71717a] py-1.5">
                {dia}
              </span>
            )
          }
          return (
            <Tooltip key={fecha}>
              <TooltipTrigger asChild>
                <span className="text-sm font-bold text-[#09090b] bg-[#ffb599] rounded-full py-1.5 cursor-help">
                  {dia}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                {partidosDelDia.map(p => (
                  <div key={p.idPartido}>{p.label}</div>
                ))}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </div>
  )
}
