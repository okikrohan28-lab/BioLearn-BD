const express = require('express');
const {
  getQuizAttempts,
  getMonitoringMetrics,
  getAttemptDetails,
  getAnalyticsSummary,
} = require('../controllers/adminMonitoring.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Strict administrator role authorization
const adminRoles = ['admin', 'superadmin', 'content_manager'];

router.get('/attempts', authenticate, authorize(...adminRoles), getQuizAttempts);
router.get('/metrics', authenticate, authorize(...adminRoles), getMonitoringMetrics);
router.get('/analytics', authenticate, authorize(...adminRoles), getAnalyticsSummary);
router.get('/attempts/:attemptId', authenticate, authorize(...adminRoles), getAttemptDetails);

module.exports = router;
