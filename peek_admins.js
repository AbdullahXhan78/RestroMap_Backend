const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');

async function checkAdmins() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const admins = await User.find({ role: 'admin' });
        console.log("Found admins:", admins.length);
        admins.forEach(a => console.log(a.email, a.role));
        mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
}
checkAdmins();
