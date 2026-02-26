const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function check() {
    try {
        console.log("Connecting...");
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        console.log("Connected.");
        const count = await Restaurant.countDocuments();
        console.log("Total restaurants:", count);
        const sample = await Restaurant.findOne();
        if (sample) {
            console.log("Sample ID:", sample._id);
            console.log("Sample Name:", sample.name);
        }
        process.exit(0);
    } catch (err) {
        console.error("Error:", err.message);
        process.exit(1);
    }
}
check();
