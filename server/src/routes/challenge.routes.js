const express = require('express');
const {
  getChallenges,
  getChallengeById,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getChallengeQuestions,
  addChallengeQuestion,
  bulkAddChallengeQuestions,
  updateChallengeQuestion,
  deleteChallengeQuestion,
  startChallenge,
  submitChallenge,
} = require('../controllers/challenge.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', optionalAuth, getChallenges);
router.get('/:id', optionalAuth, getChallengeById);
router.post('/', authenticate, authorize('admin'), createChallenge);
router.put('/:id', authenticate, authorize('admin'), updateChallenge);
router.delete('/:id', authenticate, authorize('admin'), deleteChallenge);

// Admin Question Management for Challenge
router.get('/:id/questions', authenticate, authorize('admin'), getChallengeQuestions);
router.post('/:id/questions', authenticate, authorize('admin'), addChallengeQuestion);
router.post('/:id/questions/bulk', authenticate, authorize('admin'), bulkAddChallengeQuestions);
router.put('/:id/questions/:questionId', authenticate, authorize('admin'), updateChallengeQuestion);
router.delete('/:id/questions/:questionId', authenticate, authorize('admin'), deleteChallengeQuestion);

// Student endpoints
router.get('/:id/start', authenticate, authorize('student'), startChallenge);
router.post('/:id/submit', authenticate, authorize('student'), submitChallenge);

module.exports = router;
