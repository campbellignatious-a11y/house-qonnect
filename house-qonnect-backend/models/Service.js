const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    provider: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    serviceType: {
        type: String,
        // --- UPDATED ENUM LIST ---
        // All new services have been added here in lowercase.
        enum: [
            'plumber', 
            'electrician', 
            'cleaner', 
            'boda rider',
            'food delivery',
            'carpenter',
            'painter',
            'laundry',
            'tailor',
            'internet provider',
            'mama fua',
            'relocators',
            'secondhand vendors'
        ],
        required: true,
    },
    description: { type: String, required: true },
    phone: { type: String, required: true },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
