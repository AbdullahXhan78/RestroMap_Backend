const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google', authController.googleLogin);

// Profile routes (protected)
router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, userController.updateProfile);
router.post('/change-password', protect, userController.changePassword);

// Favorites / Saved Restaurants
router.post('/saved', protect, userController.toggleSavedRestaurant);
router.get('/saved', protect, userController.getSavedRestaurants);

// Diagnostic route (public for now)
router.get('/init-admin', authController.initAdmin);

module.exports = router;