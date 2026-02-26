const Review = require('../models/Review');
const Restaurant = require('../models/Restaurant');

exports.createReview = async (req, res) => {
    try {
        const { restaurantId, rating, text } = req.body;
        const userId = req.user._id;

        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

        const review = await Review.create({
            restaurant: restaurantId,
            user: userId,
            userName: req.user.username || 'Anonymous',
            rating,
            text
        });

        // Optional: Update restaurant average rating (simplistic logic)
        // In a real app, use aggregation or a background task
        const allReviews = await Review.find({ restaurant: restaurantId });
        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        restaurant.rating = parseFloat(avgRating.toFixed(1));
        restaurant.reviews = allReviews.length;
        await restaurant.save();

        res.status(201).json(review);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getRestaurantReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ restaurant: req.params.restaurantId })
            .populate('user', 'username')
            .sort({ createdAt: -1 });

        // Map reviews to ensure a name is always available
        const reviewsWithNames = reviews.map(r => ({
            ...r._doc,
            displayName: r.user?.username || r.userName || 'Anonymous Reviewer'
        }));

        res.json(reviewsWithNames);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};
