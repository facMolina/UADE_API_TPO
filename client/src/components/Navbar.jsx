import { cn } from '@/lib/utils'

const NAV_LINKS = ['Clasificacion', 'Partidos', 'Equipos']

export function Navbar({ activeLink = 'Clasificacion' }) {
  return (
    <nav className="backdrop-blur-[6px] bg-[rgba(9,9,11,0.8)] border-b border-[#27272a] flex items-center justify-center sticky top-0 z-50">
      <div className="flex gap-6 items-center px-8 py-4">
        {NAV_LINKS.map((link) => (
          <a
            key={link}
            href="#"
            className={cn(
              'px-3 py-2 rounded-[8px] text-sm transition-colors',
              link === activeLink
                ? 'font-semibold text-[#ffb599]'
                : 'font-normal text-[#71717a] hover:text-[#fafafa]'
            )}
          >
            {link}
          </a>
        ))}
      </div>
    </nav>
  )
}
