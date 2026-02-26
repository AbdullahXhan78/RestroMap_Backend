const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB using Mongoose
async function connectDB() {
  console.log('🔄 Attempting to connect to MongoDB...');
  mongoose.connect(process.env.MONGODB_URI, {
    maxPoolSize: 5, // Limit pool size for Atlas Free Tier
    serverSelectionTimeoutMS: 20000, // Increase timeout
    socketTimeoutMS: 45000, // Close sockets after inactivity
    family: 4 // Force IPv4
  }).then(conn => {
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📂 Database Name: ${conn.connection.name}`);
  }).catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
  });
}

module.exports = connectDB;