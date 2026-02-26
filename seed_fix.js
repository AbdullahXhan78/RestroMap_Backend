const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

const sampleRestaurants = [
    {
        restaurantId: "seed-p1",
        name: "Kolachi SPIRIT",
        address: "Do Darya, Phase 8, DHA, Karachi",
        rating: 4.8,
        reviews: 4500,
        location: { type: "Point", coordinates: [67.068, 24.814] },
        placeId: "p_1",
        cuisines: ["Pakistani", "BBQ", "Seafood"],
        categories: ["Fine Dining", "Outdoor"],
        isActive: true
    },
    {
        restaurantId: "seed-p2",
        name: "Lal Qila Restaurant",
        address: "Main Shahrah-e-Faisal, Karachi",
        rating: 4.5,
        location: { type: "Point", coordinates: [67.069, 24.869] },
        placeId: "p_2",
        cuisines: ["Pakistani", "Buffet", "Mughlai"],
        categories: ["Traditional", "Family Friendly"],
        isActive: true
    },
    {
        restaurantId: "seed-f1",
        name: "Burger O'Clock",
        address: "Gulshan-e-Iqbal, Karachi",
        rating: 4.2,
        location: { type: "Point", coordinates: [67.097, 24.918] },
        placeId: "f_1",
        cuisines: ["Fast Food", "Burgers"],
        categories: ["Casual"],
        isActive: true
    }
];

async function seed() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        console.log('Cleaning up old records...');
        await Restaurant.deleteMany({});

        console.log('Seeding samples...');
        await Restaurant.insertMany(sampleRestaurants);

        console.log('Successfully seeded Pakistani restaurants.');
        process.exit(0);
    } catch (err) {
        console.error('Seeding Error:', err);
        process.exit(1);
    }
}

seed();
