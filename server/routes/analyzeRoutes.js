const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const { analyzeContent } = require('../controllers/analyzeController');
const protect = require('../middleware/authMiddleware');

router.post('/', protect, upload.single('file'), analyzeContent);

module.exports = router;
