const { Devis, Demande, Intervention, User, sequelize } = require('../models/associations');
const { Op } = require('sequelize');

// ============ ENVOYER UN DEVIS (TECHNICIEN) ============
const createDevis = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { montant_main_oeuvre, frais_deplacement, delai_jours, commentaire } = req.body;
    
    // Vérifier que le technicien est approuvé
    if (!req.user.is_approved) {
      await transaction.rollback();
      return res.status(403).json({ success: false, message: 'Votre compte n\'est pas encore approuvé' });
    }
    
    // Récupérer la demande
    const demande = await Demande.findByPk(req.params.id, {
      include: [{ model: Category, as: 'categorie' }],
      transaction
    });
    
    if (!demande) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Demande non trouvée' });
    }
    
    // Vérifier la spécialité du technicien
    if (demande.categorie?.name !== req.user.specialite) {
      await transaction.rollback();
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas spécialisé dans cette catégorie' });
    }
    
    // Vérifier que la demande est en attente
    if (demande.statut !== 'en_attente') {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Cette demande n\'est plus disponible' });
    }
    
    // Vérifier le nombre maximum de devis
    if (demande.nb_devis_recus >= 5) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Cette demande a déjà reçu le nombre maximum de devis (5)' });
    }
    
    // Vérifier si le technicien a déjà envoyé un devis
    const existingDevis = await Devis.findOne({
      where: {
        demande_id: demande.id,
        technicien_id: req.user.id
      },
      transaction
    });
    
    if (existingDevis) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Vous avez déjà envoyé un devis pour cette demande' });
    }
    
    // Créer le devis
    const devis = await Devis.create({
      demande_id: demande.id,
      technicien_id: req.user.id,
      montant_main_oeuvre,
      frais_deplacement: frais_deplacement || 0,
      delai_jours,
      commentaire,
      statut: 'en_attente'
    }, { transaction });
    
    // Incrémenter le nombre de devis reçus
    await demande.increment('nb_devis_recus', { transaction });
    
    await transaction.commit();
    
    res.status(201).json({
      success: true,
      data: {
        ...devis.toJSON(),
        montant_total: devis.montant_total
      }
    });
  } catch (error) {
    await transaction.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création du devis' });
  }
};

// ============ MES DEVIS (TECHNICIEN) ============
const getMesDevis = async (req, res) => {
  try {
    const devis = await Devis.findAll({
      where: { technicien_id: req.user.id },
      include: [
        { 
          model: Demande, 
          as: 'demande',
          include: [
            { model: Category, as: 'categorie' },
            { model: User, as: 'client', attributes: ['id', 'nom', 'telephone', 'adresse'] }
          ]
        },
        { model: Intervention, as: 'intervention' }
      ],
      order: [['created_at', 'DESC']]
    });
    
    res.json({ success: true, data: devis });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ MODIFIER UN DEVIS (TECHNICIEN) ============
const updateDevis = async (req, res) => {
  try {
    const devis = await Devis.findByPk(req.params.id);
    
    if (!devis) {
      return res.status(404).json({ success: false, message: 'Devis non trouvé' });
    }
    
    if (devis.technicien_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    if (devis.is_locked || devis.statut === 'accepte') {
      return res.status(400).json({ success: false, message: 'Ce devis ne peut plus être modifié' });
    }
    
    await devis.update(req.body);
    
    res.json({ success: true, data: devis });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
  }
};

// ============ ACCEPTER UN DEVIS (CLIENT) ============
const accepterDevis = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const devis = await Devis.findByPk(req.params.id, {
      include: [{ model: Demande, as: 'demande' }],
      transaction
    });
    
    if (!devis) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Devis non trouvé' });
    }
    
    // Vérifier que le client est propriétaire de la demande
    if (devis.demande.client_id !== req.user.id) {
      await transaction.rollback();
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    // Vérifier que la demande est en attente
    if (devis.demande.statut !== 'en_attente') {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Cette demande n\'est plus disponible' });
    }
    
    // Vérifier que le devis est en attente
    if (devis.statut !== 'en_attente') {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Ce devis n\'est plus disponible' });
    }
    
    // Accepter le devis
    await devis.update({
      statut: 'accepte',
      is_locked: true,
      accepted_at: new Date()
    }, { transaction });
    
    // Refuser tous les autres devis
    await Devis.update(
      { statut: 'refuse', is_locked: true },
      {
        where: {
          demande_id: devis.demande_id,
          id: { [Op.ne]: devis.id }
        },
        transaction
      }
    );
    
    // Mettre à jour la demande
    await devis.demande.update({ statut: 'en_cours' }, { transaction });
    
    // Créer l'intervention
    const intervention = await Intervention.create({
      devis_id: devis.id,
      statut: 'en_attente'
    }, { transaction });
    
    await transaction.commit();
    
    res.json({
      success: true,
      message: 'Devis accepté avec succès',
      data: { devis, intervention }
    });
  } catch (error) {
    await transaction.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'acceptation' });
  }
};

module.exports = { createDevis, getMesDevis, updateDevis, accepterDevis };