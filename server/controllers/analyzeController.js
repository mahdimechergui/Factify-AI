const OpenAI = require('openai');
const fs = require('fs');

const analyzeContent = async (req, res) => {
    try {
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        let contentToAnalyze = '';

        // Handle file upload or text input
        if (req.file) {
            // For now, we'll just use the filename and mock extraction or if it's text read it
            // In a real app, we'd use pdf-parse, tesseract, etc.
            // Here we will try to read if it's a text file, otherwise just analyze metadata
            try {
                if (req.file.mimetype.startsWith('text/') || req.file.originalname.endsWith('.txt')) {
                    contentToAnalyze = fs.readFileSync(req.file.path, 'utf8');
                } else {
                    contentToAnalyze = `File name: ${req.file.originalname}, Type: ${req.file.mimetype}. Please analyze the potential risk of this file type and name context.`;
                }
                // Clean up file
                fs.unlinkSync(req.file.path);
            } catch (e) {
                console.error('File read error', e);
                contentToAnalyze = `File name: ${req.file.originalname}.`;
            }
        } else if (req.body.text) {
            contentToAnalyze = req.body.text;
        } else {
            return res.status(400).json({ message: 'No content provided for analysis' });
        }

        const completion = await openai.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an expert fact-checker and content analyzer. Analyze the following content for credibility, risk, fake probability, bias, and emotional manipulation. Return a JSON object with the following keys: credibilityScore (0-100), riskLevel ('reliable', 'suspicious', 'high-risk'), fakeProb (0-100), biasLevel (0-100), emotionalManipulation (0-100), deepfakeDetection (0-100 or null), and reasoning (string summary)."
                },
                { role: "user", content: contentToAnalyze }
            ],
            model: "gpt-3.5-turbo",
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(completion.choices[0].message.content);
        res.json(result);

    } catch (error) {
        console.error('AI Analysis Error:', error);
        res.status(500).json({
            message: 'Error analyzing content',
            error: error.message
        });
    }
};

module.exports = { analyzeContent };
