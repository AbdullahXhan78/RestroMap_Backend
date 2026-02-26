const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function run() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");

    const results = [];
    const baseDir = path.join(__dirname, '../dataset_csvs/dataset_csvs');
    const csvPath = path.join(baseDir, 'restaurants.csv');

    fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
            console.log(`Parsed ${results.length} restaurants from CSV`);

            const docs = results.map(r => ({
                restaurantId: r.id,
                name: r.name,
                address: r.address,
                rating: parseFloat(r.rating) || 0,
                reviews: parseInt(r.reviews) || 0,
                location: {
                    type: 'Point',
                    coordinates: [parseFloat(r.lng) || 0, parseFloat(r.lat) || 0]
                },
                placeId: r.place_id || `manual_${r.id}`,
                imageUrl: r.image ? (r.image.startsWith('http') ? r.image : `/${r.image}`) : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80",
                isActive: true
            }));

            await Restaurant.deleteMany({});
            const inserted = await Restaurant.insertMany(docs);
            console.log(`SUCCESS: Inserted ${inserted.length} records`);
            process.exit(0);
        });
}

run().catch(err => {
    console.error(err);
    process.exit(1);
});
