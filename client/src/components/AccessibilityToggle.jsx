import { useEffect, useState } from 'react'
import { Type } from 'lucide-react'
import { Button } from '@/components/ui/button'

const STORAGE_KEY = 'a11y_font_scale'
const SCALES = ['sm', 'md', 'lg']

// Botón flotante de accesibilidad (solo sitio público): agranda/achica el
// texto de toda la página escalando --font-size en :root (ver index.css),
// persistido en localStorage. Alcance acotado a tamaño de fuente.
function scaleInicial() {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved && SCALES.includes(saved) ? saved : 'md'
}

export function AccessibilityToggle() {
  const [scale, setScale] = useState(scaleInicial)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', scale)
    localStorage.setItem(STORAGE_KEY, scale)
  }, [scale])

  const idx = SCALES.indexOf(scale)
  const decrease = () => setScale(SCALES[Math.max(idx - 1, 0)])
  const increase = () => setScale(SCALES[Math.min(idx + 1, SCALES.length - 1)])
  const reset = () => setScale('md')

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-2 shadow-xl flex items-center gap-1.5">
          <span className="text-xs font-semibold text-[#a1a1aa] px-1.5">Tamaño de texto</span>
          <Button variant="outline" size="sm" onClick={decrease} disabled={idx === 0} aria-label="Achicar texto">A-</Button>
          <Button variant="outline" size="sm" onClick={reset} aria-label="Restablecer tamaño de texto">A</Button>
          <Button variant="outline" size="sm" onClick={increase} disabled={idx === SCALES.length - 1} aria-label="Agrandar texto">A+</Button>
        </div>
      )}
      <Button
        variant="outline"
        size="icon"
        className="rounded-full shadow-lg bg-[#18181b]"
        onClick={() => setOpen(o => !o)}
        aria-label="Opciones de accesibilidad"
        aria-expanded={open}
      >
        <Type />
      </Button>
    </div>
  )
}
