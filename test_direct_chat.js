const axios = require('axios');

axios.post('http://localhost:5000/api/chat', {
    message: "d.h.a. phase 8 zone b phase 8 defence housing authority"
}).then(res => {
    console.log('TEST_SUCCESS:', res.data);
}).catch(err => {
    console.error('TEST_ERROR:', err.message);
    if (err.response) {
        console.error('Status:', err.response.status);
        console.error('Data:', err.response.data);
    }
});
