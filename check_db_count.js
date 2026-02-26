const mongoose = require('mongoose');
const Review = require('./src/models/Review');
require('dotenv').config();

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    const count = await Review.countDocuments();
    console.log("Current total reviews:", count);
    process.exit(0);
}
check();
