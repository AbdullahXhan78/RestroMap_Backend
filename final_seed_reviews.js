const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
const Review = require('./src/models/Review');

const MONGODB_URI = 'mongodb+srv://restromap_user:un.H.R8Mvs8iLRR@cluster0.izlgnal.mongodb.net/?appName=Cluster0';

async function seed() {
    console.log('--- SEEDING START ---');
    try {
        console.log('Connecting to:', MONGODB_URI);
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB.');

        const restaurants = await Restaurant.find({});
        console.log(`Found ${restaurants.length} restaurants.`);

        if (restaurants.length === 0) {
            console.log('ERROR: No restaurants found! Cannot seed reviews.');
            process.exit(1);
        }

        const NAMES = [
            "Ayesha Malik", "Bilal Khan", "Sara Ahmed", "Usman Raza",
            "Fatima Zafar", "Hamza Sheikh", "Zainab Qureishi", "Omar Jameel",
            "Hina Farooq", "Mustafa Malik", "Sanaa Tahir", "Waqas Mansoor"
        ];
        const TEXTS = [
            "Absolutely love the spices here. The Karahi is authentic!",
            "Great ambiance and very friendly staff. Good for families.",
            "Hidden gem in Karachi! The flavors are spot on.",
            "Decent food, but the wait time was a bit long.",
            "Best value for money. Large portions.",
            "Average experience. Food was okay, service was slow.",
            "Superb quality. Everything was fresh and hot.",
            "Modern vibe and tasty food. Will visit again.",
            "The dessert was the highlight of the night. So good!",
            "Solid 4 stars. Very clean and hygienic.",
            "Incredible experience overall. Highly recommended!",
            "Good variety on the menu. Something for everyone."
        ];

        console.log('Deleting existing reviews...');
        const delResult = await Review.deleteMany({});
        console.log(`Deleted ${delResult.deletedCount} reviews.`);

        let allReviews = [];
        const updates = [];

        for (const r of restaurants) {
            const num = 12;
            let sum = 0;
            for (let i = 0; i < num; i++) {
                const rat = i % 3 === 0 ? 5 : 4;
                sum += rat;
                allReviews.push({
                    restaurant: r._id,
                    userName: NAMES[i % NAMES.length],
                    rating: rat,
                    text: TEXTS[i % TEXTS.length],
                    status: 'approved',
                    createdAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 30))
                });
            }
            updates.push({
                updateOne: {
                    filter: { _id: r._id },
                    update: { rating: parseFloat((sum / num).toFixed(1)), reviews: num }
                }
            });
        }

        console.log(`Inserting ${allReviews.length} reviews...`);
        const insertResult = await Review.insertMany(allReviews);
        console.log(`Successfully inserted ${insertResult.length} reviews.`);

        console.log('Updating restaurant stats...');
        await Restaurant.bulkWrite(updates);
        console.log('Restaurant stats updated.');

        console.log('--- SEEDING COMPLETE ---');
        process.exit(0);
    } catch (err) {
        console.error('SEEDING FAILED:', err);
        process.exit(1);
    }
}

seed();
