// Columnas de estadísticas por partido del jugador. Fuente única compartida por
// el modal de carga de resultado (admin/Partidos), la tabla acumulada del perfil
// (JugadorDetalle) y el box score del detalle de partido (PartidoDetalle).
// `description` alimenta los tooltips de las abreviaturas (PTS, REB, ...).
export const STAT_COLUMNS = [
  { key: 'puntos', label: 'PTS', description: 'Puntos anotados' },
  { key: 'rebotes', label: 'REB', description: 'Rebotes capturados' },
  { key: 'asistencias', label: 'AST', description: 'Asistencias realizadas' },
  { key: 'robos', label: 'ROB', description: 'Robos de balón' },
  { key: 'tapones', label: 'TAP', description: 'Tapones realizados' },
  { key: 'perdidas', label: 'PER', description: 'Pérdidas de balón' },
  { key: 'faltas', label: 'FAL', description: 'Faltas personales cometidas' },
]
