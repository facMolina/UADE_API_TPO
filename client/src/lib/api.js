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
//
// Trade-off de seguridad: el JWT se persiste en localStorage. Esto lo deja
// expuesto a XSS — cualquier script inyectado en la página puede leer el
// token. Las alternativas (cookies httpOnly + endpoint de refresh) son más
// seguras pero requieren cambios sustanciales en el backend.
// Para este TPO el riesgo es asumido. Documentar antes de pasar a prod real.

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

// Núcleo interno: hace la request, parsea la respuesta y traduce errores HTTP
// en ApiError. No conoce de auth (eso lo agrega quien lo invoca).
async function rawFetch(endpoint, options) {
  let response
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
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
    throw new ApiError(
      extractErrorMessage(data, `Error ${response.status}: ${response.statusText}`),
      response.status,
      data,
    )
  }
  return data
}

// fetchPublic — para endpoints que NO requieren auth (clasificación, listados
// públicos, etc.). No envía Authorization, no escucha auth:expired.
export async function fetchPublic(endpoint, options = {}) {
  return rawFetch(endpoint, options)
}

// fetchProtected — para endpoints que requieren JWT. Inyecta Authorization
// si hay token, y dispara auth:expired ante 401/403 para que la UI redirija.
export async function fetchProtected(endpoint, options = {}) {
  const auth = readStoredAuth()
  try {
    return await rawFetch(endpoint, {
      ...options,
      headers: {
        ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        ...options.headers,
      },
    })
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403) && auth?.token) {
      window.dispatchEvent(new CustomEvent('auth:expired'))
    }
    throw err
  }
}

// --- Auth ---

export async function login(usuario, password) {
  // El login no envía Authorization (todavía no hay token). fetchPublic alcanza.
  return fetchPublic('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usuario, password }),
  })
}

// --- Ligas ---

export async function getLigas(idCategoria) {
  const query = idCategoria ? `?idCategoria=${idCategoria}` : ''
  return fetchPublic(`/ligas${query}`)
}

export async function getLigaById(id) {
  return fetchPublic(`/ligas/${id}`)
}

export async function createLiga(data) {
  return fetchProtected('/ligas', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateLiga(id, data) {
  return fetchProtected(`/ligas/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteLiga(id) {
  return fetchProtected(`/ligas/${id}`, { method: 'DELETE' })
}

export async function clonarLiga(id, data) {
  return fetchProtected(`/ligas/${id}/clonar`, { method: 'POST', body: JSON.stringify(data) })
}

export async function finalizarLiga(id) {
  return fetchProtected(`/ligas/${id}/finalizar`, { method: 'POST' })
}

export async function generarFaseLiga(id, data) {
  return fetchProtected(`/ligas/${id}/fixture`, { method: 'POST', body: JSON.stringify(data) })
}

export async function generarPlayoffs(id, data) {
  return fetchProtected(`/ligas/${id}/playoffs`, { method: 'POST', body: JSON.stringify(data) })
}

export async function getLigaActiva() {
  try {
    return await fetchPublic('/ligas/activa')
  } catch (err) {
    // Fallback: backend viejo sin endpoint /ligas/activa.
    if (err.status === 404 || err.message?.includes('Not Found')) {
      const ligas = await getLigas()
      const activas = ligas.filter(l => l.estado === 'activa')
      return activas[0] || ligas[0] || null
    }
    throw err
  }
}

// --- Participaciones ---

export async function getParticipaciones(idLiga) {
  return fetchPublic(`/ligas/${idLiga}/participaciones`)
}

export async function inscribirEquipo(idLiga, idEquipo) {
  return fetchProtected(`/ligas/${idLiga}/participaciones`, {
    method: 'POST',
    body: JSON.stringify({ idEquipo }),
  })
}

export async function desinscribirEquipo(idLiga, idEquipo) {
  return fetchProtected(`/ligas/${idLiga}/participaciones/${idEquipo}`, { method: 'DELETE' })
}

// --- Plantel ---

export async function getPlantel(idLiga) {
  return fetchPublic(`/ligas/${idLiga}/plantel`)
}

export async function agregarAlPlantel(idLiga, idJugador, idEquipo, numero) {
  return fetchProtected(`/ligas/${idLiga}/plantel`, {
    method: 'POST',
    body: JSON.stringify({ idJugador, idEquipo, numero: numero ?? null }),
  })
}

export async function actualizarNumeroPlantel(idLiga, idJugador, numero) {
  return fetchProtected(`/ligas/${idLiga}/plantel/${idJugador}`, {
    method: 'PUT',
    body: JSON.stringify({ numero }),
  })
}

export async function quitarDelPlantel(idLiga, idJugador) {
  return fetchProtected(`/ligas/${idLiga}/plantel/${idJugador}`, { method: 'DELETE' })
}

// --- Clasificación ---

export async function getClasificacion(idLiga) {
  return fetchPublic(`/clasificacion?idLiga=${idLiga}`)
}

export async function getRankings(idLiga) {
  return fetchPublic(`/clasificacion/rankings?idLiga=${idLiga}`)
}

// --- Equipos ---

export async function getEquipos() {
  return fetchPublic('/equipos')
}

export async function getEquipoById(id) {
  return fetchPublic(`/equipos/${id}`)
}

export async function createEquipo(data) {
  return fetchProtected('/equipos', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateEquipo(id, data) {
  return fetchProtected(`/equipos/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteEquipo(id) {
  return fetchProtected(`/equipos/${id}`, { method: 'DELETE' })
}

// --- Jugadores ---

export async function getJugadores(filters = {}) {
  const queryParams = new URLSearchParams()
  if (filters.idCategoria) queryParams.append('idCategoria', filters.idCategoria)

  const query = queryParams.toString()
  const url = query ? `/jugadores?${query}` : '/jugadores'
  return fetchPublic(url)
}

export async function getJugadorById(id, filters = {}) {
  const queryParams = new URLSearchParams()
  if (filters.idTemporada) queryParams.append('idTemporada', filters.idTemporada)

  const query = queryParams.toString()
  const url = query ? `/jugadores/${id}?${query}` : `/jugadores/${id}`
  return fetchPublic(url)
}

export async function createJugador(data) {
  return fetchProtected('/jugadores', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateJugador(id, data) {
  return fetchProtected(`/jugadores/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteJugador(id) {
  return fetchProtected(`/jugadores/${id}`, { method: 'DELETE' })
}

// --- Partidos ---

export async function getPartidos(filters = {}) {
  const queryParams = new URLSearchParams()
  if (filters.estado) queryParams.append('estado', filters.estado)
  if (filters.desde) queryParams.append('desde', filters.desde)
  if (filters.hasta) queryParams.append('hasta', filters.hasta)
  if (filters.idLiga) queryParams.append('idLiga', filters.idLiga)

  const query = queryParams.toString()
  const url = query ? `/partidos?${query}` : '/partidos'
  return fetchPublic(url)
}

export async function getPartidoById(id) {
  return fetchPublic(`/partidos/${id}`)
}

export async function createPartido(data) {
  return fetchProtected('/partidos', { method: 'POST', body: JSON.stringify(data) })
}

export async function updatePartido(id, data) {
  return fetchProtected(`/partidos/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deletePartido(id) {
  return fetchProtected(`/partidos/${id}`, { method: 'DELETE' })
}

export async function cargarResultado(id, puntosLocal, puntosVisitante, estadisticas) {
  const body = { puntosLocal, puntosVisitante }
  if (estadisticas !== undefined) body.estadisticas = estadisticas
  return fetchProtected(`/partidos/${id}/resultado`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function revertirResultado(id) {
  return fetchProtected(`/partidos/${id}/resultado`, { method: 'DELETE' })
}

// --- Temporadas ---

export async function getTemporadas() {
  return fetchPublic('/temporadas')
}

export async function createTemporada(data) {
  return fetchProtected('/temporadas', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateTemporada(id, data) {
  return fetchProtected(`/temporadas/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteTemporada(id) {
  return fetchProtected(`/temporadas/${id}`, { method: 'DELETE' })
}

// --- Categorías ---

export async function getCategorias() {
  return fetchPublic('/categorias')
}

export async function createCategoria(data) {
  return fetchProtected('/categorias', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateCategoria(id, data) {
  return fetchProtected(`/categorias/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteCategoria(id) {
  return fetchProtected(`/categorias/${id}`, { method: 'DELETE' })
}

// --- Estadios ---

export async function getEstadios() {
  return fetchPublic('/estadios')
}

export async function createEstadio(data) {
  return fetchProtected('/estadios', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateEstadio(id, data) {
  return fetchProtected(`/estadios/${id}`, { method: 'PUT', body: JSON.stringify(data) })
}

export async function deleteEstadio(id) {
  return fetchProtected(`/estadios/${id}`, { method: 'DELETE' })
}
