const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Estadio = sequelize.define('Estadio', {
  idEstadio: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  direccion: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'estadios',
  timestamps: true,
});

module.exports = Estadio;
