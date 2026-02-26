const mongoose = require('mongoose');
require('dotenv').config();
const Restaurant = require('./src/models/Restaurant');

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Restaurant.countDocuments();
        console.log("COUNT:", count);
        process.exit();
    } catch (e) { console.error(e); process.exit(1); }
};
check();
