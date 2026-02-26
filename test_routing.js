const axios = require('axios');

axios.post('http://localhost:5000/api/chat/test', {})
    .then(res => console.log('RESULT:', res.data))
    .catch(err => console.error('ERROR:', err.response ? err.response.data : err.message));
