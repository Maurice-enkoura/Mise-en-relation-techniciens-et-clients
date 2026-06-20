const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
require('dotenv').config();

const swaggerSpec = require('./swagger/swagger');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const demandeRoutes = require('./routes/demandeRoutes');
const devisRoutes = require('./routes/devisRoutes');
const interventionRoutes = require('./routes/interventionRoutes');
const evaluationRoutes = require('./routes/evaluationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ============ MIDDLEWARES ============

// Sécurité
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Trop de requêtes, veuillez réessayer plus tard' }
});
app.use('/api', limiter);

// CORS
app.use(cors({ origin: '*', credentials: true }));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Fichiers statiques
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============ SWAGGER ============
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ============ ROUTES ============
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/demandes', demandeRoutes);
app.use('/api', devisRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api', evaluationRoutes);
app.use('/api/admin', adminRoutes);

// ============ HEALTH ============
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// ============ ERRORS ============
app.use(notFound);
app.use(errorHandler);

module.exports = app;