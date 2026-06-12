const API_URL = 'http://localhost:3000/api'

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
  const ligas = await getLigas()
  const candidatas = ligas.filter(l => l.estado === 'activa')
  const pool = candidatas.length ? candidatas : ligas
  if (pool.length <= 1) return pool[0] || null
  // Varias ligas activas: elegir la que tenga equipos inscriptos.
  const conConteo = await Promise.all(pool.map(async l => {
    const part = await fetchFromApi(`/ligas/${l.idLiga}/participaciones`)
    return { liga: l, n: Array.isArray(part) ? part.length : 0 }
  }))
  conConteo.sort((a, b) => b.n - a.n)
  return conConteo[0].liga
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
