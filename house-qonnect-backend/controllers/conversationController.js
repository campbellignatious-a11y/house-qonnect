const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

// @desc    Start a new conversation or get an existing one
// @route   POST /api/conversations
// @access  Private
exports.startConversation = async (req, res) => {
    // This function is correct and does not need changes
    const { recipientId } = req.body;
    const senderId = req.user._id;
    if (!recipientId) {
        return res.status(400).json({ message: 'Recipient ID is required' });
    }
    try {
        let conversation = await Conversation.findOne({
            participants: { $all: [senderId, recipientId] },
        });
        if (!conversation) {
            conversation = await Conversation.create({
                participants: [senderId, recipientId],
            });
        }
        res.status(200).json(conversation);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Send a new message
// @route   POST /api/conversations/:conversationId/messages
// @access  Private
exports.sendMessage = async (req, res) => {
    // This function is also correct, the bug was in the data being sent to it
    const { conversationId } = req.params;
    const { body, recipientId } = req.body;
    const senderId = req.user._id;
    try {
        const message = await Message.create({
            conversationId,
            sender: senderId,
            recipient: recipientId,
            body,
        });
        // We populate the sender details to immediately return a useful object
        await message.populate('sender', 'name');
        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all conversations for the logged-in user
// @route   GET /api/conversations
// @access  Private
exports.getConversations = async (req, res) => {
    // This function is correct and does not need changes
    try {
        const conversations = await Conversation.find({ participants: req.user._id })
            .populate('participants', 'name')
            .sort({ updatedAt: -1 });
        res.json(conversations);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all messages and participants for a specific conversation
// @route   GET /api/conversations/:conversationId/messages
// @access  Private
exports.getMessages = async (req, res) => {
    const { conversationId } = req.params;
    try {
        // --- THIS IS THE CRITICAL FIX ---
        // 1. We find the conversation and get the full participant details.
        const conversation = await Conversation.findById(conversationId).populate('participants', 'name');

        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }
        if (!conversation.participants.some(p => p._id.equals(req.user._id))) {
            return res.status(403).json({ message: 'User not authorized for this conversation' });
        }
        
        // 2. We fetch the messages as before.
        const messages = await Message.find({ conversationId: conversationId })
            .populate('sender', 'name')
            .sort({ createdAt: 'asc' });
        
        // 3. We return BOTH the participants and the messages in a single, reliable object.
        res.json({ participants: conversation.participants, messages });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};