const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// ============ CONFIGURATION UPLOAD TECHNICIENS ============
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/techniciens';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Seules les images sont autorisées'));
  }
});

// ============ CONFIGURATION UPLOAD BANNIÈRES ============
const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/banners';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'banner-' + unique + path.extname(file.originalname));
  }
});

const uploadBanner = multer({
  storage: bannerStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Seules les images sont autorisées (JPEG, PNG, WEBP, GIF)'));
  }
});

// ============ BASE DE DONNÉES ============
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'depantech_db',
  waitForConnections: true,
  connectionLimit: 10,
});

// ============ CRÉER LES TABLES ============
async function initDB() {
  const conn = await pool.getConnection();
  
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      nom VARCHAR(255) NOT NULL,
      telephone VARCHAR(50) NOT NULL,
      role ENUM('client', 'technicien', 'admin') DEFAULT 'client',
      is_active BOOLEAN DEFAULT TRUE,
      is_approved BOOLEAN DEFAULT FALSE,
      photo_url VARCHAR(255),
      latitude DECIMAL(10,8),
      longitude DECIMAL(11,8),
      specialite VARCHAR(255),
      rayon_intervention_km INT DEFAULT 10,
      moyenne_note DECIMAL(3,2) DEFAULT 0,
      nombre_avis INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS demandes (
      id INT PRIMARY KEY AUTO_INCREMENT,
      client_id INT NOT NULL,
      category_id INT NOT NULL,
      titre VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      adresse TEXT NOT NULL,
      latitude DECIMAL(10,8) NOT NULL,
      longitude DECIMAL(11,8) NOT NULL,
      type ENUM('panne', 'besoin') DEFAULT 'panne',
      statut ENUM('en_attente', 'en_cours', 'terminee') DEFAULT 'en_attente',
      nb_devis_recus INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS devis (
      id INT PRIMARY KEY AUTO_INCREMENT,
      demande_id INT NOT NULL,
      technicien_id INT NOT NULL,
      montant INT NOT NULL,
      delai_jours INT NOT NULL,
      commentaire TEXT,
      statut ENUM('en_attente', 'accepte', 'refuse') DEFAULT 'en_attente',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (demande_id) REFERENCES demandes(id) ON DELETE CASCADE,
      FOREIGN KEY (technicien_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS interventions (
      id INT PRIMARY KEY AUTO_INCREMENT,
      devis_id INT NOT NULL UNIQUE,
      statut ENUM('en_attente', 'en_cours', 'terminee') DEFAULT 'en_attente',
      date_debut TIMESTAMP NULL,
      date_fin TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (devis_id) REFERENCES devis(id) ON DELETE CASCADE
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS evaluations (
      id INT PRIMARY KEY AUTO_INCREMENT,
      intervention_id INT NOT NULL UNIQUE,
      note INT CHECK (note BETWEEN 1 AND 5),
      commentaire TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (intervention_id) REFERENCES interventions(id) ON DELETE CASCADE
    )
  `);

  // Table des bannières (avec les nouveaux champs)
  await conn.query(`
    CREATE TABLE IF NOT EXISTS banners (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      image_url VARCHAR(255) NOT NULL,
      link VARCHAR(255),
      is_active BOOLEAN DEFAULT TRUE,
      order_index INT DEFAULT 0,
      position ENUM('hero', 'sidebar', 'footer', 'popup') DEFAULT 'hero',
      scheduled_publish_at DATETIME NULL,
      scheduled_expire_at DATETIME NULL,
      clicks INT DEFAULT 0,
      views INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  conn.release();
  console.log('✅ Tables créées');
}

// ============ SEEDERS ============
async function seedDB() {
  const conn = await pool.getConnection();

  const [cats] = await conn.query('SELECT * FROM categories');
  if (cats.length === 0) {
    await conn.query(`
      INSERT INTO categories (name) VALUES 
      ('Électroménager'), ('Plomberie'), ('Informatique'), 
      ('Climatisation'), ('Électricité'), ('Serrurerie')
    `);
    console.log('✅ Catégories créées');
  }

  const [admins] = await conn.query("SELECT * FROM users WHERE email = 'admin@depantech.com'");
  if (admins.length === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    await conn.query(`
      INSERT INTO users (email, password_hash, nom, telephone, role, is_active, is_approved) 
      VALUES ('admin@depantech.com', ?, 'Administrateur', '777777777', 'admin', TRUE, TRUE)
    `, [hash]);
    console.log('✅ Admin créé');
  }

  const [clients] = await conn.query("SELECT * FROM users WHERE email = 'client@test.com'");
  if (clients.length === 0) {
    const hash = await bcrypt.hash('client123', 10);
    await conn.query(`
      INSERT INTO users (email, password_hash, nom, telephone, role, is_active, is_approved) 
      VALUES ('client@test.com', ?, 'Client Test', '771234567', 'client', TRUE, TRUE)
    `, [hash]);
    console.log('✅ Client créé');
  }

  const [techs] = await conn.query("SELECT * FROM users WHERE email = 'technicien@test.com'");
  if (techs.length === 0) {
    const hash = await bcrypt.hash('tech123', 10);
    await conn.query(`
      INSERT INTO users (email, password_hash, nom, telephone, role, is_active, is_approved, specialite, rayon_intervention_km) 
      VALUES ('technicien@test.com', ?, 'Technicien Test', '772345678', 'technicien', TRUE, TRUE, 'Électroménager', 10)
    `, [hash]);
    console.log('✅ Technicien créé');
  }

  conn.release();
}

// ============ ROUTES ============

// === AUTH ===
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.json({
      success: true,
      token,
      data: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        role: user.role,
        is_approved: user.is_approved,
        photo_url: user.photo_url,
        specialite: user.specialite,
        moyenne_note: user.moyenne_note,
        nombre_avis: user.nombre_avis
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === REGISTER (avec photo) ===
app.post('/api/auth/register', upload.single('photo'), async (req, res) => {
  try {
    const { email, password, nom, telephone, role, specialite, rayon_intervention_km, latitude, longitude } = req.body;
    
    const [exists] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (exists.length > 0) {
      return res.status(400).json({ success: false, message: 'Cet email est déjà utilisé' });
    }

    const hash = await bcrypt.hash(password, 10);
    const photo_url = req.file ? req.file.path : null;
    
    const [result] = await pool.query(`
      INSERT INTO users (email, password_hash, nom, telephone, role, is_approved, photo_url, specialite, rayon_intervention_km, latitude, longitude) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [email, hash, nom, telephone, role, role === 'client' ? 1 : 0, photo_url, specialite || null, rayon_intervention_km || 10, latitude || null, longitude || null]);

    const token = jwt.sign({ id: result.insertId }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.json({
      success: true,
      token,
      data: {
        id: result.insertId,
        email,
        nom,
        role,
        is_approved: role === 'client' ? 1 : 0,
        photo_url
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === CATÉGORIES ===
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === DEMANDES ===
app.post('/api/demandes', async (req, res) => {
  try {
    const { category_id, titre, description, adresse, latitude, longitude, type } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    const lat = latitude || 14.6937;
    const lng = longitude || -17.444;
    
    const [result] = await pool.query(`
      INSERT INTO demandes (client_id, category_id, titre, description, adresse, latitude, longitude, type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [decoded.id, category_id, titre, description, adresse, lat, lng, type || 'panne']);
    
    res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/demandes/mes-demandes', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    const [demandesRows] = await pool.query(`
      SELECT d.*, c.name as categorie_nom
      FROM demandes d
      LEFT JOIN categories c ON d.category_id = c.id
      WHERE d.client_id = ?
      ORDER BY d.created_at DESC
    `, [decoded.id]);

    const demandes = [];
    for (const demande of demandesRows) {
      const [devisRows] = await pool.query(`
        SELECT dv.*, u.nom as technicien_nom, u.photo_url as technicien_photo,
               u.moyenne_note, u.nombre_avis
        FROM devis dv
        LEFT JOIN users u ON dv.technicien_id = u.id
        WHERE dv.demande_id = ?
      `, [demande.id]);

      const [interRows] = await pool.query(`
        SELECT i.*
        FROM interventions i
        JOIN devis dv ON i.devis_id = dv.id
        WHERE dv.demande_id = ?
      `, [demande.id]);

      let evaluation = null;
      if (interRows.length > 0) {
        const [evalRows] = await pool.query(`
          SELECT e.*
          FROM evaluations e
          WHERE e.intervention_id = ?
        `, [interRows[0].id]);
        if (evalRows.length > 0) {
          evaluation = evalRows[0];
        }
      }

      demandes.push({
        ...demande,
        devis: devisRows,
        intervention: interRows.length > 0 ? interRows[0] : null,
        evaluation: evaluation
      });
    }

    res.json({ success: true, data: demandes });
  } catch (error) {
    console.error('Erreur /mes-demandes', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === DEMANDES DISPONIBLES POUR TECHNICIEN ===
app.get('/api/demandes/disponibles', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    const [techRows] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (techRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Technicien non trouvé' });
    }
    const technicien = techRows[0];
    
    if (!technicien.is_approved) {
      return res.status(403).json({ success: false, message: 'Compte non approuvé' });
    }

    const [rows] = await pool.query(`
      SELECT d.*, 
             c.name as categorie_nom, 
             u.nom as client_nom,
             EXISTS (SELECT 1 FROM devis WHERE demande_id = d.id AND technicien_id = ?) as deja_envoye
      FROM demandes d
      LEFT JOIN categories c ON d.category_id = c.id
      LEFT JOIN users u ON d.client_id = u.id
      WHERE d.statut = 'en_attente'
      AND c.name = ?
      ORDER BY d.created_at DESC
    `, [decoded.id, technicien.specialite]);
    
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === ENVOYER UN DEVIS ===
app.post('/api/demandes/:id/devis', async (req, res) => {
  try {
    const { montant, delai_jours, commentaire } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const demandeId = req.params.id;

    const [techRows] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (techRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Technicien non trouvé' });
    }
    const technicien = techRows[0];

    const [existing] = await pool.query(
      'SELECT * FROM devis WHERE demande_id = ? AND technicien_id = ?',
      [demandeId, decoded.id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Vous avez déjà envoyé un devis pour cette demande' });
    }

    const [count] = await pool.query(
      'SELECT COUNT(*) as total FROM devis WHERE demande_id = ?',
      [demandeId]
    );
    if (count[0].total >= 5) {
      return res.status(400).json({ success: false, message: 'Cette demande a déjà reçu 5 devis' });
    }

    const [result] = await pool.query(`
      INSERT INTO devis (demande_id, technicien_id, montant, delai_jours, commentaire)
      VALUES (?, ?, ?, ?, ?)
    `, [demandeId, decoded.id, montant, delai_jours, commentaire || '']);

    await pool.query(
      'UPDATE demandes SET nb_devis_recus = nb_devis_recus + 1 WHERE id = ?',
      [demandeId]
    );

    const [devisRows] = await pool.query(`
      SELECT d.*, 
             u.nom as technicien_nom, 
             u.photo_url as technicien_photo,
             u.moyenne_note,
             u.nombre_avis
      FROM devis d
      LEFT JOIN users u ON d.technicien_id = u.id
      WHERE d.id = ?
    `, [result.insertId]);

    res.status(201).json({ success: true, data: devisRows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === MES DEVIS (TECHNICIEN) ===
app.get('/api/technicien/devis', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    const [rows] = await pool.query(`
      SELECT d.*, 
             dem.titre as demande_titre,
             dem.description as demande_description,
             u.nom as client_nom
      FROM devis d
      LEFT JOIN demandes dem ON d.demande_id = dem.id
      LEFT JOIN users u ON dem.client_id = u.id
      WHERE d.technicien_id = ?
      ORDER BY d.created_at DESC
    `, [decoded.id]);

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('❌ Erreur GET /technicien/devis:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === MES INTERVENTIONS (TECHNICIEN) ===
app.get('/api/technicien/interventions', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    const [rows] = await pool.query(`
      SELECT i.*, 
             d.montant,
             dem.titre as demande_titre,
             dem.description as demande_description,
             dem.adresse as client_adresse,
             u.nom as client_nom,
             u.telephone as client_telephone,
             u.photo_url as client_photo
      FROM interventions i
      LEFT JOIN devis d ON i.devis_id = d.id
      LEFT JOIN demandes dem ON d.demande_id = dem.id
      LEFT JOIN users u ON dem.client_id = u.id
      WHERE d.technicien_id = ?
      ORDER BY i.created_at DESC
    `, [decoded.id]);

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === CHANGER STATUT INTERVENTION ===
app.patch('/api/interventions/:id/statut', async (req, res) => {
  try {
    const { statut } = req.body;
    const interventionId = req.params.id;

    let updateQuery = 'UPDATE interventions SET statut = ?';
    const params = [statut];

    if (statut === 'en_cours') {
      updateQuery += ', date_debut = NOW()';
    }
    if (statut === 'terminee') {
      updateQuery += ', date_fin = NOW()';
    }

    updateQuery += ' WHERE id = ?';
    params.push(interventionId);

    await pool.query(updateQuery, params);

    if (statut === 'terminee') {
      await pool.query(`
        UPDATE demandes d
        JOIN devis dv ON d.id = dv.demande_id
        JOIN interventions i ON dv.id = i.devis_id
        SET d.statut = 'terminee'
        WHERE i.id = ?
      `, [interventionId]);
    }

    res.json({ success: true, message: 'Statut mis à jour' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === DEVIS DU CLIENT ===
app.get('/api/client/devis', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    const [rows] = await pool.query(`
      SELECT d.*, 
             dem.titre as demande_titre,
             dem.statut as demande_statut,
             u.nom as technicien_nom,
             u.photo_url as technicien_photo,
             u.moyenne_note,
             u.nombre_avis
      FROM devis d
      LEFT JOIN demandes dem ON d.demande_id = dem.id
      LEFT JOIN users u ON d.technicien_id = u.id
      WHERE dem.client_id = ?
      ORDER BY d.created_at DESC
    `, [decoded.id]);

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === ACCEPTER UN DEVIS ===
app.post('/api/devis/:id/accepter', async (req, res) => {
  try {
    const devisId = req.params.id;
    
    await pool.query('UPDATE devis SET statut = "accepte" WHERE id = ?', [devisId]);

    await pool.query(
      'UPDATE devis SET statut = "refuse" WHERE demande_id = (SELECT demande_id FROM devis WHERE id = ?) AND id != ?',
      [devisId, devisId]
    );

    const [result] = await pool.query(
      'INSERT INTO interventions (devis_id) VALUES (?)',
      [devisId]
    );

    await pool.query(`
      UPDATE demandes d
      JOIN devis dv ON d.id = dv.demande_id
      SET d.statut = 'en_cours'
      WHERE dv.id = ?
    `, [devisId]);

    res.json({ success: true, message: 'Devis accepté', data: { intervention_id: result.insertId } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ADMIN ROUTES ============
app.get('/api/admin/stats', async (req, res) => {
  try {
    const [clients] = await pool.query("SELECT COUNT(*) as total FROM users WHERE role = 'client'");
    const [techniciens] = await pool.query("SELECT COUNT(*) as total FROM users WHERE role = 'technicien' AND is_approved = 1");
    const [enAttente] = await pool.query("SELECT COUNT(*) as total FROM users WHERE role = 'technicien' AND is_approved = 0");
    const [demandes] = await pool.query("SELECT COUNT(*) as total FROM demandes");
    const [interventions] = await pool.query("SELECT COUNT(*) as total FROM interventions WHERE statut = 'terminee'");
    
    res.json({
      success: true,
      data: {
        clients: clients[0].total,
        techniciens_actifs: techniciens[0].total,
        techniciens_en_attente: enAttente[0].total,
        demandes_total: demandes[0].total,
        interventions_terminees: interventions[0].total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/admin/techniciens/en-attente', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, email, nom, telephone, specialite, photo_url, created_at 
      FROM users 
      WHERE role = 'technicien' AND is_approved = 0
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/admin/techniciens/:id/approuver', async (req, res) => {
  try {
    await pool.query('UPDATE users SET is_approved = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Technicien approuvé' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/admin/techniciens/:id/suspendre', async (req, res) => {
  try {
    await pool.query('UPDATE users SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Technicien suspendu' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/admin/demandes/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM demandes WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Demande supprimée' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES BANNIÈRES ============

// Récupérer toutes les bannières (admin)
app.get('/api/admin/banners', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }
    const [rows] = await pool.query(`
      SELECT *, 
             CASE 
               WHEN scheduled_publish_at > NOW() THEN 'coming'
               WHEN scheduled_expire_at < NOW() THEN 'expired'
               ELSE 'active'
             END as status_display
      FROM banners 
      ORDER BY position ASC, order_index ASC, created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Récupérer les bannières actives pour la page d'accueil (public)
app.get('/api/banners/active', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT * FROM banners 
      WHERE is_active = 1 
        AND (scheduled_publish_at IS NULL OR scheduled_publish_at <= NOW())
        AND (scheduled_expire_at IS NULL OR scheduled_expire_at >= NOW())
      ORDER BY position ASC, order_index ASC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Récupérer les bannières par position
app.get('/api/banners/position/:position', async (req, res) => {
  try {
    const { position } = req.params;
    const [rows] = await pool.query(`
      SELECT * FROM banners 
      WHERE is_active = 1 
        AND position = ?
        AND (scheduled_publish_at IS NULL OR scheduled_publish_at <= NOW())
        AND (scheduled_expire_at IS NULL OR scheduled_expire_at >= NOW())
      ORDER BY order_index ASC
    `, [position]);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Incrémenter le compteur de clics
app.post('/api/banners/:id/click', async (req, res) => {
  try {
    await pool.query('UPDATE banners SET clicks = clicks + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Créer une bannière (admin)
app.post('/api/admin/banners', (req, res, next) => {
  uploadBanner.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    handleCreateBanner(req, res);
  });
});

async function handleCreateBanner(req, res) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }

    const { 
      title, description, link, is_active, order_index, 
      position, scheduled_publish_at, scheduled_expire_at 
    } = req.body;
    
    if (!title || !req.file) {
      return res.status(400).json({ success: false, message: 'Le titre et l\'image sont requis' });
    }

    const imageUrl = req.file.path;
    const isActive = is_active === 'true' || is_active === true ? 1 : 0;
    const order = parseInt(order_index) || 0;

    const [result] = await pool.query(`
      INSERT INTO banners 
      (title, description, image_url, link, is_active, order_index, position, scheduled_publish_at, scheduled_expire_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title.trim(), 
      description || '', 
      imageUrl, 
      link || '', 
      isActive, 
      order,
      position || 'hero',
      scheduled_publish_at || null,
      scheduled_expire_at || null
    ]);

    res.status(201).json({
      success: true,
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
}

// Modifier une bannière (admin)
app.put('/api/admin/banners/:id', (req, res, next) => {
  uploadBanner.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    handleUpdateBanner(req, res);
  });
});

async function handleUpdateBanner(req, res) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }

    const bannerId = req.params.id;
    const { 
      title, description, link, is_active, order_index, 
      position, scheduled_publish_at, scheduled_expire_at 
    } = req.body;

    const [oldRows] = await pool.query('SELECT * FROM banners WHERE id = ?', [bannerId]);
    if (oldRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Bannière non trouvée' });
    }

    let imageUrl = oldRows[0].image_url;
    if (req.file) {
      if (fs.existsSync(imageUrl)) {
        fs.unlinkSync(imageUrl);
      }
      imageUrl = req.file.path;
    }

    const updates = [];
    const values = [];

    if (title !== undefined) { updates.push('title = ?'); values.push(title.trim()); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description || ''); }
    if (link !== undefined) { updates.push('link = ?'); values.push(link || ''); }
    if (is_active !== undefined) { updates.push('is_active = ?'); values.push(is_active === 'true' || is_active === true ? 1 : 0); }
    if (order_index !== undefined) { updates.push('order_index = ?'); values.push(parseInt(order_index) || 0); }
    if (position !== undefined) { updates.push('position = ?'); values.push(position || 'hero'); }
    if (scheduled_publish_at !== undefined) { updates.push('scheduled_publish_at = ?'); values.push(scheduled_publish_at || null); }
    if (scheduled_expire_at !== undefined) { updates.push('scheduled_expire_at = ?'); values.push(scheduled_expire_at || null); }
    if (req.file) { updates.push('image_url = ?'); values.push(imageUrl); }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucune donnée à mettre à jour' });
    }

    values.push(bannerId);
    await pool.query(`UPDATE banners SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updatedRows] = await pool.query('SELECT * FROM banners WHERE id = ?', [bannerId]);
    res.json({ success: true, data: updatedRows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
}

// Supprimer une bannière (admin)
app.delete('/api/admin/banners/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }

    const bannerId = req.params.id;
    const [rows] = await pool.query('SELECT * FROM banners WHERE id = ?', [bannerId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Bannière non trouvée' });
    }

    if (fs.existsSync(rows[0].image_url)) {
      fs.unlinkSync(rows[0].image_url);
    }

    await pool.query('DELETE FROM banners WHERE id = ?', [bannerId]);
    res.json({ success: true, message: 'Bannière supprimée' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Récupérer une bannière spécifique (admin)
app.get('/api/admin/banners/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }
    const [rows] = await pool.query('SELECT * FROM banners WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Bannière non trouvée' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ AUTRES ROUTES ADMIN ============

app.get('/api/demandes/all', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*, c.name as categorie_nom, u.nom as client_nom
      FROM demandes d
      LEFT JOIN categories c ON d.category_id = c.id
      LEFT JOIN users u ON d.client_id = u.id
      ORDER BY d.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES TECHNICIENS ============

app.get('/api/techniciens', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, nom, email, specialite, photo_url, moyenne_note, nombre_avis, 
             latitude, longitude, rayon_intervention_km, is_active
      FROM users 
      WHERE role = 'technicien' AND is_approved = 1 AND is_active = 1
      ORDER BY moyenne_note DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/techniciens/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, nom, email, specialite, photo_url, moyenne_note, nombre_avis, 
             latitude, longitude, rayon_intervention_km, is_active, created_at
      FROM users 
      WHERE id = ? AND role = 'technicien'
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Technicien non trouvé' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/techniciens/vedette', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, nom, specialite, photo_url, moyenne_note, nombre_avis
      FROM users 
      WHERE role = 'technicien' AND is_approved = 1 AND is_active = 1
      ORDER BY moyenne_note DESC, nombre_avis DESC
      LIMIT 5
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// === METTRE À JOUR LE PROFIL ===
app.put('/api/auth/me', (req, res, next) => {
  upload.single('photo')(req, res, (err) => {
    if (err) {
      console.error('❌ Erreur Multer:', err.message);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Le fichier est trop volumineux (max 2 Mo)'
        });
      }
      if (err.message === 'Seules les images sont autorisées') {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      return res.status(500).json({
        success: false,
        message: 'Erreur lors du téléchargement du fichier'
      });
    }
    handleUpdateProfile(req, res);
  });
});

async function handleUpdateProfile(req, res) {
  try {
    console.log('========================================');
    console.log('🔍 DÉBUT DE LA REQUÊTE PUT /auth/me');
    console.log('📸 req.file:', req.file ? 'PRÉSENT' : 'ABSENT');
    if (req.file) {
      console.log('📸 Nom du fichier:', req.file.originalname);
      console.log('📸 Taille:', req.file.size);
      console.log('📸 Chemin:', req.file.path);
    }
    console.log('📝 req.body:', req.body);

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      console.log('❌ Token manquant');
      return res.status(401).json({ success: false, message: 'Token manquant' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    console.log('🔑 Utilisateur ID:', decoded.id);

    const [userRows] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    const { telephone, specialite, rayon_intervention_km, password } = req.body;

    let query = 'UPDATE users SET ';
    const values = [];
    const updates = [];

    if (telephone !== undefined && telephone !== null) {
      const tel = telephone.toString().trim();
      if (tel !== '') {
        updates.push('telephone = ?');
        values.push(tel);
      }
    }

    if (specialite !== undefined && specialite !== null) {
      const spec = specialite.toString().trim();
      if (spec !== '') {
        updates.push('specialite = ?');
        values.push(spec);
      }
    }

    if (rayon_intervention_km !== undefined && rayon_intervention_km !== null) {
      const rayon = parseInt(rayon_intervention_km);
      if (!isNaN(rayon) && rayon > 0) {
        updates.push('rayon_intervention_km = ?');
        values.push(rayon);
      }
    }

    if (password !== undefined && password !== null) {
      const pwd = password.toString().trim();
      if (pwd !== '') {
        const hash = await bcrypt.hash(pwd, 10);
        updates.push('password_hash = ?');
        values.push(hash);
      }
    }

    if (req.file) {
      updates.push('photo_url = ?');
      values.push(req.file.path);
      console.log('📸 Photo ajoutée');
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucune donnée à mettre à jour'
      });
    }

    query += updates.join(', ') + ' WHERE id = ?';
    values.push(decoded.id);
    console.log('📝 SQL:', query);
    console.log('📊 Valeurs:', values);

    const [result] = await pool.query(query, values);
    console.log('✅ Résultat de la mise à jour:', result);

    const [updatedRows] = await pool.query(
      `SELECT id, email, nom, telephone, role, is_approved, photo_url, specialite, rayon_intervention_km, moyenne_note, nombre_avis
       FROM users WHERE id = ?`,
      [decoded.id]
    );

    console.log('✅ Mise à jour réussie !');
    console.log('========================================');

    res.json({ success: true, data: updatedRows[0] });
  } catch (error) {
    console.error('❌ ERREUR DÉTAILLÉE:', error);
    console.error('❌ Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur serveur interne'
    });
  }
}

// === RÉCUPÉRER UNE DEMANDE SPÉCIFIQUE ===
app.get('/api/demandes/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'Token manquant' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const demandeId = req.params.id;

    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0) return res.status(401).json({ success: false, message: 'Utilisateur non trouvé' });
    const userRole = userRows[0].role;

    let query = `
      SELECT d.*, c.name as categorie_nom 
      FROM demandes d
      LEFT JOIN categories c ON d.category_id = c.id
      WHERE d.id = ?
    `;
    const params = [demandeId];

    if (userRole === 'client') {
      query += ' AND d.client_id = ?';
      params.push(decoded.id);
    } else if (userRole === 'technicien') {
      return res.status(403).json({ success: false, message: 'Accès refusé aux techniciens' });
    }

    const [rows] = await pool.query(query, params);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Demande non trouvée' });

    const [devisRows] = await pool.query(`
      SELECT dv.*, u.nom as technicien_nom, u.photo_url as technicien_photo, 
             u.moyenne_note, u.nombre_avis, u.telephone as technicien_telephone
      FROM devis dv
      LEFT JOIN users u ON dv.technicien_id = u.id
      WHERE dv.demande_id = ?
    `, [demandeId]);

    const [interRows] = await pool.query(`
      SELECT i.*
      FROM interventions i
      JOIN devis dv ON i.devis_id = dv.id
      WHERE dv.demande_id = ?
    `, [demandeId]);

    let evaluation = null;
    let clientTelephone = null;
    let technicienTelephone = null;
    let whatsappUrl = null;
    let mapsUrl = null;
    let coordonneesDevoilees = false;

    if (interRows.length > 0) {
      const intervention = interRows[0];
      coordonneesDevoilees = intervention.coordonnees_devoilees || false;

      if (coordonneesDevoilees) {
        const [clientRows] = await pool.query('SELECT telephone FROM users WHERE id = ?', [rows[0].client_id]);
        if (clientRows.length > 0) clientTelephone = clientRows[0].telephone;

        if (devisRows.length > 0 && devisRows[0].technicien_telephone) {
          technicienTelephone = devisRows[0].technicien_telephone;
        }

        if (technicienTelephone) {
          const cleanNumber = technicienTelephone.replace(/[^0-9]/g, '');
          whatsappUrl = `https://wa.me/221${cleanNumber}`;
        }

        if (rows[0].adresse) {
          mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rows[0].adresse)}`;
        }
      }

      const [evalRows] = await pool.query(`
        SELECT * FROM evaluations WHERE intervention_id = ?
      `, [intervention.id]);
      if (evalRows.length > 0) evaluation = evalRows[0];
    }

    res.json({
      success: true,
      data: {
        ...rows[0],
        devis: devisRows,
        intervention: interRows.length > 0 ? interRows[0] : null,
        evaluation: evaluation,
        client_telephone: clientTelephone,
        technicien_telephone: technicienTelephone,
        whatsapp_url: whatsappUrl,
        maps_url: mapsUrl,
        coordonnees_devoilees: coordonneesDevoilees
      }
    });
  } catch (error) {
    console.error('❌ GET /api/demandes/:id', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === MODIFIER UNE DEMANDE ===
app.patch('/api/demandes/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'Token manquant' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const demandeId = req.params.id;
    const { titre, description, adresse, category_id, type } = req.body;

    const [rows] = await pool.query('SELECT * FROM demandes WHERE id = ? AND client_id = ?', [demandeId, decoded.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Demande non trouvée ou non autorisée' });
    }
    const demande = rows[0];
    if (demande.statut !== 'en_attente') {
      return res.status(400).json({ success: false, message: 'Cette demande ne peut plus être modifiée' });
    }

    const updates = [];
    const values = [];

    if (titre !== undefined && titre !== null && titre.trim() !== '') {
      updates.push('titre = ?');
      values.push(titre.trim());
    }
    if (description !== undefined && description !== null && description.trim() !== '') {
      updates.push('description = ?');
      values.push(description.trim());
    }
    if (adresse !== undefined && adresse !== null && adresse.trim() !== '') {
      updates.push('adresse = ?');
      values.push(adresse.trim());
    }
    if (category_id !== undefined && category_id !== null && category_id !== '') {
      const catId = parseInt(category_id);
      if (isNaN(catId) || catId <= 0) {
        return res.status(400).json({ success: false, message: 'Catégorie invalide' });
      }
      const [catRows] = await pool.query('SELECT id FROM categories WHERE id = ?', [catId]);
      if (catRows.length === 0) {
        return res.status(400).json({ success: false, message: 'Catégorie inexistante' });
      }
      updates.push('category_id = ?');
      values.push(catId);
    }
    if (type !== undefined && type !== null && type !== '') {
      if (!['panne', 'besoin'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Type invalide' });
      }
      updates.push('type = ?');
      values.push(type);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucune donnée à modifier' });
    }

    values.push(demandeId);
    await pool.query(`UPDATE demandes SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updatedRows] = await pool.query(`
      SELECT d.*, c.name as categorie_nom 
      FROM demandes d
      LEFT JOIN categories c ON d.category_id = c.id
      WHERE d.id = ?
    `, [demandeId]);

    res.json({ success: true, data: updatedRows[0] });
  } catch (error) {
    console.error('❌ PATCH /api/demandes/:id', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === CRÉER UNE ÉVALUATION ===
app.post('/api/interventions/:id/evaluation', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const interventionId = req.params.id;
    const { note, commentaire } = req.body;

    const [interRows] = await pool.query(`
      SELECT i.*, dv.technicien_id, d.client_id
      FROM interventions i
      JOIN devis dv ON i.devis_id = dv.id
      JOIN demandes d ON dv.demande_id = d.id
      WHERE i.id = ?
    `, [interventionId]);

    if (interRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Intervention non trouvée' });
    }

    const intervention = interRows[0];
    if (intervention.statut !== 'terminee') {
      return res.status(400).json({ success: false, message: 'L\'intervention n\'est pas encore terminée' });
    }

    if (intervention.client_id !== decoded.id) {
      return res.status(403).json({ success: false, message: 'Vous n\'êtes pas autorisé à évaluer cette intervention' });
    }

    const [evalRows] = await pool.query('SELECT * FROM evaluations WHERE intervention_id = ?', [interventionId]);
    if (evalRows.length > 0) {
      return res.status(400).json({ success: false, message: 'Cette intervention a déjà été évaluée' });
    }

    await pool.query(
      'INSERT INTO evaluations (intervention_id, note, commentaire) VALUES (?, ?, ?)',
      [interventionId, note, commentaire || null]
    );

    const [allEvals] = await pool.query(`
      SELECT AVG(e.note) as moyenne, COUNT(e.id) as total
      FROM evaluations e
      JOIN interventions i ON e.intervention_id = i.id
      JOIN devis dv ON i.devis_id = dv.id
      WHERE dv.technicien_id = ?
    `, [intervention.technicien_id]);

    const moyenne = allEvals[0].moyenne || 0;
    const total = allEvals[0].total || 0;
    await pool.query(
      'UPDATE users SET moyenne_note = ?, nombre_avis = ? WHERE id = ?',
      [moyenne, total, intervention.technicien_id]
    );

    res.json({ success: true, message: 'Évaluation enregistrée avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// === RÉCUPÉRER LES ÉVALUATIONS REÇUES ===
app.get('/api/techniciens/:id/evaluations', async (req, res) => {
  try {
    const technicienId = req.params.id;
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    if (decoded.id != technicienId) {
      const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
      if (userRows.length === 0 || userRows[0].role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Non autorisé' });
      }
    }
    
    const [rows] = await pool.query(`
      SELECT e.*, u.nom as client_nom, u.photo_url as client_photo
      FROM evaluations e
      JOIN interventions i ON e.intervention_id = i.id
      JOIN devis d ON i.devis_id = d.id
      JOIN demandes dem ON d.demande_id = dem.id
      JOIN users u ON dem.client_id = u.id
      WHERE d.technicien_id = ?
      ORDER BY e.created_at DESC
    `, [technicienId]);
    
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ROUTES ADMIN (COMPLÉMENTAIRES) ============

app.get('/api/admin/techniciens/all', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, email, nom, telephone, role, is_active, is_approved, 
             photo_url, specialite, created_at
      FROM users 
      WHERE role = 'technicien'
      ORDER BY created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/admin/techniciens/:id/reactiver', async (req, res) => {
  try {
    await pool.query('UPDATE users SET is_active = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Technicien réactivé avec succès' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/admin/users', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, email, nom, telephone, role, is_active, is_approved, 
             photo_url, created_at
      FROM users 
      ORDER BY created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/interventions/:id/notifier-arrivee', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const interventionId = req.params.id;

    const [rows] = await pool.query(`
      SELECT d.technicien_id, dem.client_id
      FROM interventions i
      JOIN devis d ON i.devis_id = d.id
      JOIN demandes dem ON d.demande_id = dem.id
      WHERE i.id = ?
    `, [interventionId]);

    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Intervention non trouvée' });
    if (rows[0].technicien_id !== decoded.id) {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }

    res.json({ success: true, message: 'Le client a été notifié de votre arrivée' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/admin/categories', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: 'Le nom de la catégorie est requis' });
    }
    const [result] = await pool.query('INSERT INTO categories (name) VALUES (?)', [name.trim()]);
    res.json({ success: true, data: { id: result.insertId, name: name.trim() } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Cette catégorie existe déjà' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/admin/categories/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const [userRows] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (userRows.length === 0 || userRows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé' });
    }
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Catégorie supprimée' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});



// ============ DÉMARRAGE ============
const PORT = process.env.PORT || 5000;

async function start() {
  await initDB();
  await seedDB();
  app.listen(PORT, () => {
    console.log(`\n Serveur sur http://localhost:${PORT}`);
    console.log(' admin@depantech.com / admin123');
    console.log(' client@test.com / client123');
    console.log(' technicien@test.com / tech123\n');
  });
}

start();