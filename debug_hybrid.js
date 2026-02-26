const axios = require('axios');

async function testAI() {
    console.log('--- Testing AI Service [Direct] ---');
    try {
        const res = await axios.get('http://127.0.0.1:8000/');
        console.log('AI Service Health:', res.data);

        // Test Chat
        const chatRes = await axios.post('http://127.0.0.1:8000/chat', { query: 'Show restaurants with top ratings' });
        console.log('AI Chat Response:', chatRes.data.answer.substring(0, 100) + '...');
    } catch (e) {
        console.error('AI Service Error:', e.message);
        if (e.response) console.error('Data:', e.response.data);
    }
}

async function testBackend() {
    console.log('\n--- Testing Backend [API] ---');
    try {
        // Guest chat
        const res = await axios.post('http://localhost:5000/api/chat', { message: 'Show restaurants with top ratings' });
        console.log('Backend Chat Response:', res.data.answer.substring(0, 100) + '...');
    } catch (e) {
        console.error('Backend Error:', e.message);
        if (e.response) console.error('Data:', e.response.data);
    }
}

(async () => {
    await testAI();
    await testBackend();
})();
