import { MapPin } from 'lucide-react'

function TeamBadge({ initials, name, accent = false }) {
  return (
    <div className="flex flex-col gap-2 items-center">
      <div className="bg-[#362621] border border-[#27272a] flex items-center justify-center rounded-[12px] size-12 shrink-0">
        <span
          className={`font-semibold text-2xl tracking-[-0.48px] leading-8 ${
            accent ? 'text-[#ffb599]' : 'text-[#fafafa]'
          }`}
        >
          {initials}
        </span>
      </div>
      <span className="text-[#71717a] text-sm text-center">{name}</span>
    </div>
  )
}

export function MatchCard({ date, time, localTeam, visitorTeam, venue, onDetails }) {
  return (
    <div className="bg-[#18181b] border border-[#27272a] flex flex-col gap-4 p-6 rounded-[8px] relative shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.4)]">
      {/* Date + Time */}
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[#71717a] text-xs tracking-[1.2px] uppercase">
          {date}
        </span>
        <span
          className="font-medium text-[#71717a] text-sm"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {time}
        </span>
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between pt-2">
        <TeamBadge initials={localTeam.initials} name={localTeam.name} accent />
        <span className="font-semibold text-[#71717a] text-2xl tracking-[-0.48px] px-4">VS</span>
        <TeamBadge initials={visitorTeam.initials} name={visitorTeam.name} />
      </div>

      {/* Venue + Details */}
      <div className="border-t border-[#27272a] flex items-center justify-between pt-4 mt-2">
        <div className="flex items-center gap-1 text-[#71717a] text-sm">
          <MapPin size={14} className="shrink-0" />
          <span>{venue}</span>
        </div>
        <button
          onClick={onDetails}
          className="text-[#ffb599] text-sm hover:underline cursor-pointer bg-transparent border-0 p-0"
        >
          Detalles
        </button>
      </div>
    </div>
  )
}
