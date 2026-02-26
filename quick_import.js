const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function quickImport() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });
        console.log('Connected!');

        console.log('Deleting old restaurants...');
        const deleteResult = await Restaurant.deleteMany({});
        console.log(`Deleted ${deleteResult.deletedCount} restaurants`);

        console.log('Inserting new restaurants...');
        const fs = require('fs');
        const path = require('path');

        const csvPath = path.join(__dirname, '../dataset_csvs/dataset_csvs/restaurants.csv');
        const content = fs.readFileSync(csvPath, 'utf8');
        const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);

        console.log(`Found ${lines.length - 1} restaurants in CSV`);

        const restaurants = [];
        for (let i = 1; i < Math.min(lines.length, 1503); i++) {
            const line = lines[i];
            const parts = line.split(',');

            if (parts.length >= 9) {
                const id = parts[0];
                const name = parts[1].replace(/^"|"$/g, '');
                const address = parts[2].replace(/^"|"$/g, '');
                const rating = parseFloat(parts[3]) || 0;
                const reviews = parseInt(parts[4]) || 0;
                const lat = parseFloat(parts[5]);
                const lng = parseFloat(parts[6]);
                const placeId = parts[7];
                const image = parts[8];

                restaurants.push({
                    restaurantId: id,
                    name: name,
                    address: address,
                    rating: rating,
                    reviews: reviews,
                    location: {
                        type: "Point",
                        coordinates: [lng, lat]
                    },
                    placeId: placeId,
                    imageUrl: image ? `/${image}` : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80",
                    isActive: true
                });
            }

            if (i % 100 === 0) {
                console.log(`Processed ${i} restaurants...`);
            }
        }

        console.log(`Inserting ${restaurants.length} restaurants...`);
        await Restaurant.insertMany(restaurants, { ordered: false });
        console.log('✅ Import complete!');

        const finalCount = await Restaurant.countDocuments();
        console.log(`Final count: ${finalCount} restaurants`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

quickImport();
