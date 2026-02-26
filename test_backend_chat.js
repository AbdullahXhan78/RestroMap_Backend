const axios = require('axios');

async function testChat() {
    try {
        console.log("Sending request to Backend API...");
        const res = await axios.post('http://localhost:5000/api/chat', {
            message: "Suggest food places on Zamzama?"
        });
        console.log("Response Answer:", res.data.answer);
    } catch (err) {
        console.error("Backend Error:", err.message);
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", err.response.data);
        }
    }
}

testChat();
