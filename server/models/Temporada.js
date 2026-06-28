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
  // Año de la temporada: clave numérica confiable para ordenar cronológicamente
  // (el nombre es texto libre, p.ej. "1C 2026" / "2024").
  anio: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'temporadas',
  timestamps: true,
});

module.exports = Temporada;
