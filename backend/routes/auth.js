const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const roleAuth = require('../middleware/roleAuth');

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

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Get current user profile (authenticated)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', auth, async (req, res) => {
  try {
    const [users] = await db.promise().query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/admin/all-users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/admin/all-users', adminAuth, async (req, res) => {
  try {
    console.log('Admin request for all users by:', req.user.id);
    const [users] = await db.promise().query('SELECT id, name, email, role, created_at FROM users');
    res.json({
      total: users.length,
      users: users
    });
  } catch (error) {
    console.error('Error fetching all users:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/admin/users-by-role:
 *   get:
 *     summary: Get all users organized by role (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users organized by role
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/admin/users-by-role', adminAuth, async (req, res) => {
  try {
    console.log('Admin request for users by role by:', req.user.id);
    const [allUsers] = await db.promise().query('SELECT id, name, email, role FROM users');
    const [students] = await db.promise().query('SELECT u.id, u.name, u.email, u.role, s.id as role_id FROM users u LEFT JOIN students s ON u.id = s.user_id WHERE u.role = "student"');
    const [teachers] = await db.promise().query('SELECT u.id, u.name, u.email, u.role, t.id as role_id FROM users u LEFT JOIN teachers t ON u.id = t.user_id WHERE u.role = "teacher"');
    const [guardians] = await db.promise().query('SELECT u.id, u.name, u.email, u.role, g.id as role_id FROM users u LEFT JOIN guardians g ON u.id = g.user_id WHERE u.role = "guardian"');
    const [admins] = await db.promise().query('SELECT id, name, email, role FROM users WHERE role = "admin"');
    
    res.json({
      totalUsers: allUsers.length,
      byRole: {
        students: { count: students.length, data: students },
        teachers: { count: teachers.length, data: teachers },
        guardians: { count: guardians.length, data: guardians },
        admins: { count: admins.length, data: admins }
      }
    });
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/admin/user/{id}:
 *   get:
 *     summary: Get specific user details (Admin only)
 *     tags: [Admin]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User details
 *       404:
 *         description: User not found
 *       403:
 *         description: Admin access required
 */
router.get('/admin/user/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const [users] = await db.promise().query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/users:
 *   get:
 *     summary: Get all users (Admin only - for testing)
 *     tags: [Testing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/users', adminAuth, async (req, res) => {
  try {
    const [users] = await db.promise().query('SELECT id, name, email, role FROM users');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/users/{role}:
 *   get:
 *     summary: Get users by role (Admin only - for testing)
 *     tags: [Testing]
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [admin, teacher, student, guardian]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users with specified role
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/users/:role', adminAuth, async (req, res) => {
  try {
    const { role } = req.params;
    const [users] = await db.promise().query('SELECT id, name, email, role FROM users WHERE role = ?', [role]);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/user/{email}:
 *   get:
 *     summary: Get user by email (Admin only - for testing)
 *     tags: [Testing]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User details
 *       404:
 *         description: User not found
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/user/:email', adminAuth, async (req, res) => {
  try {
    const { email } = req.params;
    const [users] = await db.promise().query('SELECT id, name, email, role, created_at FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/auth/test-data:
 *   get:
 *     summary: Get all test data including users and their roles (Admin only)
 *     tags: [Testing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Complete test data
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/test-data', adminAuth, async (req, res) => {
  try {
    const [allUsers] = await db.promise().query('SELECT id, name, email, role FROM users');
    const [students] = await db.promise().query('SELECT u.id, u.name, u.email, u.role, s.id as student_id FROM users u LEFT JOIN students s ON u.id = s.user_id WHERE u.role = "student"');
    const [teachers] = await db.promise().query('SELECT u.id, u.name, u.email, u.role, t.id as teacher_id FROM users u LEFT JOIN teachers t ON u.id = t.user_id WHERE u.role = "teacher"');
    const [guardians] = await db.promise().query('SELECT u.id, u.name, u.email, u.role, g.id as guardian_id FROM users u LEFT JOIN guardians g ON u.id = g.user_id WHERE u.role = "guardian"');
    const [admins] = await db.promise().query('SELECT id, name, email, role FROM users WHERE role = "admin"');
    
    res.json({
      totalUsers: allUsers.length,
      allUsers,
      byRole: {
        students: students,
        teachers: teachers,
        guardians: guardians,
        admins: admins
      },
      summary: {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalGuardians: guardians.length,
        totalAdmins: admins.length
      }
    });
  } catch (error) {
    console.error('Error fetching test data:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;