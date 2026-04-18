const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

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
  res.json({ message: 'Qutor Backend API' });
});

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