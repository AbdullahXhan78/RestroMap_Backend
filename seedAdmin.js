const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

const connectDB = require('./src/config/db');

async function seedAdmin() {
    console.log("Starting seed script...");
    try {
        await connectDB();
        console.log("Database connected in seed script.");
    } catch (e) {
        console.error("DB Connection failed:", e);
    }

    const adminEmail = 'admin@example.com';
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
        console.log('Admin user already exists');
        if (existing.role !== 'admin') {
            existing.role = 'admin';
            await existing.save();
            console.log('Updated existing user to admin role');
        }
    } else {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            username: 'Admin',
            email: adminEmail,
            password: hashedPassword,
            role: 'admin'
        });
        console.log('Created default admin user: admin@example.com / admin123');
    }

    process.exit();
}

seedAdmin().catch(console.error);
