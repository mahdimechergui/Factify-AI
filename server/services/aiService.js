const fs = require('fs');
const path = require('path');
const axios = require('axios');
const supabase = require('../config/supabase');
const { analyzeContent } = require('./groq');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegPath);

// Pipeline for local transcription (loaded on demand)
let transcriber = null;

// =============================================
// Helper: Transcribe Audio Locally (Whisper)
// =============================================
async function transcribeAudioLocal(filePath) {
    try {
        console.log('Starting local audio transcription...');
        const { pipeline } = await import('@xenova/transformers');

        if (!transcriber) {
            console.log('Loading Whisper model (Xenova/whisper-tiny)...');
            transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {
                quantized: true,
            });
        }

        const wavPath = filePath.replace(path.extname(filePath), '_temp_16k.wav');

        await new Promise((resolve, reject) => {
            ffmpeg(filePath)
                .toFormat('wav')
                .audioFrequency(16000)
                .audioChannels(1)
                .on('end', resolve)
                .on('error', reject)
                .save(wavPath);
        });

        console.log('Transcribing...');
        const result = await transcriber(wavPath);

        if (fs.existsSync(wavPath)) fs.unlinkSync(wavPath);
        return result.text;
    } catch (err) {
        console.error('Local transcription failed:', err);
        throw new Error(`Transcription failed: ${err.message}`);
    }
}

// =============================================
// Public API methods
// =============================================

async function analyzeText(text) {
    return await analyzeContent(text, 'text');
}

async function analyzeImage(filePath) {
    const { analyzeImageVision } = require('./groq');
    return await analyzeImageVision(filePath);
}

async function analyzeAudio(filePath) {
    const transcription = await transcribeAudioLocal(filePath);
    const result = await analyzeContent(transcription, 'audio');
    result.transcription = transcription;
    return result;
}

async function analyzeVideo(filePath) {
    // Simple implementation: extract audio and transcribe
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

        const transcription = await transcribeAudioLocal(audioPath);
        if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);

        const result = await analyzeContent(transcription, 'video');
        result.transcription = transcription;
        return result;
    } catch (err) {
        if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);
        throw err;
    }
}

async function analyzeUrl(url) {
    let pageContent = '';
    try {
        const response = await axios.get(url, { timeout: 15000 });
        pageContent = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
        pageContent = pageContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().substring(0, 4000);
    } catch (err) {
        pageContent = `URL content fetch failed: ${err.message}`;
    }

    return await analyzeContent(`URL: ${url}\nContent: ${pageContent}`, 'link');
}

// =============================================
// Database methods (Supabase)
// =============================================

async function saveResult(userId, type, originalInput, result) {
    try {
        const { data, error } = await supabase
            .from('analyses')
            .insert({
                user_id: userId,
                type: type === 'link' ? 'link' : type, // Map 'link' if necessary
                content: originalInput.substring(0, 5000),
                credibility_score: result.credibilityScore,
                risk_level: result.riskLevel,
                reasoning: result.reasoning,
                full_result: result
            })
            .select();

        if (error) throw error;
        return data[0].id;
    } catch (err) {
        console.error('Error saving to Supabase:', err);
        throw err;
    }
}

async function getHistory(userId) {
    try {
        const { data, error } = await supabase
            .from('analyses')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    } catch (err) {
        console.error('Error fetching from Supabase:', err);
        throw err;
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
