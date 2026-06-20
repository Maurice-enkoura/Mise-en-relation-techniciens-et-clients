const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DepanTech API',
      version: '1.0.0',
      description: 'Plateforme de mise en relation clients-techniciens',
      contact: { name: 'DepanTech', email: 'support@depantech.com' }
    },
    servers: [
      { url: 'http://localhost:5000/api', description: 'Développement' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ['./routes/*.js', './controllers/*.js']
};

module.exports = swaggerJsdoc(options);