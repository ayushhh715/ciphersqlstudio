const express = require('express');
const { executeQuery, getSampleData, getAttempts } = require('../controllers/queryController');
const { optionalAuth, protect } = require('../middleware/auth');

const router = express.Router();

// Execute query - optional auth (authenticated users get attempt persistence)
router.post('/execute', optionalAuth, executeQuery);

// Get sample data for an assignment's tables
router.get('/sampledata/:assignmentId', optionalAuth, getSampleData);

// Get user's past attempts (requires auth)
router.get('/attempts/:assignmentId', protect, getAttempts);

module.exports = router;
