const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Restaurant = require('../src/models/Restaurant');
const Menu = require('../src/models/Menu');

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restromap";

const CATEGORY_ITEMS = {
    'Pakistani': {
        'Main Course': [{ name: 'Mutton Karahi', price: 2400 }, { name: 'Chicken Biryani', price: 850 }],
        'BBQ': [{ name: 'Chicken Tikka', price: 800 }]
    },
    'Fast Food': {
        'Burgers': [{ name: 'Zinger Burger', price: 750 }],
        'Drinks': [{ name: 'Coke', price: 150 }]
    }
};

async function seedSmall() {
    try {
        await mongoose.connect(MONGO_URI);
        const restaurants = await Restaurant.find({}).limit(20);
        console.log(`Seeding top 20...`);
        for (const res of restaurants) {
            const key = Math.random() > 0.5 ? 'Pakistani' : 'Fast Food';
            const categories = Object.entries(CATEGORY_ITEMS[key]).map(([name, items]) => ({
                name,
                items: items.map(i => ({ ...i, price: i.price + Math.floor(Math.random() * 50), category: name }))
            }));
            await Menu.findOneAndUpdate(
                { restaurant: res._id },
                { restaurant: res._id, categories, updatedAt: new Date() },
                { upsert: true, new: true }
            );
        }
        console.log("SUCCESS_QUICK_SEED");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
seedSmall();
