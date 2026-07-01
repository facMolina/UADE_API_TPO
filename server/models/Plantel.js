const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Tabla intermedia Liga <-> Jugador (con el equipo al que pertenece en esa liga).
// PK compuesta (idLiga, idJugador) — un jugador no puede estar en dos equipos
// dentro de la misma liga. idEquipo indica cuál es su equipo en esa temporada.
const Plantel = sequelize.define('Plantel', {
  idLiga: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'ligas',
      key: 'idLiga',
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
  idEquipo: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'equipos',
      key: 'idEquipo',
    },
  },
  numero: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'plantel',
  timestamps: false,
});

module.exports = Plantel;
