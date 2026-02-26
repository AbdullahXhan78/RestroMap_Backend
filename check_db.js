const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./src/models/Restaurant');
const fs = require('fs');

const connectDB = async () => {
    try {
        fs.writeFileSync('db_status.txt', 'Starting connection...\n');
        console.log('Starting...');

        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/restromap');
        fs.appendFileSync('db_status.txt', 'MongoDB Connected\n');
        console.log('Connected');

        const count = await Restaurant.countDocuments();
        fs.appendFileSync('db_status.txt', `Total Restaurants: ${count}\n`);
        console.log(`Count: ${count}`);

        if (count > 0) {
            const sample = await Restaurant.findOne({});
            fs.appendFileSync('db_status.txt', `Sample Restaurant: ${sample.name}\n`);
        } else {
            fs.appendFileSync('db_status.txt', `No restaurants found.\n`);
        }

        process.exit();
    } catch (err) {
        fs.appendFileSync('db_status.txt', `Error: ${err.message}\n`);
        console.error(err);
        process.exit(1);
    }
};

connectDB();
