const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Demande = sequelize.define('Demande', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  client_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('panne', 'besoin'),
    allowNull: false,
    defaultValue: 'panne'
  },
  titre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  adresse: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  rayon_recherche_km: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  photos: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  statut: {
    type: DataTypes.ENUM('en_attente', 'en_cours', 'terminee', 'archivee'),
    defaultValue: 'en_attente'
  },
  nb_devis_recus: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  disponibilite: {
    type: DataTypes.STRING,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  archived_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'demandes',
  timestamps: false
});

module.exports = Demande;