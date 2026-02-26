const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Restaurant.countDocuments();
        console.log('Count:', count);
        const all = await Restaurant.find().limit(5);
        console.log('Names:', all.map(r => r.name));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
