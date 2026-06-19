const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const AUTH_STORAGE_KEY = 'liga_admin_auth'

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

// --- Sesión (token JWT) ---

export function readStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function storeAuth(auth) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
}

export function clearStoredAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback
  if (data.error) return data.error
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map(e => e.message).join('. ')
  }
  return fallback
}

export async function fetchFromApi(endpoint, options = {}) {
  const auth = readStoredAuth()
  let response
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Verificá que el backend esté corriendo.', 0, null)
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // respuesta sin body JSON
  }

  if (!response.ok) {
    // Token vencido o inválido en una ruta protegida: cerrar sesión
    if ((response.status === 401 || response.status === 403) && auth?.token && endpoint !== '/auth/login') {
      window.dispatchEvent(new CustomEvent('auth:expired'))
    }
    throw new ApiError(
      extractErrorMessage(data, `Error ${response.status}: ${response.statusText}`),
      response.status,
      data,
    )
  }

  return data
}

// --- Auth ---

export async function login(usuario, password) {
  return fetchFromApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usuario, password }),
  })
}

// --- Ligas ---

export async function getLigas() {
  return fetchFromApi('/ligas')
}

export async function getLigaById(id) {
  return fetchFromApi(`/ligas/${id}`)
}

export async function createLiga(data) {
  return fetchFromApi('/ligas', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateLiga(id, data) {
  return fetchFromApi(`/ligas/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteLiga(id) {
  return fetchFromApi(`/ligas/${id}`, { method: 'DELETE' })
}

export async function clonarLiga(id, data) {
  return fetchFromApi(`/ligas/${id}/clonar`, { method: 'POST', body: JSON.stringify(data) })
}

export async function finalizarLiga(id) {
  return fetchFromApi(`/ligas/${id}/finalizar`, { method: 'POST' })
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

// --- Participaciones ---

export async function getParticipaciones(idLiga) {
  return fetchFromApi(`/ligas/${idLiga}/participaciones`)
}

export async function inscribirEquipo(idLiga, idEquipo) {
  return fetchFromApi(`/ligas/${idLiga}/participaciones`, {
    method: 'POST',
    body: JSON.stringify({ idEquipo }),
  })
}

export async function desinscribirEquipo(idLiga, idEquipo) {
  return fetchFromApi(`/ligas/${idLiga}/participaciones/${idEquipo}`, { method: 'DELETE' })
}

// --- Plantel ---

export async function getPlantel(idLiga) {
  return fetchFromApi(`/ligas/${idLiga}/plantel`)
}

export async function agregarAlPlantel(idLiga, idJugador, idEquipo) {
  return fetchFromApi(`/ligas/${idLiga}/plantel`, {
    method: 'POST',
    body: JSON.stringify({ idJugador, idEquipo }),
  })
}

export async function quitarDelPlantel(idLiga, idJugador) {
  return fetchFromApi(`/ligas/${idLiga}/plantel/${idJugador}`, { method: 'DELETE' })
}

// --- Clasificación ---

export async function getClasificacion(idLiga) {
  return fetchFromApi(`/clasificacion?idLiga=${idLiga}`)
}

// --- Equipos ---

export async function getEquipos() {
  return fetchFromApi('/equipos')
}

export async function getEquipoById(id) {
  return fetchFromApi(`/equipos/${id}`)
}

export async function createEquipo(data) {
  return fetchFromApi('/equipos', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateEquipo(id, data) {
  return fetchFromApi(`/equipos/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteEquipo(id) {
  return fetchFromApi(`/equipos/${id}`, { method: 'DELETE' })
}

// --- Jugadores ---

export async function getJugadores() {
  return fetchFromApi('/jugadores')
}

export async function getJugadorById(id) {
  return fetchFromApi(`/jugadores/${id}`)
}

export async function createJugador(data) {
  return fetchFromApi('/jugadores', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateJugador(id, data) {
  return fetchFromApi(`/jugadores/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteJugador(id) {
  return fetchFromApi(`/jugadores/${id}`, { method: 'DELETE' })
}

// --- Partidos ---

export async function getPartidos(filters = {}) {
  const queryParams = new URLSearchParams()
  if (filters.estado) queryParams.append('estado', filters.estado)
  if (filters.desde) queryParams.append('desde', filters.desde)
  if (filters.hasta) queryParams.append('hasta', filters.hasta)

  const query = queryParams.toString()
  const url = query ? `/partidos?${query}` : '/partidos'
  return fetchFromApi(url)
}

export async function getPartidoById(id) {
  return fetchFromApi(`/partidos/${id}`)
}

export async function createPartido(data) {
  return fetchFromApi('/partidos', { method: 'POST', body: JSON.stringify(data) })
}

export async function updatePartido(id, data) {
  return fetchFromApi(`/partidos/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deletePartido(id) {
  return fetchFromApi(`/partidos/${id}`, { method: 'DELETE' })
}

export async function cargarResultado(id, puntosLocal, puntosVisitante) {
  return fetchFromApi(`/partidos/${id}/resultado`, {
    method: 'POST',
    body: JSON.stringify({ puntosLocal, puntosVisitante }),
  })
}
