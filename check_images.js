const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function checkImages() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const total = await Restaurant.countDocuments();
        const withImage = await Restaurant.countDocuments({ imageUrl: { $exists: true, $ne: "" } });
        const sample = await Restaurant.find({ imageUrl: { $exists: true, $ne: "" } }).select('name imageUrl').limit(5);

        console.log(`Total: ${total}`);
        console.log(`With ImageUrl: ${withImage}`);
        console.log('Sample URLs:');
        sample.forEach(r => console.log(`- ${r.name}: ${r.imageUrl}`));

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

checkImages();
