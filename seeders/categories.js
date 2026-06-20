const { Category } = require('../models/associations');

const categories = [
  { name: 'Électroménager', description: 'Lave-linge, réfrigérateur, four, micro-ondes' },
  { name: 'Plomberie', description: 'Fuite d\'eau, chauffe-eau, canalisation' },
  { name: 'Informatique', description: 'Ordinateur, imprimante, réseau, smartphone' },
  { name: 'Climatisation', description: 'Clim, chauffage, ventilation' },
  { name: 'Électricité', description: 'Panne électrique, installation' },
  { name: 'Serrurerie', description: 'Porte, fenêtre, clé perdue' }
];

async function seedCategories() {
  const count = await Category.count();
  if (count === 0) {
    await Category.bulkCreate(categories);
    console.log(' Catégories seedées');
  }
}

module.exports = seedCategories;