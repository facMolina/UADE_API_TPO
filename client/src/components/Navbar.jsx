import { useState } from 'react'
import { Menu } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import { NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'

const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Clasificación', path: '/clasificacion' },
  { label: 'Partidos', path: '/partidos' },
  { label: 'Equipos', path: '/equipos' },
  { label: 'Jugadores', path: '/jugadores' }
]

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="backdrop-blur-md bg-[#09090b]/80 border-b border-[#27272a] flex items-center justify-between sticky top-0 z-50 px-4 md:px-8 py-4">
      <div className="hidden md:flex gap-2 sm:gap-6 items-center">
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

      <Button
        variant="ghost"
        size="icon"
        className="md:hidden text-[#a1a1aa] hover:text-[#fafafa] hover:bg-[#27272a]/50"
        aria-label="Abrir menú de navegación"
        onClick={() => setOpen(true)}
      >
        <Menu />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="bg-[#09090b] border-[#27272a] w-3/4 sm:max-w-xs">
          <SheetHeader>
            <SheetTitle className="text-[#fafafa]">Menú</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) => cn(
                  'px-3 py-3 rounded-[8px] text-base transition-colors',
                  isActive
                    ? 'font-semibold text-[#ffb599] bg-[#ffb599]/10'
                    : 'font-medium text-[#a1a1aa] hover:text-[#fafafa] hover:bg-[#27272a]/50'
                )}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <div className="hidden md:block text-sm text-[#71717a] font-medium capitalize shrink-0 ml-4">
        {formatDate()}
      </div>
    </nav>
  )
}
