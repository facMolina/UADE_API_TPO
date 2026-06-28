const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Partido = sequelize.define('Partido', {
  idPartido: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  idLiga: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'ligas',
      key: 'idLiga',
    },
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  hora: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  idEstadio: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'estadios',
      key: 'idEstadio',
    },
  },
  puntosLocal: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  puntosVisitante: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  idLocal: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'equipos',
      key: 'idEquipo',
    },
  },
  idVisitante: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'equipos',
      key: 'idEquipo',
    },
  },
  // Fase del torneo: 'liga' (fase regular todos contra todos) o playoff.
  fase: {
    type: DataTypes.ENUM('liga', 'cuartos', 'semifinal', 'final'),
    allowNull: false,
    defaultValue: 'liga',
  },
  // Posición en la llave de playoff: ordena los partidos de una ronda para
  // emparejar correctamente los ganadores en la ronda siguiente. null en fase de liga.
  ordenLlave: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'partidos',
  timestamps: true,
});

module.exports = Partido;
