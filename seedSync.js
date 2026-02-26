const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

const baseDir = path.join(__dirname, '../dataset_csvs/dataset_csvs');

function parseCSV(content) {
    const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
    const headers = lines[0].split(',').map(h => h.trim());
    const result = [];

    for (let i = 1; i < lines.length; i++) {
        // Simple regex to handle quoted fields containing commas
        // This is a naive implementation but works for simple CSVs
        // Or better, use a library if available, but to be sync and safe:
        // We can just use string split if no commas in quotes?
        // The CSV has addresses like "plot 20, ...", so we MUST handle quotes.

        const row = [];
        let inQuote = false;
        let current = '';
        const line = lines[i];

        for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
                inQuote = !inQuote;
            } else if (char === ',' && !inQuote) {
                row.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        row.push(current.trim()); // Last field

        if (row.length === headers.length) {
            const obj = {};
            headers.forEach((h, idx) => obj[h] = row[idx].replace(/^"|"$/g, ''));
            result.push(obj);
        }
    }
    return result;
}

async function seedSync() {
    console.log("Connecting...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected.");

    const restContent = fs.readFileSync(path.join(baseDir, 'restaurants.csv'), 'utf8');
    const restaurants = parseCSV(restContent);
    console.log(`Parsed ${restaurants.length} restaurants.`);

    const bulkOps = restaurants.map(r => {
        let imageUrl = r.image;
        if (imageUrl && !imageUrl.startsWith('http')) {
            if (imageUrl.startsWith('/')) imageUrl = imageUrl.substring(1);
            const publicPath = path.join(__dirname, '../../frontend/public', imageUrl);
            if (fs.existsSync(publicPath)) {
                imageUrl = `/${imageUrl}`;
            } else {
                imageUrl = null;
            }
        }

        return {
            updateOne: {
                filter: { restaurantId: r.id },
                update: {
                    $set: {
                        name: r.name,
                        address: r.address,
                        rating: parseFloat(r.rating) || 0,
                        reviews: parseInt(r.reviews) || 0,
                        location: { lat: parseFloat(r.lat), lng: parseFloat(r.lng) },
                        placeId: r.place_id,
                        imageUrl: imageUrl,
                        isActive: true
                    }
                },
                upsert: true
            }
        };
    });

    console.log("Writing to DB...");
    await Restaurant.bulkWrite(bulkOps);
    console.log("Done.");
    process.exit();
}

seedSync().catch(console.error);
