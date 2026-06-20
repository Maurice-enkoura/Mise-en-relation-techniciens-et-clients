const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Devis = sequelize.define('Devis', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  demande_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  technicien_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  montant_main_oeuvre: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 0 }
  },
  frais_deplacement: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: { min: 0 }
  },
  montant_total: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.montant_main_oeuvre + this.frais_deplacement;
    }
  },
  delai_jours: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  commentaire: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  statut: {
    type: DataTypes.ENUM('en_attente', 'accepte', 'refuse'),
    defaultValue: 'en_attente'
  },
  is_locked: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  accepted_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'devis',
  timestamps: false
});

module.exports = Devis;