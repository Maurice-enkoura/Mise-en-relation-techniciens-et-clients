const { User, Demande, Devis, Intervention, Evaluation, Category, sequelize } = require('../models/associations');
const { Op } = require('sequelize');
const { sendApprovalEmail } = require('../utils/email');

// ============ STATISTIQUES GLOBALES ============
const getStats = async (req, res) => {
  try {
    const [
      clientsCount,
      techniciensCount,
      techniciensEnAttenteCount,
      demandesCount,
      demandesEnAttenteCount,
      interventionsCount,
      chiffreAffaires
    ] = await Promise.all([
      User.count({ where: { role: 'client' } }),
      User.count({ where: { role: 'technicien', is_approved: true } }),
      User.count({ where: { role: 'technicien', is_approved: false } }),
      Demande.count(),
      Demande.count({ where: { statut: 'en_attente' } }),
      Intervention.count({ where: { statut: 'terminee' } }),
      Devis.sum('montant_main_oeuvre', { where: { statut: 'accepte' } })
    ]);
    
    res.json({
      success: true,
      data: {
        clients: clientsCount,
        techniciens_actifs: techniciensCount,
        techniciens_en_attente: techniciensEnAttenteCount,
        demandes_total: demandesCount,
        demandes_en_attente: demandesEnAttenteCount,
        interventions_terminees: interventionsCount,
        chiffre_affaires_total: chiffreAffaires || 0
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ TECHNICIENS EN ATTENTE ============
const getTechniciensEnAttente = async (req, res) => {
  try {
    const technicians = await User.findAll({
      where: {
        role: 'technicien',
        is_approved: false
      },
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'ASC']]
    });
    
    res.json({ success: true, data: technicians });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ APPROUVER UN TECHNICIEN ============
const approuverTechnicien = async (req, res) => {
  try {
    const technicien = await User.findByPk(req.params.id);
    
    if (!technicien || technicien.role !== 'technicien') {
      return res.status(404).json({ success: false, message: 'Technicien non trouvé' });
    }
    
    await technicien.update({ is_approved: true });
    
    // Envoyer email de confirmation
    await sendApprovalEmail(technicien.email, technicien.nom);
    
    res.json({
      success: true,
      message: 'Technicien approuvé avec succès'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'approbation' });
  }
};

// ============ SUSPENDRE UN TECHNICIEN ============
const suspendreTechnicien = async (req, res) => {
  try {
    const technicien = await User.findByPk(req.params.id);
    
    if (!technicien || technicien.role !== 'technicien') {
      return res.status(404).json({ success: false, message: 'Technicien non trouvé' });
    }
    
    await technicien.update({ is_active: false });
    
    res.json({
      success: true,
      message: 'Technicien suspendu avec succès'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suspension' });
  }
};

// ============ RÉACTIVER UN TECHNICIEN ============
const reactiverTechnicien = async (req, res) => {
  try {
    const technicien = await User.findByPk(req.params.id);
    
    if (!technicien || technicien.role !== 'technicien') {
      return res.status(404).json({ success: false, message: 'Technicien non trouvé' });
    }
    
    await technicien.update({ is_active: true });
    
    res.json({
      success: true,
      message: 'Technicien réactivé avec succès'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la réactivation' });
  }
};

// ============ TOUS LES UTILISATEURS ============
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']]
    });
    
    res.json({ success: true, data: users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ SUPPRIMER UNE DEMANDE (ADMIN) ============
const deleteDemandeAdmin = async (req, res) => {
  try {
    const demande = await Demande.findByPk(req.params.id);
    
    if (!demande) {
      return res.status(404).json({ success: false, message: 'Demande non trouvée' });
    }
    
    await demande.destroy();
    
    res.json({ success: true, message: 'Demande supprimée avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression' });
  }
};

module.exports = {
  getStats,
  getTechniciensEnAttente,
  approuverTechnicien,
  suspendreTechnicien,
  reactiverTechnicien,
  getAllUsers,
  deleteDemandeAdmin
};