import { useEffect, useRef, useState } from 'react'

// Envuelve un contenedor con scroll horizontal oculto (no-scrollbar) y muestra
// un gradiente de "hay más contenido →" SOLO cuando realmente hay overflow y
// todavía no se llegó al final. Reemplaza el fade estático anterior (que se
// veía como un borde roto cuando no había nada que scrollear).
//
// `className` va al div interno que scrollea (incluí ahí overflow-x-auto
// no-scrollbar + estilos). `wrapperClassName` va al wrapper externo (sizing,
// ej. "w-full md:w-auto") para que el gradiente quede pegado al borde visible.
export function ScrollFade({ className = '', wrapperClassName = '', children }) {
  const ref = useRef(null)
  const [showFade, setShowFade] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const hasOverflow = el.scrollWidth > el.clientWidth + 1
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
      setShowFade(hasOverflow && !atEnd)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [children])

  return (
    <div className={`relative ${wrapperClassName} ${showFade ? 'scroll-fade-x' : ''}`.trim()}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </div>
  )
}
