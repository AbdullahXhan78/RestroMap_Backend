const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function ensureAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'admin@admin.com';
        const password = 'admin';
        const hashedPassword = await bcrypt.hash(password, 10);

        let admin = await User.findOne({ email });

        if (admin) {
            admin.password = hashedPassword;
            admin.role = 'admin';
            await admin.save();
            console.log(`Updated admin: ${email} / ${password}`);
        } else {
            await User.create({
                username: 'superadmin',
                email,
                password: hashedPassword,
                role: 'admin',
                status: 'active'
            });
            console.log(`Created admin: ${email} / ${password}`);
        }

        process.exit(0);
    } catch (err) {
        console.error("DB Connection failed:", err);
        process.exit(1);
    }
}

ensureAdmin();
