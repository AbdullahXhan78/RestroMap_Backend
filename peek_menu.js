const mongoose = require('mongoose');
require('dotenv').config();

async function peek() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log("Collections:", collections.map(c => c.name));

        const Menu = require('./src/models/Menu');
        const count = await Menu.countDocuments();
        console.log("Menu Count:", count);

        if (count > 0) {
            const one = await Menu.findOne().lean();
            console.log("One Menu Sample:", JSON.stringify(one, null, 2));
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
peek();
