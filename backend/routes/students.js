const express = require('express');
const db = require('../db');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Student
 *     description: Student portal endpoints
 */

/**
 * @swagger
 * /api/students/profile:
 *   get:
 *     summary: Get student profile (Student only)
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student profile
 *       403:
 *         description: Student access required
 *       401:
 *         description: Unauthorized
 */
// Get student profile
router.get('/profile', roleAuth(['student']), async (req, res) => {
  try {
    const [students] = await db.promise().query('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    
    if (students.length === 0) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    
    res.json(students[0]);
  } catch (error) {
    console.error('Error fetching student profile:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/students/results:
 *   get:
 *     summary: Get student results (Student only)
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of student results
 *       403:
 *         description: Student access required
 *       401:
 *         description: Unauthorized
 */
// Get results
router.get('/results', roleAuth(['student']), async (req, res) => {
  try {
    const [results] = await db.promise().query('SELECT * FROM results WHERE student_id = ?', [req.user.id]);
    res.json(results);
  } catch (error) {
    console.error('Error fetching student results:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/students/fees:
 *   get:
 *     summary: Get student fee vouchers (Student only)
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of fee vouchers
 *       403:
 *         description: Student access required
 *       401:
 *         description: Unauthorized
 */
// Get fee vouchers
router.get('/fees', roleAuth(['student']), async (req, res) => {
  try {
    const [fees] = await db.promise().query('SELECT * FROM fees WHERE student_id = ?', [req.user.id]);
    res.json(fees);
  } catch (error) {
    console.error('Error fetching student fees:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;