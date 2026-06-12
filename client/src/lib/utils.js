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

export function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}
