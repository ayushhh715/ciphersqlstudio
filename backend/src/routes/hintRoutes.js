const express = require('express');
const { getHint } = require('../controllers/hintController');
const { optionalAuth } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const router = express.Router();

// Hint rate limit - more restrictive to control LLM API costs
const hintLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: { error: 'Too many hint requests. Please wait before asking for another hint.' },
});

router.post('/', hintLimiter, optionalAuth, getHint);

module.exports = router;
