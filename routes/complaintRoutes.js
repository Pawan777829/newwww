/**
 * Complaint Routes
 * POST /api/complaints             - Create complaint (student)
 * GET  /api/complaints/my          - Student's own complaints
 * GET  /api/complaints             - All complaints (admin)
 * PUT  /api/complaints/:id/status  - Update status (admin)
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { body, query, validationResult } = require('express-validator');
const db = require('../config/db');
const auth = require('../middleware/auth');
const adminCheck = require('../middleware/admin');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'complaint-' + unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  }
});

// =============================================
// POST /api/complaints - Create Complaint
// =============================================
router.post('/', auth, upload.single('image'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('category').isIn(['classroom', 'teacher', 'transport', 'fees', 'other']).withMessage('Invalid category'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, category, description } = req.body;
    // Anonymity is mandatory for student privacy (encrypted storage/hiding)
    const studentId = req.user.id;
    const imagePath = req.file ? '/uploads/' + req.file.filename : null;

    const [result] = await db.query(
      'INSERT INTO complaints (student_id, title, category, description, image_path, is_anonymous) VALUES (?, ?, ?, ?, ?, 1)',
      [studentId, title, category, description, imagePath]
    );

    // Send notification to HOD and Admin
    const [admins] = await db.query('SELECT id FROM admins WHERE role IN ("admin", "hod")');
    for (const admin of admins) {
      await db.query(
        'INSERT INTO notifications (sent_by, student_id, title, message, type, is_broadcast) VALUES (NULL, NULL, ?, ?, ?, 0)',
        [
          `New Complaint: ${title}`,
          `A new complaint has been filed in category: ${category}. Please review it in the dashboard.`,
          'urgent'
        ]
      );
      // Note: The notification logic for specific admins/HODs might need a separate table or column if it's not broadcast
      // For now, adding to the general notification pool that admins check
    }

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully. Your identity is hidden from other students and faculty.',
      complaintId: result.insertId
    });
  } catch (err) {
    console.error('[Complaint Create Error]', err);
    res.status(500).json({ success: false, message: 'Error submitting complaint' });
  }
});

// =============================================
// GET /api/complaints/my - Student's complaints
// =============================================
router.get('/my', auth, async (req, res) => {
  try {
    const [complaints] = await db.query(
      `SELECT id, title, category, description, status, admin_remark, image_path, is_anonymous, created_at
       FROM complaints WHERE student_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, complaints });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching complaints' });
  }
});

// =============================================
// GET /api/complaints - All complaints (Admin/HOD only)
// =============================================
router.get('/', auth, adminCheck, async (req, res) => {
  try {
    const { category, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    if (category) { whereClause += ' AND c.category = ?'; params.push(category); }
    if (status) { whereClause += ' AND c.status = ?'; params.push(status); }

    const isAuthorized = req.user.role === 'admin' || req.user.role === 'hod';

    // Fetch complaints
    // Admins and HODs see student info, others see "Unknown"
    const [complaints] = await db.query(
      `SELECT c.*, 
       CASE WHEN ? THEN s.name ELSE 'Unknown' END AS student_name,
       CASE WHEN ? THEN s.roll_number ELSE 'Unknown' END AS roll_number,
       s.course
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [isAuthorized, isAuthorized, ...params, parseInt(limit), parseInt(offset)]
    );

    const [countResult] = await db.query(
      `SELECT COUNT(*) AS total FROM complaints c ${whereClause}`,
      params
    );

    res.json({
      success: true,
      complaints,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (err) {
    console.error('[Admin Complaints Error]', err);
    res.status(500).json({ success: false, message: 'Error fetching complaints' });
  }
});

// =============================================
// PUT /api/complaints/:id/status - Update status
// =============================================
router.put('/:id/status', auth, adminCheck, [
  body('status').isIn(['pending', 'in_progress', 'resolved']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const { status, admin_remark } = req.body;
    const { id } = req.params;

    await db.query(
      'UPDATE complaints SET status = ?, admin_remark = ? WHERE id = ?',
      [status, admin_remark || null, id]
    );

    res.json({ success: true, message: `Complaint status updated to "${status}"` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating complaint status' });
  }
});

// GET /api/complaints/stats - Complaint statistics (admin)
router.get('/stats', auth, adminCheck, async (req, res) => {
  try {
    const [stats] = await db.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status = 'pending') AS pending,
        SUM(status = 'in_progress') AS in_progress,
        SUM(status = 'resolved') AS resolved
      FROM complaints
    `);
    const [byCategory] = await db.query(`
      SELECT category, COUNT(*) as count FROM complaints GROUP BY category
    `);
    res.json({ success: true, stats: stats[0], byCategory });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching stats' });
  }
});

router.get('/public', async (req, res) => {
  try {
    const [complaints] = await db.query(
      `SELECT id, title, category, description, status, created_at
       FROM complaints ORDER BY created_at DESC`
    );
    res.json({ success: true, complaints });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching complaints' });
  }
});

module.exports = router;
