const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function list() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const list = await Restaurant.find().limit(5).select('_id name');
        console.log("Current Restaurants in DB:");
        list.forEach(r => console.log(`${r._id} - ${r.name}`));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
list();
