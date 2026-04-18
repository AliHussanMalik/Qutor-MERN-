const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Get guardian profile
router.get('/profile', auth, async (req, res) => {
  if (req.user.role !== 'guardian') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [guardians] = await db.promise().query('SELECT * FROM guardians WHERE user_id = ?', [req.user.id]);
    res.json(guardians[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get ward's information
router.get('/ward', auth, async (req, res) => {
  if (req.user.role !== 'guardian') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [wards] = await db.promise().query('SELECT s.* FROM students s JOIN guardians g ON s.id = g.student_id WHERE g.user_id = ?', [req.user.id]);
    res.json(wards[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get ward's results
router.get('/ward/results', auth, async (req, res) => {
  if (req.user.role !== 'guardian') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [results] = await db.promise().query('SELECT r.* FROM results r JOIN guardians g ON r.student_id = g.student_id WHERE g.user_id = ?', [req.user.id]);
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get ward's fees
router.get('/ward/fees', auth, async (req, res) => {
  if (req.user.role !== 'guardian') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [fees] = await db.promise().query('SELECT f.* FROM fees f JOIN guardians g ON f.student_id = g.student_id WHERE g.user_id = ?', [req.user.id]);
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;