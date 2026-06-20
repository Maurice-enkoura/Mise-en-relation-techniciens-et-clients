const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Non authentifié' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Accès refusé. Rôle requis: ${roles.join(', ')}`
      });
    }
    
    next();
  };
};

const isClient = roleMiddleware('client');
const isTechnicien = roleMiddleware('technicien');
const isAdmin = roleMiddleware('admin');
const isClientOrTechnicien = roleMiddleware('client', 'technicien');

// Vérifier si le technicien est approuvé
const isApprovedTechnicien = async (req, res, next) => {
  if (req.user.role !== 'technicien') {
    return res.status(403).json({
      success: false,
      message: 'Accès réservé aux techniciens'
    });
  }
  
  if (!req.user.is_approved) {
    return res.status(403).json({
      success: false,
      message: 'Votre compte n\'est pas encore approuvé par l\'administrateur'
    });
  }
  
  next();
};

module.exports = {
  roleMiddleware,
  isClient,
  isTechnicien,
  isAdmin,
  isClientOrTechnicien,
  isApprovedTechnicien
};