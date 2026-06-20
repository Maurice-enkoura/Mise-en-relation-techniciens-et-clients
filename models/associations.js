const User = require('./User');
const Category = require('./Category');
const Demande = require('./Demande');
const Devis = require('./Devis');
const Intervention = require('./Intervention');
const Evaluation = require('./Evaluation');

// ============ USER ASSOCIATIONS ============
User.hasMany(Demande, { foreignKey: 'client_id', as: 'demandes' });
User.hasMany(Devis, { foreignKey: 'technicien_id', as: 'devis' });

// ============ CATEGORY ASSOCIATIONS ============
Category.hasMany(Demande, { foreignKey: 'category_id', as: 'demandes' });

// ============ DEMANDE ASSOCIATIONS ============
Demande.belongsTo(User, { foreignKey: 'client_id', as: 'client' });
Demande.belongsTo(Category, { foreignKey: 'category_id', as: 'categorie' });
Demande.hasMany(Devis, { foreignKey: 'demande_id', as: 'devis' });

// ============ DEVIS ASSOCIATIONS ============
Devis.belongsTo(Demande, { foreignKey: 'demande_id', as: 'demande' });
Devis.belongsTo(User, { foreignKey: 'technicien_id', as: 'technicien' });
Devis.hasOne(Intervention, { foreignKey: 'devis_id', as: 'intervention' });

// ============ INTERVENTION ASSOCIATIONS ============
Intervention.belongsTo(Devis, { foreignKey: 'devis_id', as: 'devis' });
Intervention.hasOne(Evaluation, { foreignKey: 'intervention_id', as: 'evaluation' });

// ============ EVALUATION ASSOCIATIONS ============
Evaluation.belongsTo(Intervention, { foreignKey: 'intervention_id', as: 'intervention' });

module.exports = {
  User,
  Category,
  Demande,
  Devis,
  Intervention,
  Evaluation
};