const FOOTER_LINKS = ['Terms of Service', 'Privacy Policy', 'Technical Support']

export function Footer() {
  return (
    <footer className="bg-[#170b07] border-t border-[#27272a] py-8">
      <div className="max-w-[1280px] mx-auto px-8 flex items-center justify-between flex-wrap gap-4">
        <span className="font-semibold text-[#ffb599] text-xs tracking-[1.2px] uppercase">
          © 2024 HOOPSADMIN LEAGUE MANAGEMENT. PROFESSIONAL DASHBOARD.
        </span>
        <nav className="flex gap-6">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-[#71717a] text-sm hover:text-[#fafafa] transition-colors"
            >
              {link}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
