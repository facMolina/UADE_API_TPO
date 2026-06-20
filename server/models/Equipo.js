const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Equipo = sequelize.define('Equipo', {
  idEquipo: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  entrenador: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'equipos',
  timestamps: true,
});

module.exports = Equipo;
