const mongoose = require('mongoose');
require('dotenv').config();

console.log("URI:", process.env.MONGODB_URI);
mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    .then(async () => {
        console.log("CONNECTED");
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log("Collections:", collections.map(c => c.name));
        process.exit(0);
    })
    .catch(err => {
        console.error("CONNECTION ERROR:", err.message);
        process.exit(1);
    });
