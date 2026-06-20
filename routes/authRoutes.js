const express = require('express');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate, registerValidation, loginValidation } = require('../middleware/validation');
const { uploadTechnicienPhoto } = require('../middleware/upload');

const router = express.Router();

router.post('/register', uploadTechnicienPhoto, validate(registerValidation), register);
router.post('/login', validate(loginValidation), login);
router.get('/me', protect, getMe);
router.put('/me', protect, uploadTechnicienPhoto, updateProfile);

module.exports = router;