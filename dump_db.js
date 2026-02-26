const mongoose = require('mongoose');
require('dotenv').config();

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const Restaurant = mongoose.model('Restaurant', new mongoose.Schema({}));
        const all = await Restaurant.find().lean();
        const fs = require('fs');
        fs.writeFileSync('db_dump.json', JSON.stringify(all, null, 2));
        console.log('Dumped', all.length, 'restaurants');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
