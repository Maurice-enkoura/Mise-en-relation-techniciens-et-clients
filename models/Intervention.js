const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Intervention = sequelize.define('Intervention', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  devis_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },
  statut: {
    type: DataTypes.ENUM('en_attente', 'en_cours', 'terminee', 'annulee'),
    defaultValue: 'en_attente'
  },
  date_debut: {
    type: DataTypes.DATE,
    allowNull: true
  },
  date_fin: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes_technicien: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'interventions',
  timestamps: false
});

module.exports = Intervention;