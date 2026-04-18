const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Swagger definition
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Qutor API',
    version: '1.0.0',
    description: 'School Management System API',
  },
  servers: [
    {
      url: `http://localhost:${PORT}`,
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
      }
    }
  },
  security: [
    {
      bearerAuth: []
    }
  ]
};

const options = {
  swaggerDefinition,
  apis: ['./routes/*.js'], // paths to files containing OpenAPI definitions
};

const swaggerSpec = swaggerJsdoc(options);

// Middleware
app.use(cors());
app.use(express.json());

// Swagger route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'qutor_db'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to MySQL database');
  }
});

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Qutor Backend API',
    version: '1.0.0',
    documentation: 'http://localhost:5000/api-docs',
    testData: 'http://localhost:5000/api/auth/test-data',
    endpoints: {
      auth: '/api/auth',
      students: '/api/students',
      teachers: '/api/teachers',
      admin: '/api/admin',
      guardians: '/api/guardians'
    }
  });
});

/**
 * @swagger
 * /:
 *   get:
 *     summary: API Info and Status
 *     tags: [General]
 *     responses:
 *       200:
 *         description: API information
 */

// Auth routes
app.use('/api/auth', require('./routes/auth'));

// Student routes
app.use('/api/students', require('./routes/students'));

// Teacher routes
app.use('/api/teachers', require('./routes/teachers'));

// Admin routes
app.use('/api/admin', require('./routes/admin'));

// Guardian routes
app.use('/api/guardians', require('./routes/guardians'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;