/**
 * Vote Routes
 * POST /api/votes            - Cast or change a vote
 * GET  /api/votes/:suggestionId - Get vote counts for a suggestion
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const auth = require('../middleware/auth');

// POST /api/votes - Cast vote
router.post('/', auth, [
  body('suggestion_id').isInt().withMessage('Valid suggestion ID required'),
  body('vote_type').isIn(['support', 'oppose']).withMessage('Vote type must be support or oppose')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { suggestion_id, vote_type } = req.body;

    // Check suggestion exists and is approved
    const [suggestions] = await db.query(
      'SELECT id, status FROM suggestions WHERE id = ?',
      [suggestion_id]
    );
    if (!suggestions.length) {
      return res.status(404).json({ success: false, message: 'Suggestion not found' });
    }
    if (suggestions[0].status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Voting only available for approved suggestions' });
    }

    // Upsert vote (change if already voted)
    await db.query(
      `INSERT INTO votes (suggestion_id, student_id, vote_type)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE vote_type = ?`,
      [suggestion_id, req.user.id, vote_type, vote_type]
    );

    // Get updated counts
    const [counts] = await db.query(
      `SELECT
         SUM(vote_type = 'support') AS support_count,
         SUM(vote_type = 'oppose') AS oppose_count
       FROM votes WHERE suggestion_id = ?`,
      [suggestion_id]
    );

    res.json({
      success: true,
      message: `Your vote "${vote_type}" has been recorded!`,
      votes: counts[0]
    });
  } catch (err) {
    console.error('[Vote Error]', err);
    res.status(500).json({ success: false, message: 'Error casting vote' });
  }
});

// GET /api/votes/:suggestionId - Get vote counts
router.get('/:suggestionId', auth, async (req, res) => {
  try {
    const [counts] = await db.query(
      `SELECT
         SUM(vote_type = 'support') AS support_count,
         SUM(vote_type = 'oppose') AS oppose_count,
         COUNT(*) AS total
       FROM votes WHERE suggestion_id = ?`,
      [req.params.suggestionId]
    );
    const [myVote] = await db.query(
      'SELECT vote_type FROM votes WHERE suggestion_id = ? AND student_id = ?',
      [req.params.suggestionId, req.user.id]
    );

    res.json({
      success: true,
      votes: counts[0],
      my_vote: myVote.length ? myVote[0].vote_type : null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching votes' });
  }
});

module.exports = router;
