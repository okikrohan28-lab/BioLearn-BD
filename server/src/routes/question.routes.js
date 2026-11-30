const express = require('express');
const {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  createBulkQuestions,
  generateAiQuestions,
  saveDraftQuestions,
  getDraftQuestions,
  approveQuestion,
  bulkApproveDraftQuestions,
} = require('../controllers/question.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Admin-only AI Question Generation & Review Routes (Deliverables 3.5 & 3.6)
router.post('/ai/generate', authenticate, authorize('admin'), generateAiQuestions);
router.post('/ai/save-drafts', authenticate, authorize('admin'), saveDraftQuestions);
router.get('/drafts', authenticate, authorize('admin'), getDraftQuestions);
router.put('/:id/approve', authenticate, authorize('admin'), approveQuestion);
router.post('/drafts/bulk-approve', authenticate, authorize('admin'), bulkApproveDraftQuestions);

// All question management is admin-only
router.get('/', authenticate, authorize('admin'), getQuestions);
router.post('/bulk', authenticate, authorize('admin'), createBulkQuestions);
router.post('/', authenticate, authorize('admin'), createQuestion);
router.put('/:id', authenticate, authorize('admin'), updateQuestion);
router.delete('/:id', authenticate, authorize('admin'), deleteQuestion);

module.exports = router;
