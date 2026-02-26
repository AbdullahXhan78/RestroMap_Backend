const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const feedbackController = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public Seed Route (Debug/Fix)
router.get('/seed-force', adminController.forceSeed);
router.get('/seed-reviews', adminController.seedDummyReviews);

// Protect all admin routes
router.use(protect, admin);

// Dashboard
router.get('/stats', adminController.getStats);

// Restaurant Management
router.get('/restaurants', adminController.getAllRestaurants);
router.post('/restaurants', adminController.createRestaurant);
router.put('/restaurants/:id', adminController.updateRestaurant);
router.delete('/restaurants/:id', adminController.deleteRestaurant);

// User Management
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/block', adminController.toggleUserBlock);
router.patch('/users/:id/role', adminController.updateUserRole);

// Review Management
router.get('/reviews', adminController.getAllReviews);
router.get('/reviews/grouped', adminController.getReviewsGroupedByRestaurant);
router.patch('/reviews/:id/status', adminController.toggleReviewStatus);
router.delete('/reviews/:id', adminController.deleteReview);

// Feedback Management (App Feedback)
router.get('/feedback', feedbackController.getAllFeedback);
router.delete('/feedback/:id', feedbackController.deleteFeedback);

module.exports = router;