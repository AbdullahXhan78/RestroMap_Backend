const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String },
    category: { type: String }
});

const menuSchema = new mongoose.Schema({
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
        unique: true
    },
    categories: [{
        name: { type: String, required: true },
        items: [menuItemSchema]
    }],
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Menu', menuSchema);
