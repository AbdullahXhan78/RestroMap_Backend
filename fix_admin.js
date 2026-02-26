const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function fix() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const email = 'admin@admin.com';
        const password = 'admin';
        const hash = await bcrypt.hash(password, 10);

        await User.findOneAndUpdate(
            { email },
            {
                email,
                password: hash,
                role: 'admin',
                username: 'superadmin',
                status: 'active'
            },
            { upsert: true }
        );

        console.log("------------------------------------------");
        console.log("ADMIN ACCOUNT FIXED SUCCESSFULLY");
        console.log("Email: " + email);
        console.log("Password: " + password);
        console.log("------------------------------------------");

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
fix();
