const { Demande, User, Category, Devis, sequelize } = require('../models/associations');
const { calculateDistance, getRecommendedRadius, filterEligibleTechnicians } = require('../utils/geolocation');

// ============ CRÉER UNE DEMANDE (CLIENT) ============
const createDemande = async (req, res) => {
  try {
    const { type, category_id, titre, description, adresse, latitude, longitude, rayon_recherche_km, disponibilite } = req.body;
    
    // Récupérer le rayon recommandé
    let finalRadius = rayon_recherche_km;
    if (!finalRadius) {
      finalRadius = getRecommendedRadius(latitude, longitude);
    }
    
    // Récupérer les photos
    const photos = req.files ? req.files.map(file => file.path) : [];
    
    const demande = await Demande.create({
      client_id: req.user.id,
      type,
      category_id,
      titre,
      description,
      adresse,
      latitude,
      longitude,
      rayon_recherche_km: finalRadius,
      photos,
      disponibilite,
      statut: 'en_attente'
    });
    
    res.status(201).json({ success: true, data: demande });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de la demande' });
  }
};

// ============ MES DEMANDES (CLIENT) ============
const getMesDemandes = async (req, res) => {
  try {
    const demandes = await Demande.findAll({
      where: { client_id: req.user.id },
      include: [
        { model: Category, as: 'categorie' },
        { 
          model: Devis, 
          as: 'devis',
          include: [
            { 
              model: User, 
              as: 'technicien', 
              attributes: ['id', 'nom', 'photo_url', 'moyenne_note', 'nombre_avis'] 
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });
    
    res.json({ success: true, data: demandes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ DEMANDES DISPONIBLES (TECHNICIEN) ============
const getDemandesDisponibles = async (req, res) => {
  try {
    if (req.user.role !== 'technicien') {
      return res.status(403).json({ success: false, message: 'Accès réservé aux techniciens' });
    }
    
    if (!req.user.is_approved) {
      return res.status(403).json({ success: false, message: 'Votre compte n\'est pas encore approuvé' });
    }
    
    // Récupérer les demandes en attente
    const demandes = await Demande.findAll({
      where: { 
        statut: 'en_attente',
        nb_devis_recus: { [Op.lt]: 5 }
      },
      include: [
        { model: Category, as: 'categorie' },
        { model: User, as: 'client', attributes: ['id', 'nom'] }
      ],
      order: [['created_at', 'DESC']]
    });
    
    // Filtrer par spécialité et distance
    const eligibleDemandes = [];
    for (const demande of demandes) {
      // Vérifier la spécialité
      if (demande.categorie?.name !== req.user.specialite) {
        continue;
      }
      
      // Vérifier la distance
      const distance = calculateDistance(
        parseFloat(demande.latitude),
        parseFloat(demande.longitude),
        parseFloat(req.user.latitude),
        parseFloat(req.user.longitude)
      );
      
      if (distance > demande.rayon_recherche_km || distance > req.user.rayon_intervention_km) {
        continue;
      }
      
      // Masquer l'adresse du client
      const demandeData = demande.toJSON();
      demandeData.adresse_masquee = 'Adresse visible après acceptation du devis';
      demandeData.adresse = null;
      demandeData.distance_km = parseFloat(distance.toFixed(2));
      
      eligibleDemandes.push(demandeData);
    }
    
    res.json({ success: true, data: eligibleDemandes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ DÉTAIL D'UNE DEMANDE ============
const getDemandeById = async (req, res) => {
  try {
    const demande = await Demande.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'categorie' },
        { 
          model: Devis, 
          as: 'devis',
          include: [
            { 
              model: User, 
              as: 'technicien', 
              attributes: ['id', 'nom', 'photo_url', 'moyenne_note', 'nombre_avis'] 
            }
          ]
        }
      ]
    });
    
    if (!demande) {
      return res.status(404).json({ success: false, message: 'Demande non trouvée' });
    }
    
    // Vérifier les autorisations
    if (req.user.role === 'client' && demande.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    res.json({ success: true, data: demande });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ MODIFIER UNE DEMANDE (CLIENT) ============
const updateDemande = async (req, res) => {
  try {
    const demande = await Demande.findByPk(req.params.id);
    
    if (!demande) {
      return res.status(404).json({ success: false, message: 'Demande non trouvée' });
    }
    
    if (demande.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    if (demande.statut !== 'en_attente') {
      return res.status(400).json({ success: false, message: 'Cette demande ne peut plus être modifiée' });
    }
    
    if (demande.nb_devis_recus > 0) {
      return res.status(400).json({ success: false, message: 'Impossible de modifier une demande qui a reçu des devis' });
    }
    
    await demande.update(req.body);
    
    res.json({ success: true, data: demande });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
  }
};

// ============ SUPPRIMER UNE DEMANDE (CLIENT) ============
const deleteDemande = async (req, res) => {
  try {
    const demande = await Demande.findByPk(req.params.id);
    
    if (!demande) {
      return res.status(404).json({ success: false, message: 'Demande non trouvée' });
    }
    
    if (demande.client_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé' });
    }
    
    if (demande.nb_devis_recus > 0) {
      return res.status(400).json({ success: false, message: 'Impossible de supprimer une demande qui a reçu des devis' });
    }
    
    await demande.destroy();
    
    res.json({ success: true, message: 'Demande supprimée avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression' });
  }
};

module.exports = {
  createDemande,
  getMesDemandes,
  getDemandesDisponibles,
  getDemandeById,
  updateDemande,
  deleteDemande
};