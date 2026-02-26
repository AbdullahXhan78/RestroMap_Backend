const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function checkCount() {
    await mongoose.connect(process.env.MONGODB_URI);
    const count = await Restaurant.countDocuments();
    console.log(`Current restaurant count: ${count}`);
    process.exit();
}

checkCount().catch(console.error);
