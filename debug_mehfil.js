const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
const Menu = require('./src/models/Menu');
require('dotenv').config();

async function debug() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const name = "MEHFIL-e-ARBAB";
        const restaurant = await Restaurant.findOne({ name: new RegExp(name, 'i') });

        if (!restaurant) {
            console.log("Restaurant not found by name");
            process.exit(1);
        }

        console.log(`Found Restaurant: ${restaurant.name} ID: ${restaurant._id}`);

        const menu = await Menu.findOne({ restaurant: restaurant._id });
        if (menu) {
            console.log("Menu FOUND in database for this restaurant.");
            console.log("Categories:", menu.categories.map(c => c.name));
        } else {
            console.log("Menu NOT FOUND in database for this restaurant.");
        }

        const totalMenus = await Menu.countDocuments();
        console.log("Total menus in DB:", totalMenus);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
debug();
