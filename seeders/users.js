const { User } = require('../models/associations');
const bcrypt = require('bcryptjs');

const users = [
  {
    email: 'admin@depantech.com',
    password_hash: 'admin123',
    nom: 'Administrateur',
    telephone: '777777777',
    role: 'admin',
    is_active: true,
    is_approved: true
  },
  {
    email: 'client@test.com',
    password_hash: 'client123',
    nom: 'Client Test',
    telephone: '771234567',
    role: 'client',
    is_active: true,
    is_approved: true,
    latitude: 14.6937,
    longitude: -17.444
  },
  {
    email: 'technicien@test.com',
    password_hash: 'tech123',
    nom: 'Technicien Test',
    telephone: '772345678',
    role: 'technicien',
    is_active: true,
    is_approved: true,
    latitude: 14.6937,
    longitude: -17.444,
    rayon_intervention_km: 10
  }
];

async function seedUsers() {
  for (const user of users) {
    const exists = await User.findOne({ where: { email: user.email } });
    if (!exists) {
      user.password_hash = await bcrypt.hash(user.password_hash, 10);
      await User.create(user);
      console.log(`✅ Utilisateur seedé: ${user.email}`);
    }
  }
}

module.exports = seedUsers;