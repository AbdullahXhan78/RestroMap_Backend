const Feedback = require('../models/Feedback');

exports.submitFeedback = async (req, res) => {
    try {
        const { rating, comment, restaurantId } = req.body;

        // Ensure user is attached by authMiddleware
        const userId = req.user._id;
        const userName = req.user.username || "Anonymous";

        const newFeedback = await Feedback.create({
            userId,
            userName,
            rating,
            comment,
            restaurantId: restaurantId || null
        });

        res.status(201).json({
            success: true,
            data: newFeedback,
            message: "Feedback submitted successfully"
        });
    } catch (err) {
        console.error("Feedback Submission Error:", err);
        res.status(500).json({ success: false, message: 'Server error submitting feedback' });
    }
};

exports.getAllFeedback = async (req, res) => {
    try {
        // Admin only usually, but for now just fetch
        const feedbacks = await Feedback.find().sort({ createdAt: -1 }).limit(50);
        res.json({ success: true, data: feedbacks });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
exports.deleteFeedback = async (req, res) => {
    try {
        await Feedback.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Feedback deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
