const mongoose = require('mongoose');
const URI = "mongodb+srv://restromap_user:q8_kx.ypUuvck6X@cluster0.izlgnal.mongodb.net/?appName=Cluster0";

async function test() {
    console.log("Connecting...");
    try {
        await mongoose.connect(URI, { serverSelectionTimeoutMS: 5000 });
        console.log("Connected!");
        const count = await mongoose.connection.db.collection('restaurants').countDocuments();
        console.log("Count:", count);
        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
}
test();
