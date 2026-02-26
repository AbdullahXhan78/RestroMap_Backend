const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Restaurant = require('../src/models/Restaurant');
const Menu = require('../src/models/Menu');

const MONGO_URI = process.env.MONGODB_URI;

const TEMPLATES = {
    'Pakistani': {
        'Main': [
            { name: 'Chicken Karahi', price: 1200, desc: 'Traditional spicy karahi' },
            { name: 'Mutton Handi', price: 1800, desc: 'Creamy mutton gravy' },
            { name: 'Chicken Biryani', price: 450, desc: 'Special Karachi Biryani' }
        ],
        'BBQ': [
            { name: 'Chicken Tikka', price: 400, desc: 'Quarter leg/breast' },
            { name: 'Beet Seekh Kebab', price: 600, desc: '4 pieces' }
        ]
    },
    'Fast Food': {
        'Burgers': [
            { name: 'Zinger Burger', price: 550, desc: 'Crispy chicken with mayo' },
            { name: 'Beef Cheese Burger', price: 750, desc: 'Juicy beef patty' }
        ],
        'Sides': [
            { name: 'Masala Fries', price: 250, desc: 'Spicy seasoned fries' }
        ]
    }
};

async function run() {
    try {
        console.log("Connecting to:", MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log("Connected.");

        const restaurants = await Restaurant.find({}, '_id name cuisines');
        console.log(`Found ${restaurants.length} restaurants.`);

        console.log("Cleaning existing menus...");
        await Menu.deleteMany({});

        const menuDocs = [];
        for (const r of restaurants) {
            const template = (r.cuisines?.[0]?.toLowerCase().includes('burger') || r.cuisines?.[0]?.toLowerCase().includes('fast'))
                ? TEMPLATES['Fast Food'] : TEMPLATES['Pakistani'];

            const categories = Object.entries(template).map(([name, items]) => ({
                name,
                items: items.map(i => ({
                    ...i,
                    price: i.price + Math.floor(Math.random() * 50)
                }))
            }));

            menuDocs.push({
                restaurant: r._id,
                categories: categories
            });

            if (menuDocs.length >= 100) {
                await Menu.insertMany(menuDocs);
                console.log(`Seeded ${menuDocs.length} menus...`);
                menuDocs.length = 0;
            }
        }

        if (menuDocs.length > 0) {
            await Menu.insertMany(menuDocs);
            console.log(`Seeded final ${menuDocs.length} menus.`);
        }

        console.log("DONE.");
        process.exit(0);
    } catch (e) {
        console.error("SEED ERROR:", e);
        process.exit(1);
    }
}
run();
