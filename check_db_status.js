const mongoose = require('mongoose');
const Review = require('./src/models/Review');
const Restaurant = require('./src/models/Restaurant');

const MONGODB_URI = 'mongodb+srv://restromap_user:un.H.R8Mvs8iLRR@cluster0.izlgnal.mongodb.net/?appName=Cluster0';

async function check() {
    try {
        await mongoose.connect(MONGODB_URI);
        const reviewCount = await Review.countDocuments();
        const restaurantCount = await Restaurant.countDocuments();
        console.log(`RESTAURANTS: ${restaurantCount}`);
        console.log(`REVIEWS: ${reviewCount}`);

        if (reviewCount > 0) {
            const first = await Review.findOne().populate('restaurant', 'name');
            console.log('Sample Review:', {
                restaurant: first.restaurant?.name,
                userName: first.userName,
                text: first.text
            });
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
