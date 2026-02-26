const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

const { protect, optionalProtect } = require('../middleware/authMiddleware');

router.get('/history', protect, chatController.getHistory);
router.get('/:id', protect, chatController.getChat);
router.post('/', optionalProtect, chatController.chat);
router.delete('/:id', protect, chatController.deleteChat);

module.exports = router;