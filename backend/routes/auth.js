const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - role
 *       properties:
 *         id:
 *           type: integer
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, teacher, student, guardian]
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - role
 *       properties:
 *         email:
 *           type: string
 *         password:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, teacher, student, guardian]
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *         - role
 *       properties:
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         password:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, teacher, student, guardian]
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', async (req, res) => {
  const { email, password, role } = req.body;
  
  try {
    console.log('Login attempt:', { email, role });
    
    const [users] = await db.promise().query('SELECT * FROM users WHERE email = ? AND role = ?', [email, role]);
    console.log('Users found:', users.length);
    
    if (users.length === 0) {
      console.log('No user found with email:', email, 'and role:', role);
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const user = users[0];
    console.log('User found:', user.email, user.role);
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log('Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('Invalid password for user:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
    console.log('Token generated for user:', email);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: User created
 *       500:
 *         description: Server error
 */
// Register (for admin)
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  
  try {
    console.log('Registration attempt:', { name, email, role });
    
    // Check if user already exists
    const [existingUsers] = await db.promise().query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('Password hashed, inserting user...');
    
    const [result] = await db.promise().query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, role]);
    const userId = result.insertId;
    console.log('User created with ID:', userId);
    
    // Insert into role-specific table
    if (role === 'student') {
      await db.promise().query('INSERT INTO students (user_id) VALUES (?)', [userId]);
      console.log('Student record created');
    } else if (role === 'teacher') {
      await db.promise().query('INSERT INTO teachers (user_id) VALUES (?)', [userId]);
      console.log('Teacher record created');
    } else if (role === 'guardian') {
      await db.promise().query('INSERT INTO guardians (user_id) VALUES (?)', [userId]);
      console.log('Guardian record created');
    }
    // Admin doesn't need additional table
    
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;