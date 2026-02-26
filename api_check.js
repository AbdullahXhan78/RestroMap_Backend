const axios = require('axios');

async function check() {
    try {
        const res = await axios.get('http://localhost:5000/api/restaurants');
        console.log('CHECK_SUCCESS:', res.data.length, 'restaurants found');
    } catch (err) {
        console.error('CHECK_ERROR:', err.message);
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        }
    }
}

check();
