const { body, validationResult } = require('express-validator');

const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }
    
    res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  };
};

// ============ VALIDATION RULES ============

const registerValidation = [
  body('email').isEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 6 }).withMessage('Mot de passe minimum 6 caractères'),
  body('nom').notEmpty().withMessage('Nom requis'),
  body('telephone').notEmpty().withMessage('Téléphone requis'),
  body('role').isIn(['client', 'technicien']).withMessage('Rôle invalide')
];

const loginValidation = [
  body('email').isEmail().withMessage('Email invalide'),
  body('password').notEmpty().withMessage('Mot de passe requis')
];

const demandeValidation = [
  body('type').isIn(['panne', 'besoin']).withMessage('Type invalide'),
  body('category_id').isInt().withMessage('Catégorie requise'),
  body('titre').notEmpty().withMessage('Titre requis'),
  body('description').notEmpty().withMessage('Description requise'),
  body('adresse').notEmpty().withMessage('Adresse requise'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude invalide'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude invalide'),
  body('rayon_recherche_km').optional().isInt({ min: 1, max: 100 }).withMessage('Rayon entre 1 et 100 km')
];

const devisValidation = [
  body('montant_main_oeuvre').isInt({ min: 0 }).withMessage('Montant main d\'œuvre invalide'),
  body('frais_deplacement').optional().isInt({ min: 0 }).withMessage('Frais déplacement invalide'),
  body('delai_jours').isInt({ min: 1 }).withMessage('Délai minimum 1 jour'),
  body('commentaire').optional().isString()
];

const evaluationValidation = [
  body('note').isInt({ min: 1, max: 5 }).withMessage('Note entre 1 et 5'),
  body('commentaire').optional().isString()
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  demandeValidation,
  devisValidation,
  evaluationValidation
};