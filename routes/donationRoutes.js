/**
 * Donation Routes
 * POST /api/donations     - Submit donation (student)
 * GET  /api/donations     - All donations (admin)
 * GET  /api/donations/list - Public donation listings
 * PUT  /api/donations/:id/status - Update donation status (admin)
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const auth = require('../middleware/auth');
const adminCheck = require('../middleware/admin');

// POST /api/donations - Submit donation
router.post('/', auth, [
  body('item_name').trim().notEmpty().withMessage('Item name is required'),
  body('item_category').isIn(['books', 'clothes', 'study_materials', 'electronics', 'other']).withMessage('Invalid category'),
  body('description').trim().isLength({ min: 5 }).withMessage('Description is required'),
  body('contact_name').trim().notEmpty().withMessage('Contact name is required'),
  body('contact_email').isEmail().withMessage('Valid contact email required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { item_name, item_category, description, contact_name, contact_email, contact_phone } = req.body;

    const [result] = await db.query(
      'INSERT INTO donations (student_id, item_name, item_category, description, contact_name, contact_email, contact_phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, item_name, item_category, description, contact_name, contact_email, contact_phone || null]
    );

    res.status(201).json({
      success: true,
      message: 'Donation listed successfully! Thank you for your generosity.',
      donationId: result.insertId
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error submitting donation' });
  }
});

// GET /api/donations/list - Public browsable listings
router.get('/list', auth, async (req, res) => {
  try {
    const { category } = req.query;
    let whereClause = 'WHERE d.status = "available"';
    const params = [];
    if (category) { whereClause += ' AND d.item_category = ?'; params.push(category); }

    const [donations] = await db.query(
      `SELECT d.id, d.item_name, d.item_category, d.description,
        d.contact_name, d.contact_email, d.contact_phone, d.status, d.created_at
       FROM donations d ${whereClause} ORDER BY d.created_at DESC`,
      params
    );
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching donations' });
  }
});

// GET /api/donations - All donations (admin)
router.get('/', auth, adminCheck, async (req, res) => {
  try {
    const [donations] = await db.query(
      `SELECT d.*, s.name AS donor_name, s.roll_number
       FROM donations d
       LEFT JOIN students s ON d.student_id = s.id
       ORDER BY d.created_at DESC`
    );
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching donations' });
  }
});

// PUT /api/donations/:id/status - Admin update status
router.put('/:id/status', auth, adminCheck, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['available', 'claimed', 'fulfilled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    await db.query('UPDATE donations SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Donation status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating donation' });
  }
});

module.exports = router;
