const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const fs = require('fs');

async function report() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const users = await User.find();
        const data = users.map(u => ({
            email: u.email,
            username: u.username,
            role: u.role,
            status: u.status
        }));
        fs.writeFileSync('user_report.json', JSON.stringify(data, null, 2));
        mongoose.connection.close();
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
report();
