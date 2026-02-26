const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Review = require('./src/models/Review');
const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restromap";

async function seedOne() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected");
        const restaurantId = '695e09cf2e41131f34741d0d';

        const review = await Review.create({
            restaurant: restaurantId,
            userName: "Seeder Test",
            rating: 5,
            text: "This is a test review seeded manually.",
            status: 'approved',
            createdAt: new Date()
        });
        console.log("Created review:", review._id);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
seedOne();
