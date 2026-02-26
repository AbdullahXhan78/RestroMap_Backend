const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const adminController = require('../controllers/adminController');

// Public routes
router.get('/debug/seed', adminController.forceSeed);
router.get('/top', restaurantController.getTopRated);
router.get('/explore', restaurantController.getExplore);
router.get('/', restaurantController.listRestaurants);
router.get('/internal/all-for-ai', restaurantController.getAllForAI);
router.get('/:id', restaurantController.getRestaurant);

router.get('/db-count', async (req, res) => {
    const count = await require('../models/Restaurant').countDocuments();
    res.json({ count });
});
module.exports = router;