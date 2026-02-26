const mongoose = require('mongoose');
require('dotenv').config();

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log("COLLECTIONS:", collections.map(c => c.name));

    const Restaurant = mongoose.model('Restaurant', new mongoose.Schema({ name: String }, { strict: false }));
    const count = await Restaurant.countDocuments();
    console.log("RESTAURANT COUNT:", count);

    const sample = await Restaurant.find().limit(1);
    console.log("SAMPLE:", sample[0] ? sample[0].name : "NONE");

    process.exit(0);
}
check();
