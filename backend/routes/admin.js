const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(auth, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

// Get all students
router.get('/students', async (req, res) => {
  try {
    const [students] = await db.promise().query('SELECT * FROM students');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all teachers
router.get('/teachers', async (req, res) => {
  try {
    const [teachers] = await db.promise().query('SELECT * FROM teachers');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate fee voucher
router.post('/generate-fee-voucher', async (req, res) => {
  const { studentId, amount, dueDate } = req.body;
  
  try {
    await db.promise().query('INSERT INTO fees (student_id, amount, due_date) VALUES (?, ?, ?)', [studentId, amount, dueDate]);
    res.json({ message: 'Fee voucher generated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate result card
router.post('/generate-result', async (req, res) => {
  const { studentId, subject, marks } = req.body;
  
  try {
    await db.promise().query('INSERT INTO results (student_id, subject, marks) VALUES (?, ?, ?)', [studentId, subject, marks]);
    res.json({ message: 'Result generated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;