const express = require('express');
const db = require('../db');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Teacher
 *     description: Teacher portal endpoints
 */

/**
 * @swagger
 * /api/teachers/profile:
 *   get:
 *     summary: Get teacher profile (Teacher only)
 *     tags: [Teacher]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Teacher profile
 *       403:
 *         description: Teacher access required
 *       401:
 *         description: Unauthorized
 */
// Get teacher profile
router.get('/profile', roleAuth(['teacher']), async (req, res) => {
  try {
    const [teachers] = await db.promise().query('SELECT * FROM teachers WHERE user_id = ?', [req.user.id]);
    
    if (teachers.length === 0) {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }
    
    res.json(teachers[0]);
  } catch (error) {
    console.error('Error fetching teacher profile:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/teachers/classes:
 *   get:
 *     summary: Get assigned classes (Teacher only)
 *     tags: [Teacher]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of assigned classes
 *       403:
 *         description: Teacher access required
 *       401:
 *         description: Unauthorized
 */
// Get assigned classes
router.get('/classes', roleAuth(['teacher']), async (req, res) => {
  try {
    const [classes] = await db.promise().query('SELECT * FROM classes WHERE teacher_id = ?', [req.user.id]);
    res.json(classes);
  } catch (error) {
    console.error('Error fetching teacher classes:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/teachers/generate-paper:
 *   post:
 *     summary: Generate exam paper (Teacher only)
 *     tags: [Teacher]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subject
 *               - questions
 *             properties:
 *               subject:
 *                 type: string
 *               questions:
 *                 type: string
 *     responses:
 *       201:
 *         description: Paper generated successfully
 *       403:
 *         description: Teacher access required
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
// Generate paper
router.post('/generate-paper', roleAuth(['teacher']), async (req, res) => {
  const { subject, questions } = req.body;
  
  try {
    console.log('Teacher generating paper:', { subject });
    // Logic to generate paper
    res.status(201).json({ message: 'Paper generated successfully', paper: { subject, questions } });
  } catch (error) {
    console.error('Error generating paper:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;