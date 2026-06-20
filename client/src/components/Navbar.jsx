import { cn, formatDate } from '@/lib/utils'
import { NavLink } from 'react-router-dom'

const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Clasificacion', path: '/clasificacion' },
  { label: 'Partidos', path: '/partidos' },
  { label: 'Equipos', path: '/equipos' }
]

export function Navbar() {
  return (
    <nav className="backdrop-blur-[6px] bg-[rgba(9,9,11,0.8)] border-b border-[#27272a] flex items-center justify-between sticky top-0 z-50 px-8 py-4">
      <div className="flex gap-6 items-center">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) => cn(
              'px-3 py-2 rounded-[8px] text-sm transition-colors',
              isActive
                ? 'font-semibold text-[#ffb599]'
                : 'font-normal text-[#71717a] hover:text-[#fafafa]'
            )}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      <div className="hidden md:block text-sm text-[#a1a1aa] capitalize">
        {formatDate()}
      </div>
    </nav>
  )
}
