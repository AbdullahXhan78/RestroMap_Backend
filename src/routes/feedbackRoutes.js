const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { submitFeedback, getAllFeedback } = require('../controllers/feedbackController');

router.post('/', protect, submitFeedback);
router.get('/', protect, getAllFeedback); // Protected for now

module.exports = router;
