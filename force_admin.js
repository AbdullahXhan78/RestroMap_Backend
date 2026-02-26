const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');

// Define Schema locally to avoid model conflicts
const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    role: String,
    status: String
}, { strict: false });

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function run() {
    console.log('Connecting to:', process.env.MONGODB_URI);
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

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
            { upsert: true, new: true }
        );

        console.log('Admin account upserted.');

        const all = await User.find({}, 'email username role');
        console.log('TOTAL USERS IN DB:', all.length);
        all.forEach(u => {
            console.log(`- ${u.email} (${u.role}) [${u.username}]`);
        });

        await mongoose.connection.close();
        console.log('Done.');
        process.exit(0);
    } catch (err) {
        console.error('ERROR:', err);
        process.exit(1);
    }
}

run();
