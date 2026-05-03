const { analyzeContent } = require('./services/groq');

async function verify() {
  console.log('🔍 Testing Factify AI Service (Llama 3.3)...');
  try {
    const result = await analyzeContent(
      "The moon is made of green cheese.", 
      "text"
    );
    console.log('\n✅ AI Response Received:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.credibilityScore !== undefined && result.riskLevel) {
      console.log('\n🌟 TEST PASSED: AI is working correctly!');
    } else {
      console.log('\n⚠️ TEST WARNING: Response received but structure is unexpected.');
    }
  } catch (err) {
    console.error('\n❌ Test Failed:', err.message);
  }
}

verify();
