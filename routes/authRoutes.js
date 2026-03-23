/**
 * Authentication Routes
 * POST /api/auth/register       - Student registration
 * POST /api/auth/login          - Student login
 * POST /api/auth/admin-login    - Admin login
 * POST /api/auth/teacher-login  - Teacher login
 * POST /api/auth/teacher-register - Teacher registration
 * GET  /api/auth/me             - Get current user profile
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const auth = require('../middleware/auth');

// Helper: generate JWT
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// =============================================
// POST /api/auth/register - Student Registration
// =============================================
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('course').trim().notEmpty().withMessage('Course is required'),
  body('roll_number').trim().notEmpty().withMessage('Roll number is required')
], async (req, res) => {
  try {
    // Validate inputs
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, course, roll_number } = req.body;

    // Check if email or roll number already exists
    const [existing] = await db.query(
      'SELECT id FROM students WHERE email = ? OR roll_number = ?',
      [email, roll_number]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email or Roll Number already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert student
    const [result] = await db.query(
      'INSERT INTO students (name, email, password, course, roll_number) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, course, roll_number]
    );

    // Generate token
    const token = generateToken({
      id: result.insertId,
      email,
      name,
      role: 'student'
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to Campus Saathi Portal.',
      token,
      user: { id: result.insertId, name, email, course, roll_number, role: 'student' }
    });
  } catch (err) {
    console.error('[Register Error]', err);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// =============================================
// POST /api/auth/login - Student Login
// =============================================
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find student
    const [students] = await db.query(
      'SELECT * FROM students WHERE email = ? AND is_active = 1',
      [email]
    );
    if (students.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const student = students[0];
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken({
      id: student.id,
      email: student.email,
      name: student.name,
      role: 'student'
    });

    res.json({
      success: true,
      message: `Welcome back, ${student.name}!`,
      token,
      user: {
        id: student.id,
        name: student.name,
        email: student.email,
        course: student.course,
        roll_number: student.roll_number,
        role: 'student'
      }
    });
  } catch (err) {
    console.error('[Login Error]', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// =============================================
// POST /api/auth/admin-login - Admin & HOD Login
// =============================================
router.post('/admin-login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const [admins] = await db.query(
      'SELECT * FROM admins WHERE email = ? AND is_active = 1',
      [email]
    );
    if (admins.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const admin = admins[0];
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role
    });

    res.json({
      success: true,
      message: `Welcome, ${admin.name}!`,
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        department: admin.department
      }
    });
  } catch (err) {
    console.error('[Admin Login Error]', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// =============================================
// POST /api/auth/teacher-register - Teacher Registration
// =============================================
router.post('/teacher-register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('department').trim().notEmpty().withMessage('Department is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, department } = req.body;

    const [existing] = await db.query('SELECT id FROM teachers WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO teachers (name, email, password, department) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, department]
    );

    const token = generateToken({
      id: result.insertId,
      email,
      name,
      role: 'teacher'
    });

    res.status(201).json({
      success: true,
      message: 'Teacher registration successful!',
      token,
      user: { id: result.insertId, name, email, department, role: 'teacher' }
    });
  } catch (err) {
    console.error('[Teacher Register Error]', err);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// =============================================
// POST /api/auth/teacher-login - Teacher Login
// =============================================
router.post('/teacher-login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const [teachers] = await db.query(
      'SELECT * FROM teachers WHERE email = ? AND is_active = 1',
      [email]
    );
    if (teachers.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid teacher credentials' });
    }

    const teacher = teachers[0];
    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid teacher credentials' });
    }

    const token = generateToken({
      id: teacher.id,
      email: teacher.email,
      name: teacher.name,
      role: 'teacher'
    });

    res.json({
      success: true,
      message: `Welcome, Prof. ${teacher.name}!`,
      token,
      user: {
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        department: teacher.department,
        role: 'teacher'
      }
    });
  } catch (err) {
    console.error('[Teacher Login Error]', err);
    res.status(500).json({ success: false, message: 'Server error during teacher login' });
  }
});

// =============================================
// GET /api/auth/me - Get Profile
// =============================================
router.get('/me', auth, async (req, res) => {
  try {
    if (req.user.role === 'admin' || req.user.role === 'hod') {
      const [admins] = await db.query(
        'SELECT id, name, email, role, department, created_at FROM admins WHERE id = ?',
        [req.user.id]
      );
      return res.json({ success: true, user: admins[0] });
    }

    if (req.user.role === 'teacher') {
      const [teachers] = await db.query(
        'SELECT id, name, email, department, created_at FROM teachers WHERE id = ?',
        [req.user.id]
      );
      return res.json({ success: true, user: { ...teachers[0], role: 'teacher' } });
    }

    const [students] = await db.query(
      'SELECT id, name, email, course, roll_number, created_at FROM students WHERE id = ?',
      [req.user.id]
    );
    res.json({ success: true, user: { ...students[0], role: 'student' } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching profile' });
  }
});

module.exports = router;
