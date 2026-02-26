const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');

async function checkAdmins() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const admins = await User.find({ role: 'admin' });
        if (admins.length > 0) {
            console.log('Admin users found:');
            admins.forEach(admin => {
                console.log(`- Username: ${admin.username}, Email: ${admin.email}, Role: ${admin.role}`);
            });
        } else {
            console.log('No admin users found.');
        }

        const allUsers = await User.find().limit(10);
        console.log('\nSample of all users:');
        allUsers.forEach(u => {
            console.log(`- Username: ${u.username}, Email: ${u.email}, Role: ${u.role}`);
        });

        process.exit(0);
    } catch (err) {
        console.error('Error checking admins:', err);
        process.exit(1);
    }
}

checkAdmins();
