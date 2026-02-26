const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Define models locally to avoid path issues in script
const restaurantSchema = new mongoose.Schema({
    name: String,
    cuisines: [String]
}, { strict: false });
const Restaurant = mongoose.models.Restaurant || mongoose.model('Restaurant', restaurantSchema);

const menuItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String },
    category: { type: String, required: true }
});

const menuSchema = new mongoose.Schema({
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
        unique: true
    },
    categories: [{
        name: { type: String, required: true },
        items: [menuItemSchema]
    }],
    updatedAt: { type: Date, default: Date.now }
});
const Menu = mongoose.models.Menu || mongoose.model('Menu', menuSchema);

const MONGO_URI = process.env.MONGODB_URI;

const TEMPLATES = {
    'Pakistani': {
        'Main': [
            { name: 'Chicken Karahi', price: 1200, category: 'Main', desc: 'Spicy traditional karahi' },
            { name: 'Mutton Handi', price: 1800, category: 'Main', desc: 'Creamy mutton stew' },
            { name: 'Egg Fried Rice', price: 600, category: 'Main', desc: 'Desi style fried rice' }
        ],
        'BBQ': [
            { name: 'Chicken Tikka', price: 400, category: 'BBQ', desc: 'Quarter leg charcoal grilled' },
            { name: 'Seekh Kebab', price: 650, category: 'BBQ', desc: 'Beef minced kebabs 4pcs' }
        ]
    },
    'Fast Food': {
        'Burgers': [
            { name: 'Crispy Zinger', price: 550, category: 'Burgers', desc: 'Spicy chicken fillet burger' },
            { name: 'Beef Jumbo Smash', price: 850, category: 'Burgers', desc: 'Double patty beef burger' }
        ],
        'Sides': [
            { name: 'Loaded Fries', price: 400, category: 'Sides', desc: 'Cheese and jalapeño topping' },
            { name: 'Chicken Nuggets', price: 500, category: 'Sides', desc: '6 pieces with dip' }
        ]
    }
};

async function seed() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(MONGO_URI);
        console.log("Connected successfully.");

        const restaurants = await Restaurant.find().limit(50);
        console.log(`Found ${restaurants.length} restaurants to seed.`);

        if (restaurants.length === 0) {
            console.log("No restaurants found in DB. Seeding cannot continue.");
            process.exit(1);
        }

        // Clear existing menus to be sure
        const deleteRes = await Menu.deleteMany({});
        console.log(`Cleared ${deleteRes.deletedCount} existing menus.`);

        const menuDocs = [];
        for (const res of restaurants) {
            const isFast = (res.cuisines?.[0] || "").toLowerCase().includes('burger') || (res.cuisines?.[0] || "").toLowerCase().includes('fast');
            const template = isFast ? TEMPLATES['Fast Food'] : TEMPLATES['Pakistani'];

            const categories = Object.entries(template).map(([catName, items]) => ({
                name: catName,
                items: items.map(i => ({
                    name: i.name,
                    price: i.price + Math.floor(Math.random() * 100),
                    description: i.desc,
                    category: catName
                }))
            }));

            menuDocs.push({
                restaurant: res._id,
                categories: categories
            });
        }

        const inserted = await Menu.insertMany(menuDocs);
        console.log(`Successfully inserted ${inserted.length} menu documents!`);

        const finalCount = await Menu.countDocuments();
        console.log(`VERIFICATION: Current menu count in DB is ${finalCount}.`);

        process.exit(0);
    } catch (err) {
        console.error("SEEDING ERROR:", err);
        process.exit(1);
    }
}

seed();
