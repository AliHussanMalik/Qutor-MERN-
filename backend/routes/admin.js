const express = require('express');
const db = require('../db');
const adminAuth = require('../middleware/adminAuth');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Admin
 *     description: Admin-only endpoints for system management
 */

/**
 * @swagger
 * /api/admin/students:
 *   get:
 *     summary: Get all students (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all students
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
// Get all students
router.get('/students', adminAuth, async (req, res) => {
  try {
    const [students] = await db.promise().query('SELECT * FROM students');
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/admin/teachers:
 *   get:
 *     summary: Get all teachers (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all teachers
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
// Get all teachers
router.get('/teachers', adminAuth, async (req, res) => {
  try {
    const [teachers] = await db.promise().query('SELECT * FROM teachers');
    res.json(teachers);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/admin/generate-fee-voucher:
 *   post:
 *     summary: Generate fee voucher for a student (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *               - amount
 *               - dueDate
 *             properties:
 *               studentId:
 *                 type: integer
 *               amount:
 *                 type: number
 *               dueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Fee voucher generated
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
// Generate fee voucher
router.post('/generate-fee-voucher', adminAuth, async (req, res) => {
  const { studentId, amount, dueDate } = req.body;
  
  try {
    console.log('Admin generating fee voucher:', { studentId, amount, dueDate });
    await db.promise().query('INSERT INTO fees (student_id, amount, due_date) VALUES (?, ?, ?)', [studentId, amount, dueDate]);
    res.status(201).json({ message: 'Fee voucher generated successfully' });
  } catch (error) {
    console.error('Error generating fee voucher:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/admin/generate-result:
 *   post:
 *     summary: Generate result card for a student (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - studentId
 *               - subject
 *               - marks
 *             properties:
 *               studentId:
 *                 type: integer
 *               subject:
 *                 type: string
 *               marks:
 *                 type: number
 *     responses:
 *       201:
 *         description: Result generated
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
// Generate result card
router.post('/generate-result', adminAuth, async (req, res) => {
  const { studentId, subject, marks } = req.body;
  
  try {
    console.log('Admin generating result:', { studentId, subject, marks });
    await db.promise().query('INSERT INTO results (student_id, subject, marks) VALUES (?, ?, ?)', [studentId, subject, marks]);
    res.status(201).json({ message: 'Result generated successfully' });
  } catch (error) {
    console.error('Error generating result:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;