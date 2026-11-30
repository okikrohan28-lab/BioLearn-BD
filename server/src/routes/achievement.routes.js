const express = require('express');
const { getMyAchievements } = require('../controllers/achievement.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/my', authenticate, authorize('student'), getMyAchievements);
router.get('/', authenticate, authorize('student'), getMyAchievements);

module.exports = router;
