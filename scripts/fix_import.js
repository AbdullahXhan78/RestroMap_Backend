const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
require('dotenv').config();

const RestaurantSchema = new mongoose.Schema({
    restaurantId: String,
    name: String,
    address: String,
    location: { type: { type: String }, coordinates: [Number] }
}, { strict: false });

const Restaurant = mongoose.model('Restaurant', RestaurantSchema);

async function loadCSV(filePath) {
    return new Promise((resolve) => {
        const results = [];
        if (!fs.existsSync(filePath)) return resolve([]);
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', () => resolve([]));
    });
}

async function run() {
    const logFile = path.join(process.cwd(), 'import_status.txt');
    fs.writeFileSync(logFile, "Starting...\n");

    try {
        const baseDir = path.join(__dirname, '..', '..', 'dataset_csvs', 'dataset_csvs');
        const restaurants = await loadCSV(path.join(baseDir, 'restaurants.csv'));
        fs.appendFileSync(logFile, `Parsed ${restaurants.length} restaurants from CSV\n`);

        if (restaurants.length === 0) {
            fs.appendFileSync(logFile, "Error: No restaurants found in CSV\n");
            process.exit(1);
        }

        await mongoose.connect(process.env.MONGODB_URI);
        fs.appendFileSync(logFile, "Connected to DB\n");

        const beforeCount = await Restaurant.countDocuments();
        fs.appendFileSync(logFile, `Count before delete: ${beforeCount}\n`);

        await Restaurant.deleteMany({});
        fs.appendFileSync(logFile, "Deleted old records\n");

        const docs = restaurants.map(r => ({
            restaurantId: r.id,
            name: r.name,
            address: r.address,
            location: { type: 'Point', coordinates: [parseFloat(r.lng) || 0, parseFloat(r.lat) || 0] },
            isActive: true
        }));

        const result = await Restaurant.insertMany(docs);
        fs.appendFileSync(logFile, `Inserted ${result.length} records\n`);

        const finalCount = await Restaurant.countDocuments();
        fs.appendFileSync(logFile, `Final count: ${finalCount}\n`);

        process.exit(0);
    } catch (err) {
        fs.appendFileSync(logFile, `ERROR: ${err.message}\n`);
        process.exit(1);
    }
}

run();
