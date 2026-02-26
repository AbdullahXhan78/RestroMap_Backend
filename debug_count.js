const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./src/models/Restaurant');

async function check() {
    try {
        console.log("Connecting to:", process.env.MONGODB_URI);
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Restaurant.countDocuments();
        console.log("TOTAL RECORDS IN DB:", count);

        const sample = await Restaurant.find().limit(5);
        console.log("SAMPLES:", sample.map(s => s.name));

        process.exit(0);
    } catch (err) {
        console.error("CHECK ERROR:", err);
        process.exit(1);
    }
}
check();
