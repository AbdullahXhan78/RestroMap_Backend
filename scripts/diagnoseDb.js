const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();
const Restaurant = require('../src/models/Restaurant');

function log(msg) {
    fs.appendFileSync('diagnosis.log', msg + '\n');
    console.log(msg);
}

async function diagnose() {
    log("Starting diagnosis...");
    log("URI from env: " + (process.env.MONGODB_URI ? "Found (Hidden)" : "MISSING"));

    if (!process.env.MONGODB_URI) {
        log("CRITICAL: MONGODB_URI is not set in environment!");
        process.exit(1);
    }

    try {
        log("Attempting to connect...");
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        log("Connected successfully!");

        const count = await Restaurant.countDocuments();
        log(`Total Restaurants in DB: ${count}`);

        if (count > 0) {
            const sample = await Restaurant.findOne();
            // log("Sample Restaurant: " + JSON.stringify(sample, null, 2));
        } else {
            log("DB IS EMPTY!");
        }

        process.exit(0);
    } catch (err) {
        log("Diagnosis failed: " + err);
        process.exit(1);
    }
}

diagnose();
