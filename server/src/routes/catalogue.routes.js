const express = require('express');
const { getCatalogue, getCurriculumProgress } = require('../controllers/catalogue.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', optionalAuth, getCatalogue);
router.get('/curriculum-progress', authenticate, authorize('admin'), getCurriculumProgress);

module.exports = router;
