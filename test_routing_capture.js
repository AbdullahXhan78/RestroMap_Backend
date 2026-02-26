const axios = require('axios');
const fs = require('fs');

async function test() {
    try {
        const res = await axios.post('http://localhost:5000/api/chat/test', {});
        fs.writeFileSync('test_out.txt', JSON.stringify(res.data));
    } catch (err) {
        fs.writeFileSync('test_out.txt', 'ERROR: ' + (err.response ? JSON.stringify(err.response.data) : err.message));
    }
}

test();
