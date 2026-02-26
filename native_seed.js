const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

async function run() {
    const client = new MongoClient(process.env.MONGODB_URI);
    try {
        console.log("Connecting native...");
        await client.connect();
        console.log("Connected.");
        const db = client.db();

        const restaurant = await db.collection('restaurants').findOne();
        if (!restaurant) {
            console.log("No restaurants found.");
            return;
        }

        console.log("Seeding menu for:", restaurant.name);
        await db.collection('menus').deleteMany({});
        await db.collection('menus').insertOne({
            restaurant: restaurant._id,
            categories: [
                {
                    name: "House Special",
                    items: [
                        { name: "Native Dish 1", price: 777, description: "Direct insert" }
                    ]
                }
            ],
            updatedAt: new Date()
        });

        const count = await db.collection('menus').countDocuments();
        console.log("Menu count:", count);
    } catch (e) {
        console.error(e.message);
    } finally {
        await client.close();
    }
}
run();
