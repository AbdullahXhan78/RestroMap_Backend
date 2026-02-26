const axios = require('axios');
const fs = require('fs');
const path = require('path');
const Chat = require('../models/Chat');

// Get all chats for the user (Sidebar history)
exports.getHistory = async (req, res) => {
  try {
    console.log(`Fetching history for user: ${req.user._id}`);
    const chats = await Chat.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title updatedAt'); // Lightweight fetch
    console.log(`Found ${chats.length} chats`);
    res.json(chats);
  } catch (err) {
    console.error("Error fetching history:", err);
    res.status(500).json({ message: 'Error fetching history', error: err.message });
  }
};

// Get single chat details
exports.getChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching chat', error: err.message });
  }
};

// Delete a chat session
exports.deleteChat = async (req, res) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    res.json({ message: 'Chat deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting chat', error: err.message });
  }
};

// Main Chat Handler (with persistence)
exports.chat = async (req, res) => {
  try {
    const { message, chatId } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    let chat;
    let isNewChat = false;
    const userId = req.user ? req.user._id : null;

    // If chatId provided, verify ownership and load
    if (chatId) {
      // Find chat by ID and ensure it belongs to the current user (or is a guest chat if user is null)
      chat = await Chat.findOne({ _id: chatId, user: userId });

      if (!chat) return res.status(404).json({ message: 'Chat session not found' });
    } else {
      // Create new chat
      isNewChat = true;
      chat = new Chat({
        user: userId,
        title: message.length > 30 ? message.substring(0, 30) + '...' : message,
        messages: []
      });
    }

    // Add User Message to History
    chat.messages.push({ role: 'user', content: message });

    // SAVE IMMEDIATELY so the chat exists even if AI fails
    await chat.save();

    // Call Python AI Service
    try {
      console.log(`Creating/updating chat for user: ${userId || 'guest'} Chat ID: ${chat._id}`);
      const aiResponse = await axios.post('http://127.0.0.1:8000/chat', {
        query: message
      }, { timeout: 180000 });

      console.log("AI Response received");
      const aiAnswer = aiResponse.data.answer;

      // Add Assistant Message
      chat.messages.push({ role: 'assistant', content: aiAnswer });
      chat.updatedAt = new Date(); // Explicit update time
      await chat.save();

      res.json({
        answer: aiAnswer,
        chatId: chat._id,
        title: chat.title,
        messages: chat.messages,
        context: aiResponse.data.context
      });

    } catch (aiError) {
      console.error("AI Service Error:", aiError.message);
      if (aiError.response) {
        console.error("AI Service detailed error:", JSON.stringify(aiError.response.data));
      }

      // Log Error to file
      const errorLog = `[${new Date().toISOString()}] AI Service Error: ${aiError.message}\n` +
        (aiError.response ? `Data: ${JSON.stringify(aiError.response.data)}\n` : '') +
        `Stack: ${aiError.stack}\n\n`;
      fs.appendFileSync(path.join(process.cwd(), 'chat_errors.log'), errorLog);

      if (aiError.code === 'ECONNREFUSED') {
        return res.json({
          answer: "The AI Brain is currently sleeping (Service Unavailable). Please ensure the python service is running on port 8000.",
          chatId: chat._id,
          context: []
        });
      }

      res.status(500).json({
        message: 'AI Service Error: ' + (aiError.response?.data?.detail || aiError.message),
        chatId: chat._id
      });
    }

  } catch (err) {
    console.error("Chat Controller Error:", err.message);
    res.status(500).json({ message: 'Server error processing chat' });
  }
};