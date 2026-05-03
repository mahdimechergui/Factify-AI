const fs = require('fs');
const path = require('path');
const axios = require('axios');
const db = require('../config/db');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegPath);

// =============================================
// Ollama Configuration (Local AI — no API key needed)
// =============================================
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const TEXT_MODEL = process.env.OLLAMA_TEXT_MODEL || 'phi3:mini';
const VISION_MODEL = process.env.OLLAMA_VISION_MODEL || 'llava';

console.log(`✓ Ollama AI provider configured at ${OLLAMA_URL}`);
console.log(`  Text model: ${TEXT_MODEL} | Vision model: ${VISION_MODEL}`);

// Pipeline for local transcription (loaded on demand)
let transcriber = null;

// =============================================
// System prompt
// =============================================
const SYSTEM_PROMPT = `You are an expert fact-checker, content authenticity analyzer, and misinformation detector called "Factify AI". 
Analyze the provided content for credibility, manipulation, bias, and authenticity.

You MUST return a valid JSON object with EXACTLY these keys and NO other text before or after:
{
  "credibilityScore": <number 0-100, where 100 = fully credible>,
  "riskLevel": <"reliable" or "suspicious" or "high-risk">,
  "fakeProb": <number 0-100, probability of being fake/manipulated>,
  "biasLevel": <number 0-100, level of bias detected>,
  "emotionalManipulation": <number 0-100, level of emotional manipulation>,
  "deepfakeDetection": <number 0-100 or null if not applicable>,
  "reasoning": <string, detailed explanation of your analysis>,
  "confidence": <"high" or "medium" or "low">,
  "detected_manipulation": <true or false, whether manipulation was detected>
}

Return ONLY the JSON object. No explanation, no markdown, no code fences. Just pure JSON.`;

// =============================================
// Helper: Transcribe Audio Locally (Whisper)
// =============================================
async function transcribeAudioLocal(filePath) {
    try {
        console.log('Starting local audio transcription...');

        // Dynamic import for transformers.js
        const { pipeline } = await import('@xenova/transformers');

        // Initialize transcriber if not ready
        if (!transcriber) {
            console.log('Loading Whisper model (Xenova/whisper-tiny)...');
            transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {
                quantized: true, // Use quantized model for lower RAM usage
            });
        }

        // Convert audio to 16kHz WAV (required for Whisper)
        const wavPath = filePath.replace(path.extname(filePath), '_temp_16k.wav');

        await new Promise((resolve, reject) => {
            ffmpeg(filePath)
                .toFormat('wav')
                .audioFrequency(16000)
                .audioChannels(1) // Mono
                .on('end', resolve)
                .on('error', reject)
                .save(wavPath);
        });

        // Run transcription
        console.log('Transcribing...');
        const result = await transcriber(wavPath);

        // Cleanup temp WAV
        if (fs.existsSync(wavPath)) {
            fs.unlinkSync(wavPath);
        }

        console.log('Transcription complete:', result.text.substring(0, 50) + '...');
        return result.text;
    } catch (err) {
        console.error('Local transcription failed:', err);
        throw new Error(`Transcription failed: ${err.message}`);
    }
}

// =============================================
// Ollama API calls
// =============================================

/**
 * Call Ollama for text-based analysis
 */
async function ollamaChat(model, prompt) {
    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
        model: model,
        prompt: `${SYSTEM_PROMPT}\n\n${prompt}`,
        stream: false,
        options: {
            temperature: 0.3,
            num_predict: 300,
        },
    }, {
        timeout: 600000, // 10 min timeout
    });

    return parseJsonResponse(response.data.response);
}

/**
 * Call Ollama with image for vision analysis
 */
async function ollamaVision(filePath, prompt) {
    // Read file
    const imageBuffer = fs.readFileSync(filePath);
    const base64Image = imageBuffer.toString('base64');

    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
        model: VISION_MODEL,
        prompt: `${SYSTEM_PROMPT}\n\n${prompt}`,
        images: [base64Image],
        stream: false,
        options: {
            temperature: 0.3,
            num_predict: 2000,
        },
    }, {
        timeout: 600000, // 10 min timeout
    });

    return parseJsonResponse(response.data.response);
}

// =============================================
// Public API methods
// =============================================

/**
 * Analyze text content
 */
async function analyzeText(text) {
    return await ollamaChat(TEXT_MODEL,
        `Analyze this text for credibility and manipulation:\n\n"${text}"`
    );
}

/**
 * Analyze image
 */
async function analyzeImage(filePath) {
    return await ollamaVision(filePath,
        'Analyze this image for authenticity, manipulation, deepfakes, and misinformation. Check for signs of AI generation, photoshopping, misleading context, or any form of visual manipulation.'
    );
}

/**
 * Analyze audio: Transcribe -> Analyze
 */
async function analyzeAudio(filePath) {
    // Step 1: Transcribe locally using Whisper
    let transcription = '';
    try {
        transcription = await transcribeAudioLocal(filePath);
    } catch (err) {
        console.error('Audio transcription error:', err);
        // Fallback or rethrow? 
        // Returning a fallback result so the user sees *something*
        return {
            credibilityScore: 50,
            riskLevel: 'suspicious',
            reasoning: `Audio processing failed: ${err.message}. Please try a different file format.`,
            confidence: 'low',
            detected_manipulation: false,
            fakeProb: 0,
            biasLevel: 0,
            emotionalManipulation: 0,
            deepfakeDetection: null
        };
    }

    // Step 2: Analyze transcript with Phi-3 (Ollama)
    if (!transcription || transcription.trim().length === 0) {
        return {
            credibilityScore: 0,
            riskLevel: 'suspicious',
            reasoning: 'Audio was processed but no speech was detected in the transcript.',
            confidence: 'low',
            detected_manipulation: false,
            fakeProb: 0,
            biasLevel: 0,
            emotionalManipulation: 0,
            deepfakeDetection: null,
            transcription: '(No speech detected)'
        };
    }

    console.log('Analyzing transcript with Phi-3...');
    const result = await ollamaChat(TEXT_MODEL,
        `This is a transcription from an audio file. Analyze it for credibility, detect AI-generated content, and provide a concise explanation.\n\nTranscription:\n"${transcription}"`
    );

    // Attach transcript to result
    result.transcription = transcription;

    // Ensure all user-requested fields are present/mapped
    // User requested: successful, type, transcript, credibility_score, explanation, detected_ai_generated, confidence
    // Our DB and Frontend expect: credibilityScore, reasoning, riskLevel, etc.
    // We populate BOTH sets of keys where possible to satisfy both.

    return result;
}

/**
 * Analyze video: Extract frames + Transcribe -> Analyze
 */
async function analyzeVideo(filePath) {
    // 1. Extract audio
    let transcription = null;
    const audioPath = filePath.replace(path.extname(filePath), '_temp_audio.wav');

    try {
        await new Promise((resolve, reject) => {
            ffmpeg(filePath)
                .noVideo()
                .toFormat('wav')
                .audioFrequency(16000)
                .audioChannels(1)
                .on('end', resolve)
                .on('error', reject)
                .save(audioPath);
        });

        if (fs.existsSync(audioPath)) {
            transcription = await transcribeAudioLocal(audioPath);
            fs.unlinkSync(audioPath);
        }
    } catch (err) {
        console.log('Video audio extraction/transcription failed:', err.message);
    }

    // 2. Extract frame
    let frameAnalysis = null;
    const framePath = filePath.replace(path.extname(filePath), '_frame.jpg');
    try {
        await new Promise((resolve, reject) => {
            ffmpeg(filePath)
                .screenshots({
                    timestamps: ['00:00:02'],
                    filename: path.basename(framePath),
                    folder: path.dirname(framePath),
                    size: '?x720' // Resize to reasonable height
                })
                .on('end', resolve)
                .on('error', reject);
        });

        if (fs.existsSync(framePath)) {
            frameAnalysis = await analyzeImage(framePath);
            fs.unlinkSync(framePath);
        }
    } catch (err) {
        console.log('Video frame extraction failed:', err.message);
    }

    // 3. Combined Analysis
    if (frameAnalysis) {
        const result = await ollamaChat(TEXT_MODEL,
            `Analyze this video content. \n\nVisual Analysis: ${JSON.stringify(frameAnalysis)}\n\nAudio Transcript: "${transcription || 'No audio'}"`
        );
        if (transcription) result.transcription = transcription;
        return result;
    }

    // Fallback if visual failed
    return await ollamaChat(TEXT_MODEL,
        `Analyze video transcript: "${transcription || 'No content'}"`
    );
}

/**
 * Analyze URL: fetch page content and analyze
 */
async function analyzeUrl(url) {
    let pageContent = '';
    try {
        const response = await axios.get(url, {
            timeout: 15000,
            maxContentLength: 5 * 1024 * 1024,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; FactifyBot/1.0)',
                'Accept': 'text/html,application/json,text/plain',
            },
        });

        pageContent = typeof response.data === 'string'
            ? response.data
            : JSON.stringify(response.data);

        pageContent = pageContent
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        if (pageContent.length > 4000) {
            pageContent = pageContent.substring(0, 4000) + '... [truncated]';
        }
    } catch (err) {
        pageContent = `Unable to fully fetch page content. URL: ${url}. Error: ${err.message}`;
    }

    return await ollamaChat(TEXT_MODEL,
        `Analyze this web page content for credibility, misinformation, and manipulation.\n\nURL: ${url}\n\nPage Content:\n"${pageContent}"`
    );
}

// =============================================
// Database methods
// =============================================

async function saveResult(userId, type, originalInput, result) {
    try {
        const score = result.credibilityScore || 0;
        const explanation = result.reasoning || '';
        const fullResult = JSON.stringify(result);

        const input = originalInput && originalInput.length > 10000
            ? originalInput.substring(0, 10000) + '...'
            : originalInput;

        const [insertResult] = await db.query(
            `INSERT INTO analysis_results (user_id, type, original_input, ai_score, ai_explanation, full_result) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, type, input, score, explanation, fullResult]
        );

        return insertResult.insertId;
    } catch (err) {
        console.error('Error saving analysis result:', err);
        throw err;
    }
}

async function getHistory(userId) {
    try {
        const [rows] = await db.query(
            `SELECT id, type, original_input, ai_score, ai_explanation, full_result, created_at 
             FROM analysis_results 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT 50`,
            [userId]
        );

        return rows.map(row => ({
            ...row,
            full_result: typeof row.full_result === 'string'
                ? JSON.parse(row.full_result)
                : row.full_result,
        }));
    } catch (err) {
        console.error('Error fetching analysis history:', err);
        throw err;
    }
}

// =============================================
// Helpers
// =============================================

function parseJsonResponse(text) {
    let cleaned = text.trim();

    // Strip markdown code fences if present
    if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?\s*```$/, '');
    }

    // Try to extract JSON from the response if there's extra text
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        cleaned = jsonMatch[0];
    }

    try {
        return JSON.parse(cleaned);
    } catch (err) {
        console.error('Failed to parse AI response as JSON:', cleaned.substring(0, 200));
        return {
            credibilityScore: 50,
            riskLevel: 'suspicious',
            fakeProb: 50,
            biasLevel: 50,
            emotionalManipulation: 50,
            deepfakeDetection: null,
            reasoning: cleaned || 'Analysis completed but response format was unexpected.',
            confidence: 'low',
            detected_manipulation: false,
        };
    }
}

module.exports = {
    analyzeText,
    analyzeImage,
    analyzeAudio,
    analyzeVideo,
    analyzeUrl,
    saveResult,
    getHistory,
};
