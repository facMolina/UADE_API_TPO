const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Temporada = sequelize.define('Temporada', {
  idTemporada: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'temporadas',
  timestamps: true,
});

module.exports = Temporada;
