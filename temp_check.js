const mongoose = require('mongoose');
require('dotenv').config();

async function checkData() {
    console.log("Connecting to:", process.env.MONGODB_URI);
    try {
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        console.log("Connected.");
        const Restaurant = mongoose.model('Restaurant', new mongoose.Schema({}));
        const r = await Restaurant.findOne().lean();
        console.log("Found record:", JSON.stringify(r, null, 2));
        const count = await Restaurant.countDocuments();
        console.log("Total count:", count);
    } catch (err) {
        console.error("Error:", err);
    }
    process.exit();
}

checkData();
