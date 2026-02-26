const mongoose = require('mongoose');
require('dotenv').config();

async function check() {
    try {
        console.log('Connecting...');
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        console.log('Connected.');
        const Restaurant = mongoose.model('Restaurant', new mongoose.Schema({}));
        const count = await Restaurant.countDocuments();
        console.log('Total:', count);
        process.exit(0);
    } catch (e) {
        console.error('Error:', e.message);
        process.exit(1);
    }
}
check();
