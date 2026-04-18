const express = require('express');
const db = require('../db');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Guardian
 *     description: Guardian portal endpoints
 */

/**
 * @swagger
 * /api/guardians/profile:
 *   get:
 *     summary: Get guardian profile (Guardian only)
 *     tags: [Guardian]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Guardian profile
 *       403:
 *         description: Guardian access required
 *       401:
 *         description: Unauthorized
 */
// Get guardian profile
router.get('/profile', roleAuth(['guardian']), async (req, res) => {
  try {
    const [guardians] = await db.promise().query('SELECT * FROM guardians WHERE user_id = ?', [req.user.id]);
    
    if (guardians.length === 0) {
      return res.status(404).json({ message: 'Guardian profile not found' });
    }
    
    res.json(guardians[0]);
  } catch (error) {
    console.error('Error fetching guardian profile:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/guardians/ward:
 *   get:
 *     summary: Get ward information (Guardian only)
 *     tags: [Guardian]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Ward information
 *       403:
 *         description: Guardian access required
 *       401:
 *         description: Unauthorized
 */
// Get ward's information
router.get('/ward', roleAuth(['guardian']), async (req, res) => {
  try {
    const [wards] = await db.promise().query('SELECT s.* FROM students s JOIN guardians g ON s.id = g.student_id WHERE g.user_id = ?', [req.user.id]);
    
    if (wards.length === 0) {
      return res.status(404).json({ message: 'No ward information found' });
    }
    
    res.json(wards[0]);
  } catch (error) {
    console.error('Error fetching ward information:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/guardians/ward/results:
 *   get:
 *     summary: Get ward results (Guardian only)
 *     tags: [Guardian]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Ward results
 *       403:
 *         description: Guardian access required
 *       401:
 *         description: Unauthorized
 */
// Get ward's results
router.get('/ward/results', roleAuth(['guardian']), async (req, res) => {
  try {
    const [results] = await db.promise().query('SELECT r.* FROM results r JOIN guardians g ON r.student_id = g.student_id WHERE g.user_id = ?', [req.user.id]);
    res.json(results);
  } catch (error) {
    console.error('Error fetching ward results:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

/**
 * @swagger
 * /api/guardians/ward/fees:
 *   get:
 *     summary: Get ward fees (Guardian only)
 *     tags: [Guardian]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Ward fees
 *       403:
 *         description: Guardian access required
 *       401:
 *         description: Unauthorized
 */
// Get ward's fees
router.get('/ward/fees', roleAuth(['guardian']), async (req, res) => {
  try {
    const [fees] = await db.promise().query('SELECT f.* FROM fees f JOIN guardians g ON f.student_id = g.student_id WHERE g.user_id = ?', [req.user.id]);
    res.json(fees);
  } catch (error) {
    console.error('Error fetching ward fees:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;