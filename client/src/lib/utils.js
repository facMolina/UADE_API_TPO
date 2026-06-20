import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { useEffect } from 'react'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = `${title} | Liga de Básquet`
  }, [title])
}

// fecha "YYYY-MM-DD" → "15 jun 2026" (sin desfase de zona horaria)
export function formatFecha(fecha) {
  if (!fecha) return ''
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${fecha}T00:00:00`))
}

// hora "HH:MM" o "HH:MM:SS" → "HH:MM"
export function formatHora(hora) {
  return hora ? hora.slice(0, 5) : ''
}

export function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}
