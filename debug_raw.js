console.log("TEST OUTPUT START");
const mongoose = require('mongoose');
console.log("Mongoose required");
require('dotenv').config();
console.log("Dotenv configured");
const Restaurant = require('./src/models/Restaurant');

const uri = process.env.MONGODB_URI;
console.log("URI length: " + (uri ? uri.length : 0));

mongoose.connect(uri)
    .then(async () => {
        console.log("Connected to DB");
        try {
            const doc = await Restaurant.findOne({});
            console.log("DOC FOUND:", doc);
            if (doc) {
                console.log("Raw object keys:", Object.keys(doc.toObject()));
                console.log("imageUrl value:", doc.imageUrl);
            }
        } catch (err) {
            console.error("Query error:", err);
        } finally {
            mongoose.connection.close();
            process.exit();
        }
    })
    .catch(err => {
        console.error("Connection error:", err);
        process.exit(1);
    });
