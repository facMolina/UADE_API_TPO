import { Link } from 'react-router-dom'

const FOOTER_LINKS = ['Términos de Servicio', 'Política de Privacidad', 'Soporte Técnico']

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-background border-t border-[#27272a] py-8">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <span className="font-semibold text-[#ffb599] text-xs tracking-[1.2px] uppercase text-center md:text-left">
          © {year} GESTIÓN DE LIGA DE BÁSQUET. PANEL PROFESIONAL.
        </span>
        <nav className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
          {FOOTER_LINKS.map((link) => (
            <span
              key={link}
              className="text-[#71717a] text-sm"
            >
              {link}
            </span>
          ))}
          <Link
            to="/login"
            className="text-[#71717a]/70 text-sm hover:text-[#ffb599] transition-colors"
          >
            Acceso administrador
          </Link>
        </nav>
      </div>
    </footer>
  )
}
