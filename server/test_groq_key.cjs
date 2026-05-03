const Groq = require('groq-sdk');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, 'server/.env') });

async function testGroq() {
  const apiKey = process.env.GROQ_API_KEY;
  console.log('Testing with key:', apiKey.substring(0, 10) + '...');
  
  const groq = new Groq({ apiKey });

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Say hello' }],
      model: 'llama-3.1-8b-instant',
    });
    console.log('✅ Groq Test Success:', chatCompletion.choices[0].message.content);
  } catch (error) {
    console.error('❌ Groq Test Failed:', error.message);
  }
}

testGroq();
