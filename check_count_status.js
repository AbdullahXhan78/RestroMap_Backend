const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./src/models/Restaurant');
const fs = require('fs');
const path = require('path');

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Restaurant.countDocuments();
        const logPath = path.join(__dirname, 'db_count.txt');
        fs.writeFileSync(logPath, `COUNT=${count}`);
        console.log("Count written to", logPath);
        process.exit();
    } catch (e) { console.error(e); process.exit(1); }
};
check();
