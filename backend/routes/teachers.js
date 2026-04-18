const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Get teacher profile
router.get('/profile', auth, async (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [teachers] = await db.promise().query('SELECT * FROM teachers WHERE user_id = ?', [req.user.id]);
    res.json(teachers[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get assigned classes
router.get('/classes', auth, async (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const [classes] = await db.promise().query('SELECT * FROM classes WHERE teacher_id = ?', [req.user.id]);
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate paper
router.post('/generate-paper', auth, async (req, res) => {
  if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  
  const { subject, questions } = req.body;
  
  try {
    // Logic to generate paper
    res.json({ message: 'Paper generated', paper: { subject, questions } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;