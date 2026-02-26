const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Restaurant = require('../src/models/Restaurant');
const Review = require('../src/models/Review');

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restromap";

const NAMES = [
    "Saad Ahmed", "Fatima Khan", "Ali Raza", "Zainab Malik", "Hamza Sheikh",
    "Ayesha Siddiqui", "Bilal Mansoor", "Sara Qureshi", "Usman Ghafoor", "Hiba Farooq",
    "Mustafa Jameel", "Khadija Noor", "Waqas Akram", "Sanaa Zafar", "Omar Bashir",
    "Zoya Aziz", "Ibrahim Khalil", "Mariam Hassan", "Farhan Saeed", "Nida Tahir"
];

const POSITIVE_REVIEWS = [
    "Amazing experience! The food was delicious and the ambiance was perfect for a family dinner.",
    "Best food I've had in a while. The service was prompt and the staff was very polite.",
    "Loved the vibe of this place. Their signature dish is a must-try!",
    "Great value for money. The portions are generous and everything tasted fresh.",
    "Truly a hidden gem in Karachi. Highly recommended for foodies!",
    "Exceptional service! They really made our anniversary special.",
    "The flavors were authentic and the presentation was top-notch.",
    "Very clean and hygienic environment. 10/10 would visit again.",
    "Fantastic variety on the menu. There's something for everyone.",
    "Absolutely loved the desserts here. So rich and flavorful!"
];

const NEUTRAL_REVIEWS = [
    "The food was okay, but the service could be improved. It took quite a while for the order to arrive.",
    "Nice atmosphere, but the prices are a bit on the higher side compared to others.",
    "Good place for a quick bite, but nothing extraordinary.",
    "The main course was great, but the appetizers were a bit cold.",
    "Decent experience overall, but it gets very crowded and noisy during weekends."
];

const NEGATIVE_REVIEWS = [
    "Disappointing service. We had to wait for an hour for our table despite having a reservation.",
    "The food was too salty for my taste. Not what I expected based on the reviews.",
    "Overpriced for the quality of food they serve. Better options available nearby.",
    "Lack of parking space is a major issue here. The staff seemed overwhelmed.",
    "Found the place a bit unhygienic. Definitely needs better maintenance."
];

async function seedReviews() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const restaurants = await Restaurant.find({}, '_id name');
        console.log(`🔍 Found ${restaurants.length} restaurants. Preparing reviews...`);

        await Review.deleteMany({});
        console.log("🗑️ Cleared existing reviews");

        let allReviews = [];
        const restaurantUpdates = [];

        for (const restaurant of restaurants) {
            const numReviews = Math.floor(Math.random() * 3) + 10; // 10-12
            let totalRating = 0;

            for (let i = 0; i < numReviews; i++) {
                const toneRand = Math.random();
                let text, rating;

                if (toneRand > 0.3) {
                    text = POSITIVE_REVIEWS[Math.floor(Math.random() * POSITIVE_REVIEWS.length)];
                    rating = Math.floor(Math.random() * 2) + 4;
                } else if (toneRand > 0.1) {
                    text = NEUTRAL_REVIEWS[Math.floor(Math.random() * NEUTRAL_REVIEWS.length)];
                    rating = 3;
                } else {
                    text = NEGATIVE_REVIEWS[Math.floor(Math.random() * NEGATIVE_REVIEWS.length)];
                    rating = Math.floor(Math.random() * 2) + 1;
                }
                totalRating += rating;

                const createdAt = new Date();
                createdAt.setMonth(createdAt.getMonth() - Math.floor(Math.random() * 6));

                allReviews.push({
                    restaurant: restaurant._id,
                    userName: NAMES[Math.floor(Math.random() * NAMES.length)],
                    rating,
                    text,
                    status: 'approved',
                    createdAt
                });
            }

            restaurantUpdates.push({
                updateOne: {
                    filter: { _id: restaurant._id },
                    update: {
                        rating: parseFloat((totalRating / numReviews).toFixed(1)),
                        reviews: numReviews
                    }
                }
            });

            // Insert in batches of 2000 to prevent memory issues
            if (allReviews.length > 2000) {
                await Review.insertMany(allReviews);
                allReviews = [];
            }
        }

        if (allReviews.length > 0) {
            await Review.insertMany(allReviews);
        }

        console.log("📦 Reviews inserted. Updating restaurant statistics...");

        // Use bulkWrite for restaurant updates (VERY FAST)
        await Restaurant.bulkWrite(restaurantUpdates);

        console.log(`✅ Successfully seeded reviews for ${restaurants.length} restaurants!`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Seeding failed:", err);
        process.exit(1);
    }
}

seedReviews();
