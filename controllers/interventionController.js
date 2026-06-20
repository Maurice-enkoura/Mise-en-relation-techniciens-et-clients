const { Intervention, Devis, Demande, User, Evaluation } = require('../models/associations');

// ============ DÉTAIL D'UNE INTERVENTION ============
const getIntervention = async (req, res) => {
  try {
    const intervention = await Intervention.findByPk(req.params.id, {
      include: [
        {
          model: Devis,
          as: 'devis',
          include: [
            { model: Demande, as: 'demande' },
            { model: User, as: 'technicien', attributes: ['id', 'nom', 'photo_url'] }
          ]
        },
        { model: Evaluation, as: 'evaluation' }
      ]
    });
    
    if (!intervention) {
      return res.status(404).json({ success: false, message: 'Intervention non trouvée' });
    }
    
    // Vérifier les autorisations
    const demande = intervention.devis.demande;
    if (req.user.role === 'client' && demande.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    if (req.user.role === 'technicien' && intervention.devis.technicien_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    res.json({ success: true, data: intervention });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ MES INTERVENTIONS (TECHNICIEN) ============
const getMesInterventions = async (req, res) => {
  try {
    const interventions = await Intervention.findAll({
      include: [
        {
          model: Devis,
          as: 'devis',
          where: { technicien_id: req.user.id },
          include: [
            { 
              model: Demande, 
              as: 'demande',
              include: [
                { model: Category, as: 'categorie' },
                { model: User, as: 'client', attributes: ['id', 'nom', 'telephone'] }
              ]
            }
          ]
        },
        { model: Evaluation, as: 'evaluation' }
      ],
      order: [['created_at', 'DESC']]
    });
    
    res.json({ success: true, data: interventions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ METTRE À JOUR LE STATUT (TECHNICIEN) ============
const updateStatut = async (req, res) => {
  try {
    const { statut, notes } = req.body;
    
    const validStatuses = ['en_cours', 'terminee', 'annulee'];
    if (!validStatuses.includes(statut)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }
    
    const intervention = await Intervention.findByPk(req.params.id, {
      include: [{ model: Devis, as: 'devis' }]
    });
    
    if (!intervention) {
      return res.status(404).json({ success: false, message: 'Intervention non trouvée' });
    }
    
    if (intervention.devis.technicien_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    const updateData = { statut };
    if (statut === 'en_cours' && !intervention.date_debut) {
      updateData.date_debut = new Date();
    }
    if (statut === 'terminee' && !intervention.date_fin) {
      updateData.date_fin = new Date();
    }
    if (notes) {
      updateData.notes_technicien = notes;
    }
    
    await intervention.update(updateData);
    
    // Mettre à jour la demande si terminée
    if (statut === 'terminee') {
      await intervention.devis.demande.update({ statut: 'terminee' });
    }
    
    res.json({ success: true, data: intervention });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
  }
};

module.exports = { getIntervention, getMesInterventions, updateStatut };