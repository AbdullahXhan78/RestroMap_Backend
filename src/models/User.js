const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, sparse: true }, // Optional for Google users initially, or generated
  name: { type: String }, // Display name
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Optional for Google users
  avatar: { type: String },
  phone: { type: String },
  provider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  googleId: { type: String },
  role: { type: String, enum: ['user', 'restaurant', 'admin'], default: 'user' },
  status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  savedRestaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }]
});

module.exports = mongoose.model('User', userSchema);