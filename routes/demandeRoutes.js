const express = require('express');
const {
  createDemande,
  getMesDemandes,
  getDemandesDisponibles,
  getDemandeById,
  updateDemande,
  deleteDemande
} = require('../controllers/demandeController');
const { protect } = require('../middleware/auth');
const { isClient, isTechnicien, isAdmin } = require('../middleware/role');
const { uploadDemandePhotos } = require('../middleware/upload');
const { validate, demandeValidation } = require('../middleware/validation');

const router = express.Router();

// Routes publiques (accès admin uniquement)
router.get('/all', protect, isAdmin, async (req, res) => {
  try {
    const { Demande, Category } = require('../models/associations');
    const demandes = await Demande.findAll({
      include: [
        { model: Category, as: 'categorie' },
        { model: require('../models/User'), as: 'client', attributes: ['id', 'nom', 'email'] }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json({ success: true, data: demandes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Routes protégées
router.post('/', protect, isClient, uploadDemandePhotos, validate(demandeValidation), createDemande);
router.get('/mes-demandes', protect, isClient, getMesDemandes);
router.get('/disponibles', protect, isTechnicien, getDemandesDisponibles);
router.get('/:id', protect, getDemandeById);
router.patch('/:id', protect, isClient, updateDemande);
router.delete('/:id', protect, isClient, deleteDemande);

module.exports = router;