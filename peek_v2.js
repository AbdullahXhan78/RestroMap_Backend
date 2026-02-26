const mongoose = require('mongoose');
require('dotenv').config();
const fs = require('fs');

const restaurantSchema = new mongoose.Schema({
    name: String,
    cuisines: [String],
    budgets: [String],
    categories: [String]
}, { strict: false });

const Restaurant = mongoose.models.Restaurant || mongoose.model('Restaurant', restaurantSchema);

async function run() {
    await mongoose.connect(process.env.MONGODB_URI);
    const r = await Restaurant.findOne();
    fs.writeFileSync('peek_result.json', JSON.stringify(r, null, 2));
    mongoose.connection.close();
}
run();
