const mongoose = require('mongoose');
const Menu = require('./src/models/Menu');
require('dotenv').config();

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Menu.countDocuments();
        console.log(`Total Menus Seeding Status: ${count} menus found.`);
        if (count > 0) {
            const sample = await Menu.findOne().populate('restaurant', 'name');
            console.log(`Sample Menu for ${sample.restaurant.name}:`);
            console.log(JSON.stringify(sample.categories[0].items.slice(0, 2), null, 2));
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();
