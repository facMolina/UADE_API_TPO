const Liga = require('./Liga');
const Usuario = require('./Usuario');
const Equipo = require('./Equipo');
const Jugador = require('./Jugador');
const Partido = require('./Partido');
const Participacion = require('./Participacion');
const Plantel = require('./Plantel');
const Temporada = require('./Temporada');
const Categoria = require('./Categoria');
const Estadio = require('./Estadio');
const EstadisticaJugadorPartido = require('./EstadisticaJugadorPartido');

// ---------------------------------------------------------------------------
// Relaciones
// ---------------------------------------------------------------------------

// Liga 1:N Participacion (ON DELETE CASCADE — borrar liga borra sus stats)
Liga.hasMany(Participacion, { foreignKey: 'idLiga', onDelete: 'CASCADE' });
Participacion.belongsTo(Liga, { foreignKey: 'idLiga' });

// Equipo 1:N Participacion (ON DELETE RESTRICT — no se puede borrar un equipo inscripto)
Equipo.hasMany(Participacion, { foreignKey: 'idEquipo', onDelete: 'RESTRICT' });
Participacion.belongsTo(Equipo, { foreignKey: 'idEquipo' });

// Liga 1:N Plantel (ON DELETE CASCADE — borrar liga borra sus planteles)
Liga.hasMany(Plantel, { foreignKey: 'idLiga', onDelete: 'CASCADE' });
Plantel.belongsTo(Liga, { foreignKey: 'idLiga' });

// Equipo 1:N Plantel (ON DELETE RESTRICT — no borrar equipo con jugadores en plantel)
Equipo.hasMany(Plantel, { foreignKey: 'idEquipo', onDelete: 'RESTRICT' });
Plantel.belongsTo(Equipo, { foreignKey: 'idEquipo' });

// Jugador 1:N Plantel (ON DELETE RESTRICT — no borrar jugador inscripto en liga)
Jugador.hasMany(Plantel, { foreignKey: 'idJugador', onDelete: 'RESTRICT' });
Plantel.belongsTo(Jugador, { foreignKey: 'idJugador' });

// Liga 1:N Partido (ON DELETE RESTRICT — no se puede borrar una liga con partidos)
Liga.hasMany(Partido, { foreignKey: 'idLiga', onDelete: 'RESTRICT' });
Partido.belongsTo(Liga, { foreignKey: 'idLiga' });

// Equipo 1:N Partido como Local (ON DELETE RESTRICT)
Equipo.hasMany(Partido, { foreignKey: 'idLocal', as: 'partidosLocal', onDelete: 'RESTRICT' });
Partido.belongsTo(Equipo, { foreignKey: 'idLocal', as: 'equipoLocal' });

// Equipo 1:N Partido como Visitante (ON DELETE RESTRICT)
Equipo.hasMany(Partido, { foreignKey: 'idVisitante', as: 'partidosVisitante', onDelete: 'RESTRICT' });
Partido.belongsTo(Equipo, { foreignKey: 'idVisitante', as: 'equipoVisitante' });

// Estadio 1:N Partido (ON DELETE RESTRICT — no se puede borrar un estadio con partidos)
Estadio.hasMany(Partido, { foreignKey: 'idEstadio', onDelete: 'RESTRICT' });
Partido.belongsTo(Estadio, { foreignKey: 'idEstadio' });

// Temporada 1:N Liga (ON DELETE RESTRICT — no se puede borrar una temporada con ligas)
Temporada.hasMany(Liga, { foreignKey: 'idTemporada', onDelete: 'RESTRICT' });
Liga.belongsTo(Temporada, { foreignKey: 'idTemporada' });

// Categoria 1:N Liga (ON DELETE RESTRICT — no se puede borrar una categoria con ligas)
// alias explícito: el default de Sequelize singulariza "Categoria" -> "Categorium" (regla latina -ia/-ium)
Categoria.hasMany(Liga, { foreignKey: 'idCategoria', as: 'ligas', onDelete: 'RESTRICT' });
Liga.belongsTo(Categoria, { foreignKey: 'idCategoria', as: 'Categoria' });

// Partido 1:N EstadisticaJugadorPartido (ON DELETE CASCADE — borrar partido borra sus stats)
Partido.hasMany(EstadisticaJugadorPartido, { foreignKey: 'idPartido', onDelete: 'CASCADE' });
EstadisticaJugadorPartido.belongsTo(Partido, { foreignKey: 'idPartido' });

// Jugador 1:N EstadisticaJugadorPartido (ON DELETE RESTRICT — no borrar jugador con stats)
Jugador.hasMany(EstadisticaJugadorPartido, { foreignKey: 'idJugador', onDelete: 'RESTRICT' });
EstadisticaJugadorPartido.belongsTo(Jugador, { foreignKey: 'idJugador' });

// Estadio 1:N Partido (ON DELETE RESTRICT — no se puede borrar un estadio con partidos)
Estadio.hasMany(Partido, { foreignKey: 'idEstadio', onDelete: 'RESTRICT' });
Partido.belongsTo(Estadio, { foreignKey: 'idEstadio' });

module.exports = {
  Liga,
  Usuario,
  Equipo,
  Jugador,
  Partido,
  Participacion,
  Plantel,
  Temporada,
  Categoria,
  Estadio,
  EstadisticaJugadorPartido,
};
