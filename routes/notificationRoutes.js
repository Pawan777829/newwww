/**
 * Notification Routes
 * POST /api/notifications          - Send notification (admin)
 * GET  /api/notifications          - Student's notifications
 * PUT  /api/notifications/:id/read - Mark as read
 * GET  /api/notifications/unread-count - Unread count badge
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const auth = require('../middleware/auth');
const adminCheck = require('../middleware/admin');

// POST /api/notifications - Admin sends notification
router.post('/', auth, adminCheck, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('type').optional().isIn(['info', 'warning', 'success', 'urgent'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, message, type = 'info', student_id, is_broadcast } = req.body;
    const isBroadcast = is_broadcast === true || is_broadcast === 'true' ? 1 : 0;

    if (isBroadcast) {
      // Send to all students
      const [students] = await db.query('SELECT id FROM students WHERE is_active = 1');
      if (students.length > 0) {
        const values = students.map(s => [s.id, req.user.id, title, message, type, 1]);
        await db.query(
          'INSERT INTO notifications (student_id, sent_by, title, message, type, is_broadcast) VALUES ?',
          [values]
        );
      }
      return res.status(201).json({
        success: true,
        message: `Broadcast notification sent to ${students.length} students`
      });
    }

    // Send to specific student
    if (!student_id) {
      return res.status(400).json({ success: false, message: 'student_id required for targeted notification' });
    }

    await db.query(
      'INSERT INTO notifications (student_id, sent_by, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [student_id, req.user.id, title, message, type]
    );

    res.status(201).json({ success: true, message: 'Notification sent successfully' });
  } catch (err) {
    console.error('[Notification Error]', err);
    res.status(500).json({ success: false, message: 'Error sending notification' });
  }
});

// GET /api/notifications - Student's notifications
router.get('/', auth, async (req, res) => {
  try {
    const [notifications] = await db.query(
      `SELECT n.*, a.name AS sent_by_name
       FROM notifications n
       LEFT JOIN admins a ON n.sent_by = a.id
       WHERE n.student_id = ?
       ORDER BY n.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

// GET /api/notifications/unread-count
router.get('/unread-count', auth, async (req, res) => {
  try {
    const [result] = await db.query(
      'SELECT COUNT(*) AS count FROM notifications WHERE student_id = ? AND is_read = 0',
      [req.user.id]
    );
    res.json({ success: true, count: result[0].count });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching count' });
  }
});

// PUT /api/notifications/:id/read - Mark as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND student_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true, message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error marking notification' });
  }
});

// PUT /api/notifications/mark-all-read - Mark all as read
router.put('/mark-all-read', auth, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = 1 WHERE student_id = ?',
      [req.user.id]
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating notifications' });
  }
});

// GET /api/notifications/admin/all - All notifications (admin view)
router.get('/admin/all', auth, adminCheck, async (req, res) => {
  try {
    const [notifications] = await db.query(
      `SELECT n.*, a.name AS sent_by_name, s.name AS student_name
       FROM notifications n
       LEFT JOIN admins a ON n.sent_by = a.id
       LEFT JOIN students s ON n.student_id = s.id
       ORDER BY n.created_at DESC LIMIT 100`
    );
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

module.exports = router;
