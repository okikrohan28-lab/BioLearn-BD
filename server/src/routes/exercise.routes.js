const express = require('express');
const {
  getTopicExercises,
  getAdminTopicExercises,
  submitTopicExercises,
  createExercise,
  createBulkExercises,
  updateExercise,
  deleteExercise,
} = require('../controllers/exercise.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

// Student read (public/guest allowed) & authenticated submit
router.get('/topic/:topicId', optionalAuth, getTopicExercises);
router.post('/topic/:topicId/submit', authenticate, submitTopicExercises);

// Admin-only management
router.get('/admin/topic/:topicId', authenticate, authorize('admin'), getAdminTopicExercises);
router.post('/', authenticate, authorize('admin'), createExercise);
router.post('/bulk', authenticate, authorize('admin'), createBulkExercises);
router.put('/:id', authenticate, authorize('admin'), updateExercise);
router.delete('/:id', authenticate, authorize('admin'), deleteExercise);

module.exports = router;
