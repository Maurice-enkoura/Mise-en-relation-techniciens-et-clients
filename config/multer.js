const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer le dossier uploads
const uploadDir = process.env.UPLOAD_DIR || 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuration stockage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'photo' ? 'techniciens' : 'demandes';
    const dest = path.join(uploadDir, folder);
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtre fichiers
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Seuls les fichiers images sont autorisés (JPEG, PNG, WEBP)'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 2097152
  },
  fileFilter: fileFilter
});

// Middleware pour photos de demande (max 3)
const uploadDemandePhotos = upload.array('photos', 3);

// Middleware pour photo de technicien (1 seule)
const uploadTechnicienPhoto = upload.single('photo');

module.exports = { upload, uploadDemandePhotos, uploadTechnicienPhoto };