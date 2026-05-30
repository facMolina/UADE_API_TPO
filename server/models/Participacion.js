const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Tabla intermedia Liga <-> Equipo.
// PK compuesta (idLiga, idEquipo) — un equipo aparece una sola vez por liga.
// Almacena las estadísticas del equipo en esa temporada.
const Participacion = sequelize.define('Participacion', {
  idLiga: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'ligas',
      key: 'idLiga',
    },
  },
  idEquipo: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'equipos',
      key: 'idEquipo',
    },
  },
  partidosGanados: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  partidosEmpatados: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  partidosPerdidos: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  puntosFavor: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  puntosEnContra: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  partidosJugados: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  puntosTotales: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  diferenciaPuntos: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'participaciones',
  timestamps: false,
});

module.exports = Participacion;
