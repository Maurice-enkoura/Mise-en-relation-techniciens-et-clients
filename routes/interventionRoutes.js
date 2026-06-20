const express = require('express');
const {
  getIntervention,
  getMesInterventions,
  updateStatut
} = require('../controllers/interventionController');
const { protect } = require('../middleware/auth');
const { isTechnicien } = require('../middleware/role');

const router = express.Router();

router.get('/:id', protect, getIntervention);
router.get('/technicien/mes-interventions', protect, isTechnicien, getMesInterventions);
router.patch('/:id/statut', protect, isTechnicien, updateStatut);

module.exports = router;