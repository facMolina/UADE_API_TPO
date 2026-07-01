import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

function TeamBadge({ id, initials, name, accent = false, score = null }) {
  const innerContent = (
    <>
      <div className={"flex items-center justify-center rounded-[12px] size-16 shrink-0 border transition-transform duration-300 " + (accent ? "bg-[#362621] border-[#ffb599]/30 shadow-[0_0_15px_rgba(255,181,153,0.1)]" : "bg-[#27272a]/50 border-[#3f3f46]")}>
        <span
          className={"font-bold text-3xl tracking-tight " + (accent ? "text-[#ffb599]" : "text-[#fafafa]")}
        >
          {initials}
        </span>
      </div>
      <span className="text-[#a1a1aa] text-xs text-center font-medium line-clamp-2 px-1">{name}</span>
      {score !== null && (
        <span className="text-2xl font-black text-[#fafafa] mt-1">{score}</span>
      )}
    </>
  )

  if (id != null) {
    return (
      <Link
        to={"/equipos/" + id}
        aria-label={"Ver detalle de " + name}
        className="flex flex-col gap-2 items-center w-24 hover:opacity-80 transition-opacity"
      >
        {innerContent}
      </Link>
    )
  }

  return (
    <div className="flex flex-col gap-2 items-center w-24">
      {innerContent}
    </div>
  )
}

const FASE_LABEL = { cuartos: 'Cuartos', semifinal: 'Semifinal', final: 'Final' }

export function MatchCard({ date, time, localTeam, visitorTeam, venue, homeScore, awayScore, isFinished, idPartido, fase }) {
  const wonLocal = isFinished && homeScore > awayScore;
  const wonVisitor = isFinished && awayScore > homeScore;
  const faseLabel = FASE_LABEL[fase];

  const card = (
    <div className="bg-[#18181b] border border-[#27272a] flex flex-col gap-5 p-6 rounded-[16px] relative shadow-lg hover:shadow-xl hover:border-[#3f3f46] hover:-translate-y-1 transition-all duration-300 group overflow-hidden h-full">
      {/* Background subtle glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#ffb599]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Date + Time */}
      <div className="flex items-center justify-between border-b border-[#27272a]/50 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#ffb599] shadow-[0_0_8px_rgba(255,181,153,0.6)]" />
          <span className="font-semibold text-[#a1a1aa] text-xs tracking-[1.5px] uppercase">
            {date}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {faseLabel && (
            <span className="font-bold text-[#ffb599] text-[10px] uppercase tracking-wider px-2 py-1 bg-[#ffb599]/10 border border-[#ffb599]/20 rounded-md">
              {faseLabel}
            </span>
          )}
          <span
            className="font-medium text-[#71717a] text-xs px-2 py-1 bg-[#27272a]/40 rounded-md"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {time}
          </span>
        </div>
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between pt-2">
        <TeamBadge id={localTeam.id} initials={localTeam.initials} name={localTeam.name} accent={wonLocal || !isFinished} />
        
        <div className="flex flex-col items-center justify-center px-2">
          {isFinished ? (
            <div className="flex items-center gap-3">
              <span className={`text-4xl font-black ${wonLocal ? 'text-[#ffb599]' : 'text-[#fafafa]'}`}>{homeScore}</span>
              <span className="text-[#71717a] text-xl font-light">-</span>
              <span className={`text-4xl font-black ${wonVisitor ? 'text-[#ffb599]' : 'text-[#fafafa]'}`}>{awayScore}</span>
            </div>
          ) : (
            <div className="flex items-center justify-center size-10 rounded-full bg-[#27272a]/40 border border-[#3f3f46]/50">
              <span className="font-bold text-[#71717a] text-sm tracking-widest">VS</span>
            </div>
          )}
        </div>

        <TeamBadge id={visitorTeam.id} initials={visitorTeam.initials} name={visitorTeam.name} accent={wonVisitor} />
      </div>

      {/* Venue */}
      <div className="flex items-center justify-center pt-2 mt-1">
        <div className="flex items-center gap-1.5 text-[#71717a] text-xs bg-[#27272a]/30 px-3 py-1.5 rounded-full">
          <MapPin size={12} className="shrink-0 text-[#a1a1aa]" />
          <span className="truncate max-w-[200px]">{venue}</span>
        </div>
      </div>
    </div>
  )

  if (idPartido) {
    return <Link to={`/partidos/${idPartido}`} className="block h-full">{card}</Link>
  }
  return card
}
