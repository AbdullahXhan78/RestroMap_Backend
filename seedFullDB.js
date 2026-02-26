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
        row.push(current.trim());

        if (row.length === headers.length) {
            const obj = {};
            headers.forEach((h, idx) => obj[h] = row[idx].replace(/^"|"$/g, ''));
            result.push(obj);
        }
    }
    return result;
}

async function seedFullDB() {
    console.log("Connecting to:", process.env.MONGODB_URI ? "URI Found" : "URI Missing");
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000
        });
        console.log("Connected.");
    } catch (err) {
        console.error("Connection Failed:", err);
        process.exit(1);
    }


    const restContent = fs.readFileSync(path.join(baseDir, 'restaurants.csv'), 'utf8');
    const restaurants = parseCSV(restContent);
    console.log(`Parsed ${restaurants.length} restaurants.`);
    console.log("Preparing bulk operations...");

    const bulkOps = restaurants.map(r => {
        let imageUrl = r.image;
        if (imageUrl) {
            // Ensure path is properly formatted for the frontend
            if (!imageUrl.startsWith('http') && !imageUrl.startsWith('/')) {
                imageUrl = `/${imageUrl}`;
            }
        } else {
            // High quality fallback if no image name exists
            imageUrl = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80";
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
                        location: {
                            type: "Point",
                            coordinates: [parseFloat(r.lng), parseFloat(r.lat)]
                        },
                        placeId: r.place_id,
                        imageUrl: imageUrl,
                        isActive: true
                    }
                },
                upsert: true
            }
        };
    });

    console.log('Deleting old data...');
    await Restaurant.deleteMany({});
    console.log(`Writing ${bulkOps.length} operations to DB...`);
    const result = await Restaurant.bulkWrite(bulkOps);
    console.log("Bulk write complete:", result.upsertedCount, "new, ", result.modifiedCount, "updated.");
    console.log("Done.");
    process.exit(0);
}

seedFullDB().catch(console.error);
