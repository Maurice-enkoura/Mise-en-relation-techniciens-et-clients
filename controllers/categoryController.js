const { Category } = require('../models/associations');

// ============ LISTER TOUTES LES CATÉGORIES ============
const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']]
    });
    
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

// ============ CRÉER UNE CATÉGORIE (ADMIN) ============
const createCategory = async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    
    const category = await Category.create({ name, description, icon });
    
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'Cette catégorie existe déjà' });
    }
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
};

module.exports = { getCategories, createCategory };