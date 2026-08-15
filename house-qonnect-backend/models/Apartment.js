const mongoose = require('mongoose');

const apartmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  area: { type: String, required: true, default: 'Kabarak' },
  type: {
    type: String,
    // CORRECTED ENUM: All values are lowercase and include all options from the form.
    enum: ['bedsitter', 'one bedroom', 'two bedroom', 'three bedroom', 'studio'],
    required: true
  },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  images: [{ type: String }],
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Apartment', apartmentSchema);