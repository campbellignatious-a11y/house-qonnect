const express = require('express');
const router = express.Router();
const {
  startConversation,
  sendMessage,
  getConversations,
  getMessages,
} = require('../controllers/conversationController');
const { protect } = require('../middleware/authMiddleware');

// All messaging routes are protected and require a user to be logged in
router.route('/').post(protect, startConversation).get(protect, getConversations);
router.route('/:conversationId/messages').post(protect, sendMessage).get(protect, getMessages);

module.exports = router;