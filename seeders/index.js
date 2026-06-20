const { Category, User } = require('../models/associations');
const bcrypt = require('bcryptjs');

const seedCategories = async () => {
  const count = await Category.count();
  if (count === 0) {
    await Category.bulkCreate([
      { name: 'Électroménager', description: 'Lave-linge, réfrigérateur, four, micro-ondes' },
      { name: 'Plomberie', description: 'Fuite d\'eau, chauffe-eau, canalisation' },
      { name: 'Informatique', description: 'Ordinateur, imprimante, réseau' },
      { name: 'Climatisation', description: 'Clim, chauffage, ventilation' },
      { name: 'Électricité', description: 'Panne électrique, installation' },
      { name: 'Serrurerie', description: 'Porte, fenêtre, clé perdue' }
    ]);
    console.log('✅ Catégories seedées');
  }
};

const seedUsers = async () => {
  // Admin
  const adminExists = await User.findOne({ where: { email: 'admin@depantech.com' } });
  if (!adminExists) {
    await User.create({
      email: 'admin@depantech.com',
      password_hash: await bcrypt.hash('admin123', 10),
      nom: 'Administrateur',
      telephone: '777777777',
      role: 'admin',
      is_active: true,
      is_approved: true
    });
    console.log('✅ Admin créé (admin@depantech.com / admin123)');
  }

  // Client
  const clientExists = await User.findOne({ where: { email: 'client@test.com' } });
  if (!clientExists) {
    await User.create({
      email: 'client@test.com',
      password_hash: await bcrypt.hash('client123', 10),
      nom: 'Client Test',
      telephone: '771234567',
      role: 'client',
      is_active: true,
      is_approved: true,
      latitude: 14.6937,
      longitude: -17.444
    });
    console.log('✅ Client créé (client@test.com / client123)');
  }

  // Technicien
  const techExists = await User.findOne({ where: { email: 'technicien@test.com' } });
  if (!techExists) {
    await User.create({
      email: 'technicien@test.com',
      password_hash: await bcrypt.hash('tech123', 10),
      nom: 'Technicien Test',
      telephone: '772345678',
      role: 'technicien',
      is_active: true,
      is_approved: true,
      latitude: 14.6937,
      longitude: -17.444,
      rayon_intervention_km: 10,
      specialite: 'Électroménager'
    });
    console.log('✅ Technicien créé (technicien@test.com / tech123)');
  }
};

const runSeeders = async () => {
  console.log('🌱 Démarrage des seeders...');
  await seedCategories();
  await seedUsers();
  console.log('✅ Tous les seeders ont été exécutés');
};

module.exports = runSeeders;