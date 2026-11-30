const express = require('express');
const { getStudentProgress, getPerformanceReport } = require('../controllers/progress.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Student-only progress tracking
router.get('/student', authenticate, authorize('student'), getStudentProgress);
router.get('/report', authenticate, authorize('student'), getPerformanceReport);
router.get('/', authenticate, authorize('student'), getStudentProgress);

module.exports = router;
