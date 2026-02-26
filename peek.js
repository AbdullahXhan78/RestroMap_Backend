const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./src/models/Restaurant');

async function run() {
    await mongoose.connect(process.env.MONGODB_URI);
    const r = await Restaurant.findOne();
    console.log(JSON.stringify(r, null, 2));
    process.exit(0);
}
run();
