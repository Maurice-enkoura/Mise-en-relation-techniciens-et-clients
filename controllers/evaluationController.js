const { Evaluation, Intervention, Devis, Demande, User, sequelize } = require('../models/associations');
const { Op } = require('sequelize');

// ============ CRÉER UNE ÉVALUATION (CLIENT) ============
const createEvaluation = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { note, commentaire } = req.body;
    
    const intervention = await Intervention.findByPk(req.params.id, {
      include: [
        {
          model: Devis,
          as: 'devis',
          include: [
            { model: Demande, as: 'demande' },
            { model: User, as: 'technicien' }
          ]
        }
      ],
      transaction
    });
    
    if (!intervention) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Intervention non trouvée' });
    }
    
    // Vérifier que le client est propriétaire
    if (intervention.devis.demande.client_id !== req.user.id) {
      await transaction.rollback();
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    // Vérifier que l'intervention est terminée
    if (intervention.statut !== 'terminee') {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Vous ne pouvez évaluer qu\'une intervention terminée' });
    }
    
    // Vérifier qu'il n'y a pas déjà une évaluation
    const existingEvaluation = await Evaluation.findOne({
      where: { intervention_id: intervention.id },
      transaction
    });
    
    if (existingEvaluation) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Cette intervention a déjà été évaluée' });
    }
    
    // Définir la date de modification (24h)
    const can_modify_until = new Date();
    can_modify_until.setHours(can_modify_until.getHours() + 24);
    
    const evaluation = await Evaluation.create({
      intervention_id: intervention.id,
      note,
      commentaire,
      can_modify_until
    }, { transaction });
    
    // Mettre à jour la moyenne du technicien
    const technicien = intervention.devis.technicien;
    const allEvaluations = await Evaluation.findAll({
      include: [{
        model: Intervention,
        as: 'intervention',
        include: [{
          model: Devis,
          as: 'devis',
          where: { technicien_id: technicien.id }
        }]
      }],
      transaction
    });
    
    const totalNotes = allEvaluations.reduce((sum, eval_) => sum + eval_.note, 0);
    const newAverage = allEvaluations.length > 0 ? totalNotes / allEvaluations.length : 0;
    
    await technicien.update({
      moyenne_note: newAverage,
      nombre_avis: allEvaluations.length
    }, { transaction });
    
    await transaction.commit();
    
    res.status(201).json({ success: true, data: evaluation });
  } catch (error) {
    await transaction.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de l\'évaluation' });
  }
};

// ============ MODIFIER UNE ÉVALUATION (CLIENT) ============
const updateEvaluation = async (req, res) => {
  try {
    const { note, commentaire } = req.body;
    
    const evaluation = await Evaluation.findByPk(req.params.id, {
      include: [{
        model: Intervention,
        as: 'intervention',
        include: [{
          model: Devis,
          as: 'devis',
          include: [{ model: Demande, as: 'demande' }]
        }]
      }]
    });
    
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Évaluation non trouvée' });
    }
    
    // Vérifier que le client est propriétaire
    if (evaluation.intervention.devis.demande.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    // Vérifier le délai de modification
    if (new Date() > new Date(evaluation.can_modify_until)) {
      return res.status(400).json({ success: false, message: 'Cette évaluation ne peut plus être modifiée (délai de 24h dépassé)' });
    }
    
    await evaluation.update({ note, commentaire });
    
    // Mettre à jour la moyenne du technicien
    const technicien = evaluation.intervention.devis.technicien;
    const allEvaluations = await Evaluation.findAll({
      include: [{
        model: Intervention,
        as: 'intervention',
        include: [{
          model: Devis,
          as: 'devis',
          where: { technicien_id: technicien.id }
        }]
      }]
    });
    
    const totalNotes = allEvaluations.reduce((sum, eval_) => sum + eval_.note, 0);
    const newAverage = allEvaluations.length > 0 ? totalNotes / allEvaluations.length : 0;
    
    await technicien.update({
      moyenne_note: newAverage,
      nombre_avis: allEvaluations.length
    });
    
    res.json({ success: true, data: evaluation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
  }
};

module.exports = { createEvaluation, updateEvaluation };