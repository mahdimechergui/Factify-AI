const Groq = require('groq-sdk');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const apiKey = process.env.GROQ_API_KEY;

const groq = new Groq({
  apiKey: apiKey,
});

/**
 * Analyze text content using Groq AI
 */
async function analyzeContent(content, type = 'text') {
  try {
    console.log(`🤖 Groq analyzing ${type} with Llama 3.3...`);
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an AI fact-checker. Analyze the following content and determine its credibility. You MUST return a JSON object with: credibilityScore (number 0-100), riskLevel (string: reliable, suspicious, or high-risk), and reasoning (string explanation).',
        },
        {
          role: 'user',
          content: `Analyze this ${type} and return ONLY a JSON object: ${content}`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    return JSON.parse(chatCompletion.choices[0].message.content);
  } catch (error) {
    console.error(`❌ Groq ${type} Analysis Error:`, error.message);
    return {
      credibilityScore: 50,
      riskLevel: 'suspicious',
      reasoning: `Analysis incomplete due to service error: ${error.message}`,
    };
  }
}

/**
 * Analyze image content using Groq Vision AI with robust fallback
 */
async function analyzeImageVision(imagePath) {
  try {
    console.log('👁️ Groq attempting Vision analysis...');
    const base64Image = fs.readFileSync(imagePath, { encoding: 'base64' });
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: [
            { 
              type: 'text', 
              text: 'Analyze this image for credibility and manipulation. Return a JSON object with: credibilityScore (0-100), riskLevel (reliable, suspicious, high-risk), and reasoning.' 
            },
            { 
              type: 'image_url', 
              image_url: { url: `data:image/jpeg;base64,${base64Image}` } 
            }
          ],
        },
      ],
      model: 'llama-3.2-11b-vision-preview',
      response_format: { type: 'json_object' },
    });

    return JSON.parse(chatCompletion.choices[0].message.content);
  } catch (error) {
    console.error('❌ Groq Vision Primary Failed. Exact Error:', error.message);
    
    // Fallback: Textual/Contextual Analysis
    console.log('🔄 Switching to Contextual Analysis fallback...');
    const fileName = path.basename(imagePath);
    return await analyzeContent(`[Image Analysis Fallback] Context: This is an image file named "${fileName}". Based on this context, provide a general safety assessment.`, 'image');
  }
}

module.exports = {
  groq,
  analyzeContent,
  analyzeImageVision,
};
