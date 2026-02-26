const mongoose = require('mongoose');
const Restaurant = require('./src/models/Restaurant');
const URI = "mongodb+srv://restromap_user:q8_kx.ypUuvck6X@cluster0.izlgnal.mongodb.net/?appName=Cluster0";

async function seedOne() {
    console.log("Connecting...");
    try {
        await mongoose.connect(URI);
        console.log("Connected!");
        await Restaurant.deleteMany({});
        await Restaurant.create({
            restaurantId: "test-1",
            name: "Test Restaurant",
            address: "123 Test St",
            location: { lat: 24.8607, lng: 67.0011 },
            placeId: "test-place-id",
            imageUrl: "https://via.placeholder.com/150",
            cuisines: ["Test"],
            isActive: true
        });
        console.log("Inserted one!");
        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
}
seedOne();
