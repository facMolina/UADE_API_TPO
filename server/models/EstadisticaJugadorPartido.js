const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// PK compuesta (idPartido, idJugador) — una fila de stats por jugador por partido.
const EstadisticaJugadorPartido = sequelize.define('EstadisticaJugadorPartido', {
  idPartido: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'partidos',
      key: 'idPartido',
    },
  },
  idJugador: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'jugadores',
      key: 'idJugador',
    },
  },
  puntos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  rebotes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  asistencias: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  robos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  tapones: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  perdidas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  faltas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'estadisticas_partido',
  timestamps: false,
});

module.exports = EstadisticaJugadorPartido;
