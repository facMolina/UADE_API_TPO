import { cn, formatDate } from '@/lib/utils'
import { NavLink } from 'react-router-dom'

const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Clasificación', path: '/clasificacion' },
  { label: 'Partidos', path: '/partidos' },
  { label: 'Equipos', path: '/equipos' },
  { label: 'Jugadores', path: '/jugadores' }
]

export function Navbar() {
  return (
    <nav className="backdrop-blur-md bg-[#09090b]/80 border-b border-[#27272a] flex items-center justify-between sticky top-0 z-50 px-4 md:px-8 py-4">
      <div className="flex gap-2 sm:gap-6 items-center overflow-x-auto no-scrollbar w-full md:w-auto">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) => cn(
              'px-3 py-2 rounded-[8px] text-sm transition-colors whitespace-nowrap',
              isActive
                ? 'font-semibold text-[#ffb599] bg-[#ffb599]/10'
                : 'font-medium text-[#a1a1aa] hover:text-[#fafafa] hover:bg-[#27272a]/50'
            )}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      <div className="hidden md:block text-sm text-[#71717a] font-medium capitalize shrink-0 ml-4">
        {formatDate()}
      </div>
    </nav>
  )
}
