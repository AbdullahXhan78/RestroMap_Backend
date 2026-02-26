const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
require('dotenv').config();

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const id = '695e09cf2e41131f34741d1a';
        const restaurant = await Restaurant.findById(id);
        if (restaurant) {
            console.log("Restaurant found:", restaurant.name);
        } else {
            console.log("Restaurant NOT found in DB.");
            const any = await Restaurant.findOne();
            console.log("Example ID in DB:", any ? any._id : "None");
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();
