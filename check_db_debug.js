const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./src/models/Restaurant');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        const count = await Restaurant.countDocuments();
        console.log(`Total Restaurants: ${count}`);

        if (count > 0) {
            const sample = await Restaurant.findOne({});
            console.log('Sample Restaurant:', JSON.stringify(sample, null, 2));
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

connectDB();
