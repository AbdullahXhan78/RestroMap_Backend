const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Restaurant = require('../src/models/Restaurant');
const Menu = require('../src/models/Menu');

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restromap";

const CATEGORY_ITEMS = {
    'Pakistani': {
        'Main Course': [
            { name: 'Mutton Karahi', price: 2400, desc: 'Fresh mutton cooked in traditional pakistani spices' },
            { name: 'Chicken Biryani', price: 850, desc: 'Fragrant basmati rice with spicy chicken' },
            { name: 'Nihari', price: 1200, desc: 'Slow-cooked beef stew' },
            { name: 'Daal Mash', price: 600, desc: 'Lentils tempered with spices' }
        ],
        'BBQ': [
            { name: 'Chicken Tikka', price: 800, desc: 'Charcoal grilled chicken quarter' },
            { name: 'Seekh Kebab', price: 750, desc: 'Succulent minced meat kebabs' },
            { name: 'Reshmi Kebab', price: 900, desc: 'Creamy chicken kebabs' }
        ],
        'Drinks': [
            { name: 'Lassi', price: 300, desc: 'Refreshing yogurt drink' },
            { name: 'Tea', price: 150, desc: 'Traditional Karack Chai' },
            { name: 'Sattu Drink', price: 200, desc: 'Traditional cooling drink' }
        ]
    },
    'Fast Food': {
        'Burgers': [
            { name: 'Classic Beef Burger', price: 950, desc: 'Juicy beef patty with cheese' },
            { name: 'Zinger Burger', price: 750, desc: 'Crispy chicken fillet with mayo' },
            { name: 'Mushroom Melt Burger', price: 1100, desc: 'Beef patty with sautéed mushrooms' }
        ],
        'Sides': [
            { name: 'Classic Fries', price: 400, desc: 'Crispy potato fries' },
            { name: 'Chicken Nuggets', price: 600, desc: '6 pieces of crispy nuggets' },
            { name: 'Onion Rings', price: 500, desc: 'Hand-battered crispy rings' }
        ],
        'Drinks': [
            { name: 'Coke', price: 150, desc: '500ml bottle' },
            { name: 'Berry Shake', price: 650, desc: 'Fresh mixed berries blend' }
        ]
    },
    'Cafe': {
        'Sandwiches': [
            { name: 'Club Sandwich', price: 850, desc: 'Classic three-layered sandwich' },
            { name: 'Grilled Cheese', price: 650, desc: 'Melty mozzarella and cheddar' }
        ],
        'Pastas': [
            { name: 'Alfredo Pasta', price: 1200, desc: 'Fettuccine in creamy white sauce' },
            { name: 'Spaghetti Meatballs', price: 1350, desc: 'Large beef meatballs in sauce' }
        ],
        'Coffee': [
            { name: 'Cappuccino', price: 450, desc: 'Espresso with steamed milk foam' },
            { name: 'Latte', price: 480, desc: 'Espresso with lots of steamed milk' },
            { name: 'Mocha', price: 550, desc: 'Espresso with chocolate' }
        ]
    },
    'Seafood': {
        'Traditional': [
            { name: 'Fried Fish', price: 1500, desc: 'Crispy seasonal fish' },
            { name: 'Prawn Karahi', price: 2800, desc: 'Tiger prawns in spicy gravy' }
        ],
        'Specials': [
            { name: 'Grilled Lobster', price: 4500, desc: 'Served with butter sauce' },
            { name: 'Fish Tikka', price: 1800, desc: 'Marinated and charcoal grilled' }
        ]
    }
};

async function seedMenus() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const restaurants = await Restaurant.find({});
        console.log(`🔍 Seeding menus for ${restaurants.length} restaurants...`);

        await Menu.deleteMany({});

        const menuDocs = [];

        for (const res of restaurants) {
            const cuisine = (res.cuisines && res.cuisines.length > 0) ? res.cuisines[0] : 'General';
            let templateKey = 'Pakistani';

            if (cuisine.toLowerCase().includes('burger') || cuisine.toLowerCase().includes('fast')) templateKey = 'Fast Food';
            else if (cuisine.toLowerCase().includes('cafe') || cuisine.toLowerCase().includes('coffee')) templateKey = 'Cafe';
            else if (cuisine.toLowerCase().includes('fish') || cuisine.toLowerCase().includes('seafood')) templateKey = 'Seafood';
            else if (cuisine.toLowerCase().includes('dessert') || cuisine.toLowerCase().includes('sweet')) templateKey = 'Cafe';

            const menuTemplate = CATEGORY_ITEMS[templateKey];

            const menuCategories = [];
            for (const [catName, items] of Object.entries(menuTemplate)) {
                // To make it truly DIFFERENT, we randomly pick a subset of items or shuffle prices
                const shuffledItems = [...items].sort(() => 0.5 - Math.random());
                const selectedItems = shuffledItems.slice(0, Math.max(1, Math.floor(Math.random() * items.length) + 2));

                const uniqueItems = selectedItems.map(item => ({
                    ...item,
                    price: item.price + (Math.floor(Math.random() * 21) * 10) - 100 // Variate price by +/- Rs. 100
                }));

                menuCategories.push({
                    name: catName,
                    items: uniqueItems
                });
            }

            menuDocs.push({
                restaurant: res._id,
                categories: menuCategories
            });

            if (menuDocs.length >= 100) {
                await Menu.insertMany(menuDocs);
                menuDocs.length = 0;
            }
        }

        if (menuDocs.length > 0) {
            await Menu.insertMany(menuDocs);
        }

        console.log(`✅ Successfully seeded menus for ${restaurants.length} restaurants!`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Seeding failed:", err);
        process.exit(1);
    }
}

seedMenus();
