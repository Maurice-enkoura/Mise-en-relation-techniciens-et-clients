const express = require('express');
const {
  createDevis,
  getMesDevis,
  updateDevis,
  accepterDevis
} = require('../controllers/devisController');
const { protect } = require('../middleware/auth');
const { isClient, isTechnicien, isApprovedTechnicien } = require('../middleware/role');
const { validate, devisValidation } = require('../middleware/validation');

const router = express.Router();

router.post('/demandes/:id/devis', protect, isTechnicien, isApprovedTechnicien, validate(devisValidation), createDevis);
router.get('/technicien/devis', protect, isTechnicien, getMesDevis);
router.patch('/devis/:id', protect, isTechnicien, updateDevis);
router.post('/devis/:id/accepter', protect, isClient, accepterDevis);

module.exports = router;