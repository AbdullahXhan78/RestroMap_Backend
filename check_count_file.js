const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    const Restaurant = mongoose.model('Restaurant', new mongoose.Schema({}, { strict: false }));
    const count = await Restaurant.countDocuments();
    fs.writeFileSync('count_result.txt', `COUNT: ${count}\n`);
    process.exit(0);
}
check();
