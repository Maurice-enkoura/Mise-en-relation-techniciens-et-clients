const express = require('express');
const {
  createEvaluation,
  updateEvaluation
} = require('../controllers/evaluationController');
const { protect } = require('../middleware/auth');
const { isClient } = require('../middleware/role');
const { validate, evaluationValidation } = require('../middleware/validation');

const router = express.Router();

router.post('/interventions/:id/evaluation', protect, isClient, validate(evaluationValidation), createEvaluation);
router.patch('/evaluations/:id', protect, isClient, validate(evaluationValidation), updateEvaluation);

module.exports = router;