const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Restaurant = mongoose.model('Restaurant', new mongoose.Schema({ name: String }, { strict: false }));
const Menu = mongoose.model('Menu', new mongoose.Schema({
    restaurant: { type: mongoose.Schema.Types.ObjectId, unique: true },
    categories: Array
}, { strict: false }));

async function run() {
    try {
        console.log("Starting script...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Conn established.");

        const res = await Restaurant.findOne();
        if (!res) {
            console.log("No restaurants found.");
            process.exit(1);
        }

        console.log(`Found sample restaurant: ${res.name} (${res._id})`);

        const menuData = {
            name: "Main Course",
            items: [
                { name: "Test Dish 1", price: 500, description: "Yummy" },
                { name: "Test Dish 2", price: 1000, description: "Very Yummy" }
            ]
        };

        await Menu.deleteMany({});
        await Menu.create({
            restaurant: res._id,
            categories: [menuData]
        });

        console.log("SUCCESS: Created 1 menu.");
        const count = await Menu.countDocuments();
        console.log("Current Menu Count:", count);
        process.exit(0);
    } catch (e) {
        console.error("FAIL:", e.message);
        process.exit(1);
    }
}
run();
