const jwt = require('jsonwebtoken');
const { User } = require('../models/associations');
const { sendWelcomeEmail } = require('../utils/email');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// ============ INSCRIPTION ============
const register = async (req, res) => {
  try {
    const { email, password, nom, telephone, role, latitude, longitude, rayon_intervention_km, specialite, description } = req.body;
    
    // Vérifier si l'email existe déjà
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Cet email est déjà utilisé' });
    }
    
    // Préparer les données
    const userData = {
      email,
      password_hash: password,
      nom,
      telephone,
      role,
      is_approved: role === 'client' ? true : false,
      latitude: latitude || null,
      longitude: longitude || null,
      rayon_intervention_km: rayon_intervention_km || 10,
      specialite: specialite || null,
      description: description || null
    };
    
    // Gérer la photo du technicien
    if (req.file) {
      userData.photo_url = req.file.path;
    }
    
    const user = await User.create(userData);
    
    // Envoyer email de bienvenue
    await sendWelcomeEmail(email, nom, role);
    
    // Générer le token
    const token = generateToken(user.id);
    
    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        role: user.role,
        is_approved: user.is_approved,
        photo_url: user.photo_url,
        token
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'inscription' });
  }
};

// ============ CONNEXION ============
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }
    
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }
    
    if (!user.is_active) {
      return res.status(401).json({ success: false, message: 'Compte désactivé. Contactez l\'administrateur.' });
    }
    
    if (user.role === 'technicien' && !user.is_approved) {
      return res.status(401).json({ success: false, message: 'Votre compte est en attente de validation par l\'administrateur.' });
    }
    
    const token = generateToken(user.id);
    
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        role: user.role,
        is_approved: user.is_approved,
        photo_url: user.photo_url,
        moyenne_note: user.moyenne_note,
        nombre_avis: user.nombre_avis,
        token
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la connexion' });
  }
};

// ============ PROFIL UTILISATEUR ============
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] }
    });
    
    res.json({ success: true, data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ METTRE À JOUR LE PROFIL ============
const updateProfile = async (req, res) => {
  try {
    const { nom, telephone, latitude, longitude, rayon_intervention_km, specialite, description } = req.body;
    
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }
    
    const updateData = {};
    if (nom) updateData.nom = nom;
    if (telephone) updateData.telephone = telephone;
    if (latitude) updateData.latitude = latitude;
    if (longitude) updateData.longitude = longitude;
    if (rayon_intervention_km) updateData.rayon_intervention_km = rayon_intervention_km;
    if (specialite) updateData.specialite = specialite;
    if (description) updateData.description = description;
    
    if (req.file) {
      updateData.photo_url = req.file.path;
    }
    
    await user.update(updateData);
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
  }
};

module.exports = { register, login, getMe, updateProfile };