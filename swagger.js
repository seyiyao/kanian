const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// 🌐 Basis-Definition
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'KANIAN Enterprise API',
    version: '1.0.0',
    description:
      'API-Dokumentation für KANIAN Materialverwaltung, Lager & Inventur.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Lokaler Server',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [
    {
      BearerAuth: [], // 🔐 globales Token-Schema
    },
  ],
};

// 🧩 swagger-jsdoc Optionen
const options = {
  swaggerDefinition,
  apis: [
    './src/modules/api/controllers/*.js',
    './src/modules/api/material/controllers/*.js',
    './docs/swagger/*.yaml',      // ✅  alle YAML-Dateien (z. B. buchungen.yaml)
  ],
};

// 📘 Swagger-Spec generieren & Route einbinden
const swaggerSpec = swaggerJsdoc(options);

function setupSwagger(app) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

module.exports = setupSwagger;
