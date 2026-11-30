const express = require('express');
const { getLeaderboard } = require('../controllers/leaderboard.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Protected for registered students
router.get('/', authenticate, authorize('student'), getLeaderboard);

module.exports = router;
