const { MongoClient } = require('mongodb');
const uri = "mongodb+srv://restromap_user:un.H.R8Mvs8iLRR@cluster0.izlgnal.mongodb.net/?appName=Cluster0";

async function run() {
    const client = new MongoClient(uri);
    try {
        console.log("Connecting...");
        await client.connect();
        const db = client.db('test'); // Or whatever the DB name is from the URI

        console.log("Connected to DB:", db.databaseName);

        const restaurants = await db.collection('restaurants').find({}).limit(10).toArray();
        console.log(`Found ${restaurants.length} restaurants.`);

        if (restaurants.length > 0) {
            const menuDocs = restaurants.map(r => ({
                restaurant: r._id,
                categories: [
                    {
                        name: "Starters",
                        items: [
                            { name: "Garlic Bread", price: 350, description: "Toasted with herbs" },
                            { name: "Soup", price: 500, description: "Hot and sour" }
                        ]
                    }
                ],
                updatedAt: new Date()
            }));

            await db.collection('menus').deleteMany({});
            const result = await db.collection('menus').insertMany(menuDocs);
            console.log(`Inserted ${result.insertedCount} menus.`);
        }
    } catch (e) {
        console.error("FAIL:", e.message);
    } finally {
        await client.close();
        console.log("Done.");
    }
}
run();
