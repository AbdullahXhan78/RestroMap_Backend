const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function verifyRollback() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const count = await Restaurant.countDocuments();
        console.log(`Total Restaurants: ${count}`);

        const seeds = await Restaurant.countDocuments({ restaurantId: { $regex: /^seed-/ } });
        console.log(`Seed Data Check: ${seeds} documents found with 'seed-' prefix.`);

        if (count > 0) {
            const sample = await Restaurant.findOne();
            console.log("Sample Name:", sample.name);
            console.log("Sample ID:", sample.restaurantId);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

verifyRollback();
