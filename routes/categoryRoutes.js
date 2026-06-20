const express = require('express');
const { getCategories, createCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, isAdmin, createCategory);

module.exports = router;