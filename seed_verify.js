const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();

const Restaurant = require('./src/models/Restaurant');

async function seed() {
    const log = (msg) => {
        console.log(msg);
        fs.appendFileSync('seed_log.txt', msg + '\n');
    }

    try {
        log('Starting seed...');
        log('URI: ' + process.env.MONGODB_URI.substring(0, 20) + '...');

        await mongoose.connect(process.env.MONGODB_URI);
        log('Connected.');

        await Restaurant.deleteMany({});
        log('Cleared.');

        const data = [
            {
                restaurantId: "fix-1",
                name: "Kolachi",
                address: "Do Darya, Karachi",
                location: { type: "Point", coordinates: [67.068, 24.814] },
                placeId: "p1",
                cuisines: ["Pakistani"],
                isActive: true
            }
        ];

        await Restaurant.insertMany(data);
        log('Seeded 1 Pakistani restaurant.');

        const count = await Restaurant.countDocuments();
        log('Final Count: ' + count);

        process.exit(0);
    } catch (err) {
        log('Error: ' + err.message);
        process.exit(1);
    }
}

seed();
