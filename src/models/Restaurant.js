const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  restaurantId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  rating: { type: Number, default: null },
  reviews: { type: Number, default: null },
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  placeId: { type: String, required: true },
  imageUrl: { type: String },
  image_url: { type: String }, // snake_case fallback
  photos: [String], // Google Places fallback
  budgets: [String],
  cuisines: [String],
  moods: [String],
  weather: [String],
  areas: [String],
  categories: [String],
  description: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

// Create 2dsphere index for location
restaurantSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Restaurant', restaurantSchema);