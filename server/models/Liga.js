const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Liga = sequelize.define('Liga', {
  idLiga: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  idTemporada: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  idCategoria: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  estado: {
    type: DataTypes.ENUM('activa', 'finalizada'),
    allowNull: false,
    defaultValue: 'activa',
  },
}, {
  tableName: 'ligas',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['idTemporada', 'idCategoria'] },
  ],
});

module.exports = Liga;
