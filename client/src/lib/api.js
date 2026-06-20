const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function fetchFromApi(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`)
  }
  return response.json()
}

export async function getLigas() {
  return fetchFromApi('/ligas')
}

export async function getLigaActiva() {
  try {
    return await fetchFromApi('/ligas/activa')
  } catch (err) {
    // Fallback: backend viejo sin endpoint /ligas/activa.
    if (err.message?.includes('404') || err.message?.includes('Not Found')) {
      const ligas = await getLigas()
      const activas = ligas.filter(l => l.estado === 'activa')
      return activas[0] || ligas[0] || null
    }
    throw err
  }
}

export async function getClasificacion(idLiga) {
  return fetchFromApi(`/clasificacion?idLiga=${idLiga}`)
}

export async function getPlantel(idLiga) {
  return fetchFromApi(`/ligas/${idLiga}/plantel`)
}

export async function getPartidos(filters = {}) {
  const queryParams = new URLSearchParams()
  if (filters.estado) queryParams.append('estado', filters.estado)
  if (filters.desde) queryParams.append('desde', filters.desde)
  if (filters.hasta) queryParams.append('hasta', filters.hasta)
  
  const query = queryParams.toString()
  const url = query ? `/partidos?${query}` : '/partidos'
  return fetchFromApi(url)
}

export async function getEquipos() {
  return fetchFromApi('/equipos')
}

export async function getEquipoById(id) {
  return fetchFromApi(`/equipos/${id}`)
}
