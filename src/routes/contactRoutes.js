const express = require('express');
const router = express.Router();
const { submitContactForm, getContactMessages } = require('../controllers/contactController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public route to submit contact form
router.post('/', submitContactForm);

// Protected admin route to see messages
router.get('/', protect, admin, getContactMessages);

module.exports = router;
