const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const protect = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const aiService = require('../services/aiService');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration with file type validation
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter for allowed types
const fileFilter = (allowedTypes) => (req, file, cb) => {
    if (allowedTypes.some(type => file.mimetype.startsWith(type))) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
};

// Upload configs for each type
const imageUpload = multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
    fileFilter: fileFilter(['image/']),
});

const audioUpload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: fileFilter(['audio/']),
});

const videoUpload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
    fileFilter: fileFilter(['video/']),
});

// Helper: clean up uploaded file
const cleanupFile = (filePath) => {
    try {
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (err) {
        console.error('File cleanup error:', err.message);
    }
};

// Helper: format response
const formatResponse = (type, result) => ({
    success: true,
    type,
    credibility_score: result.credibilityScore || 0,
    explanation: result.reasoning || '',
    detected_manipulation: result.detected_manipulation || false,
    confidence: result.confidence || 'medium',
    // Also include full breakdown for frontend
    credibilityScore: result.credibilityScore || 0,
    riskLevel: result.riskLevel || 'suspicious',
    fakeProb: result.fakeProb || 0,
    biasLevel: result.biasLevel || 0,
    emotionalManipulation: result.emotionalManipulation || 0,
    deepfakeDetection: result.deepfakeDetection !== undefined ? result.deepfakeDetection : null,
    reasoning: result.reasoning || '',
    transcription: result.transcription || undefined,
});

// Apply rate limiting and auth to all routes
router.use(protect);
router.use(aiRateLimiter);

// =============================================
// POST /api/ai/analyze-text
// =============================================
router.post('/analyze-text', async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Text content is required for analysis.',
            });
        }

        if (text.length > 50000) {
            return res.status(400).json({
                success: false,
                message: 'Text is too long. Maximum 50,000 characters allowed.',
            });
        }

        const result = await aiService.analyzeText(text);
        
        // Save to history (non-blocking)
        try {
            await aiService.saveResult(req.user.id, 'text', text.substring(0, 500), result);
        } catch (saveError) {
            console.error('⚠️ History save failed (likely RLS):', saveError.message);
            // We continue anyway so the user gets their result
        }

        res.json(formatResponse('text', result));
    } catch (error) {
        console.error('Text analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze text. Please try again.',
            error: error.message,
        });
    }
});

// =============================================
// POST /api/ai/analyze-image
// =============================================
router.post('/analyze-image', imageUpload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Image file is required. Supported formats: JPG, PNG, GIF, WebP.',
            });
        }

        const result = await aiService.analyzeImage(req.file.path);
        
        try {
            await aiService.saveResult(req.user.id, 'image', req.file.originalname, result);
        } catch (saveError) {
            console.error('⚠️ History save failed:', saveError.message);
        }

        cleanupFile(req.file.path);
        res.json(formatResponse('image', result));
    } catch (error) {
        if (req.file) cleanupFile(req.file.path);
        console.error('Image analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze image. Please try again.',
            error: error.message,
        });
    }
});

// =============================================
// POST /api/ai/analyze-audio
// =============================================
router.post('/analyze-audio', audioUpload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Audio file is required. Supported formats: MP3, WAV, OGG, M4A.',
            });
        }

        const result = await aiService.analyzeAudio(req.file.path);
        
        try {
            await aiService.saveResult(req.user.id, 'audio', req.file.originalname, result);
        } catch (saveError) {
            console.error('⚠️ History save failed:', saveError.message);
        }

        cleanupFile(req.file.path);
        res.json(formatResponse('audio', result));
    } catch (error) {
        if (req.file) cleanupFile(req.file.path);
        console.error('Audio analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze audio. Please try again.',
            error: error.message,
        });
    }
});

// =============================================
// POST /api/ai/analyze-video
// =============================================
router.post('/analyze-video', videoUpload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Video file is required. Supported formats: MP4, AVI, MOV, WebM.',
            });
        }

        const result = await aiService.analyzeVideo(req.file.path);
        
        try {
            await aiService.saveResult(req.user.id, 'video', req.file.originalname, result);
        } catch (saveError) {
            console.error('⚠️ History save failed:', saveError.message);
        }

        cleanupFile(req.file.path);
        res.json(formatResponse('video', result));
    } catch (error) {
        if (req.file) cleanupFile(req.file.path);
        console.error('Video analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze video. Please try again.',
            error: error.message,
        });
    }
});

// =============================================
// POST /api/ai/analyze-url
// =============================================
router.post('/analyze-url', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url || url.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'URL is required for analysis.',
            });
        }

        // Basic URL validation
        try {
            new URL(url);
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Invalid URL format. Please provide a valid URL starting with http:// or https://',
            });
        }

        const result = await aiService.analyzeUrl(url);
        
        try {
            await aiService.saveResult(req.user.id, 'url', url, result);
        } catch (saveError) {
            console.error('⚠️ History save failed:', saveError.message);
        }

        res.json(formatResponse('url', result));
    } catch (error) {
        console.error('URL analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze URL. Please try again.',
            error: error.message,
        });
    }
});

// =============================================
// GET /api/ai/history
// =============================================
router.get('/history', async (req, res) => {
    try {
        const history = await aiService.getHistory(req.user.id);
        res.json({ success: true, data: history });
    } catch (error) {
        console.error('History fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch analysis history.',
            error: error.message,
        });
    }
});

// Multer error handler
router.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File is too large. Please upload a smaller file.',
            });
        }
        return res.status(400).json({
            success: false,
            message: `Upload error: ${err.message}`,
        });
    }
    if (err.message && err.message.startsWith('Invalid file type')) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
    next(err);
});

module.exports = router;
