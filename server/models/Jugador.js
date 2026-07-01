const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Jugador = sequelize.define('Jugador', {
  idJugador: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  apellido: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  fechaNacimiento: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  altura: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  posicion: {
    type: DataTypes.ENUM('Base', 'Escolta', 'Alero', 'Ala-Pívot', 'Pívot'),
    allowNull: true,
  },
  torneosJugados: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  torneosGanados: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'jugadores',
  timestamps: true,
});

module.exports = Jugador;
