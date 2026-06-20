const express = require('express');
const {
  getStats,
  getTechniciensEnAttente,
  approuverTechnicien,
  suspendreTechnicien,
  reactiverTechnicien,
  getAllUsers,
  deleteDemandeAdmin
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

const router = express.Router();

router.use(protect, isAdmin);

router.get('/stats', getStats);
router.get('/techniciens/en-attente', getTechniciensEnAttente);
router.post('/techniciens/:id/approuver', approuverTechnicien);
router.post('/techniciens/:id/suspendre', suspendreTechnicien);
router.post('/techniciens/:id/reactiver', reactiverTechnicien);
router.get('/users', getAllUsers);
router.delete('/demandes/:id', deleteDemandeAdmin);

module.exports = router;