const User = require('../models/User');

// Update user profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, email, phone, avatar } = req.body;

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update fields
        if (name) user.name = name;
        if (email) user.email = email;
        if (phone) user.phone = phone;
        if (avatar) user.avatar = avatar;

        await user.save();

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                username: user.username,
                name: user.name,
                email: user.email,
                phone: user.phone,
                avatar: user.avatar,
                role: user.role,
                provider: user.provider
            }
        });
    } catch (err) {
        console.error('Profile update error:', err);
        res.status(500).json({ message: 'Error updating profile' });
    }
};

// Get current user profile
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            id: user._id,
            username: user.username,
            name: user.name,
            email: user.email,
            phone: user.phone,
            avatar: user.avatar,
            role: user.role,
            provider: user.provider
        });
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ message: 'Error fetching profile' });
    }
};

// Change password
exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const bcrypt = require('bcryptjs');

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if user has a password (not Google-only)
        if (!user.password) {
            return res.status(400).json({ message: 'Cannot change password for social login accounts' });
        }

        // Verify old password
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ message: 'Error changing password' });
    }

};

// Toggle Saved Restaurant (Favorite)
exports.toggleSavedRestaurant = async (req, res) => {
    try {
        const { restaurantId } = req.body;

        // Find user but also select savedRestaurants field if it wasn't selected by default (though usually it is)
        const user = await User.findById(req.user._id);

        if (!user) return res.status(404).json({ message: 'User not found' });

        // Initialize if undefined (schema update might handle new docs but old ones might miss it)
        if (!user.savedRestaurants) user.savedRestaurants = [];

        const index = user.savedRestaurants.indexOf(restaurantId);
        let isSaved = false;

        if (index === -1) {
            user.savedRestaurants.push(restaurantId);
            isSaved = true;
        } else {
            user.savedRestaurants.splice(index, 1);
            isSaved = false;
        }

        await user.save();

        res.json({ success: true, isSaved, savedRestaurants: user.savedRestaurants });
    } catch (err) {
        console.error("Toggle Saved Error:", err);
        res.status(500).json({ message: 'Error updating favorites' });
    }
};

// Get Saved Restaurants
exports.getSavedRestaurants = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('savedRestaurants');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json(user.savedRestaurants || []);
    } catch (err) {
        console.error("Get Saved Error:", err);
        res.status(500).json({ message: 'Error fetching favorites' });
    }
};
