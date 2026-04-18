const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Get student profile
router.get('/profile', auth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [students] = await db.promise().query('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    res.json(students[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get results
router.get('/results', auth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [results] = await db.promise().query('SELECT * FROM results WHERE student_id = ?', [req.user.id]);
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get fee vouchers
router.get('/fees', auth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [fees] = await db.promise().query('SELECT * FROM fees WHERE student_id = ?', [req.user.id]);
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;