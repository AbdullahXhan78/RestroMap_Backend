const mongoose = require('mongoose');
const Review = require('./src/models/Review');
const Restaurant = require('./src/models/Restaurant');

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restromap';

async function check() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected");
        const count = await Review.countDocuments({});
        console.log("Total reviews:", count);

        const restaurantId = '695e09cf2e41131f34741d0d';
        const restaurantReviews = await Review.find({ restaurant: restaurantId });
        console.log("Reviews for 695e09cf2e41131f34741d0d:", restaurantReviews.length);

        if (restaurantReviews.length === 0) {
            const firstRestaurant = await Restaurant.findOne({});
            if (firstRestaurant) {
                const firstId = firstRestaurant._id.toString();
                const firstReviews = await Review.find({ restaurant: firstId });
                console.log(`Reviews for ${firstId} (${firstRestaurant.name}): ${firstReviews.length}`);
            }
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();
