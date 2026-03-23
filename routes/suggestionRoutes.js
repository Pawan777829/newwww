/**
 * Suggestion Routes
 * POST /api/suggestions             - Create suggestion (student)
 * GET  /api/suggestions             - List all approved suggestions
 * GET  /api/suggestions/my          - Student's own suggestions
 * GET  /api/suggestions/all         - All suggestions (admin)
 * PUT  /api/suggestions/:id/approve - Approve suggestion (admin)
 * PUT  /api/suggestions/:id/reject  - Reject suggestion (admin)
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const auth = require('../middleware/auth');
const adminCheck = require('../middleware/admin');

// POST /api/suggestions - Create
router.post('/', auth, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('category').trim().notEmpty().withMessage('Category is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, category } = req.body;
    const [result] = await db.query(
      'INSERT INTO suggestions (student_id, title, description, category) VALUES (?, ?, ?, ?)',
      [req.user.id, title, description, category]
    );

    res.status(201).json({
      success: true,
      message: 'Suggestion submitted! Admin will review it shortly.',
      suggestionId: result.insertId
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error submitting suggestion' });
  }
});

// GET /api/suggestions - Approved suggestions for voting
router.get('/', auth, async (req, res) => {
  try {
    const [suggestions] = await db.query(
      `SELECT s.*, st.name AS author_name,
        (SELECT COUNT(*) FROM votes v WHERE v.suggestion_id = s.id AND v.vote_type = 'support') AS support_count,
        (SELECT COUNT(*) FROM votes v WHERE v.suggestion_id = s.id AND v.vote_type = 'oppose') AS oppose_count,
        (SELECT vote_type FROM votes v WHERE v.suggestion_id = s.id AND v.student_id = ?) AS my_vote
       FROM suggestions s
       LEFT JOIN students st ON s.student_id = st.id
       WHERE s.status = 'approved'
       ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching suggestions' });
  }
});

// GET /api/suggestions/my - Student's suggestions
router.get('/my', auth, async (req, res) => {
  try {
    const [suggestions] = await db.query(
      `SELECT s.*,
        (SELECT COUNT(*) FROM votes v WHERE v.suggestion_id = s.id AND v.vote_type = 'support') AS support_count,
        (SELECT COUNT(*) FROM votes v WHERE v.suggestion_id = s.id AND v.vote_type = 'oppose') AS oppose_count
       FROM suggestions s WHERE s.student_id = ? ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching your suggestions' });
  }
});

// GET /api/suggestions/all - All suggestions (admin)
router.get('/all', auth, adminCheck, async (req, res) => {
  try {
    const [suggestions] = await db.query(
      `SELECT s.*, st.name AS author_name, st.roll_number,
        (SELECT COUNT(*) FROM votes v WHERE v.suggestion_id = s.id AND v.vote_type = 'support') AS support_count,
        (SELECT COUNT(*) FROM votes v WHERE v.suggestion_id = s.id AND v.vote_type = 'oppose') AS oppose_count
       FROM suggestions s
       LEFT JOIN students st ON s.student_id = st.id
       ORDER BY s.created_at DESC`
    );
    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching suggestions' });
  }
});

// PUT /api/suggestions/:id/approve - Admin approve
router.put('/:id/approve', auth, adminCheck, async (req, res) => {
  try {
    await db.query(
      'UPDATE suggestions SET status = "approved", approved_by = ?, approved_at = NOW() WHERE id = ?',
      [req.user.id, req.params.id]
    );
    res.json({ success: true, message: 'Suggestion approved and opened for voting!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error approving suggestion' });
  }
});

// PUT /api/suggestions/:id/reject - Admin reject
router.put('/:id/reject', auth, adminCheck, async (req, res) => {
  try {
    await db.query('UPDATE suggestions SET status = "rejected" WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Suggestion rejected.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error rejecting suggestion' });
  }
});

module.exports = router;
