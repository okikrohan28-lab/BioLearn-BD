const express = require('express');
const {
  getSubtopics,
  getSubtopicById,
  createSubtopic,
  updateSubtopic,
  deleteSubtopic,
} = require('../controllers/subtopic.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { subtopicSchema } = require('../utils/validators');

const router = express.Router();

// Public / Student
router.get('/', optionalAuth, getSubtopics);
router.get('/:id', optionalAuth, getSubtopicById);

// Admin only routes
router.post('/', authenticate, authorize('admin'), validate(subtopicSchema), createSubtopic);
router.put('/:id', authenticate, authorize('admin'), updateSubtopic);
router.delete('/:id', authenticate, authorize('admin'), deleteSubtopic);

module.exports = router;
