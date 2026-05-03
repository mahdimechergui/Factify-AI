const rateLimit = require('express-rate-limit');

// Rate limiter for AI analysis endpoints: 20 requests per minute per IP
const aiRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20,
    message: {
        success: false,
        message: 'Too many analysis requests. Please wait a moment and try again.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { aiRateLimiter };
