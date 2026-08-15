const Review = require('../models/Review');
const Apartment = require('../models/Apartment');
const Service = require('../models/Service');

// @desc    Create a review for an apartment or service
// @route   POST /api/reviews
// @access  Private/Tenant
exports.createReview = async (req, res) => {
    // This function is correct and remains unchanged
    const { rating, comment, reviewForId, onModel } = req.body;
    if (!['Apartment', 'Service'].includes(onModel)) {
        return res.status(400).json({ message: 'Invalid model for review' });
    }
    try {
        const model = onModel === 'Apartment' ? Apartment : Service;
        const entity = await model.findById(reviewForId);
        if (!entity) { return res.status(404).json({ message: `${onModel} not found` }); }
        const alreadyReviewed = await Review.findOne({ user: req.user._id, reviewFor: reviewForId });
        if (alreadyReviewed) { return res.status(400).json({ message: 'You have already reviewed this item' }); }
        const review = new Review({ rating, comment, user: req.user._id, reviewFor: reviewForId, onModel });
        await review.save();
        const reviews = await Review.find({ reviewFor: reviewForId });
        entity.totalReviews = reviews.length;
        entity.averageRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
        await entity.save();
        res.status(201).json({ message: 'Review added successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get reviews for a specific apartment or service
// @route   GET /api/reviews/:id
// @access  Public
exports.getReviews = async (req, res) => {
    // This function is correct and remains unchanged
    try {
        const reviews = await Review.find({ reviewFor: req.params.id }).populate('user', 'name');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get reviews written by the logged-in user
// @route   GET /api/reviews/my-reviews
// @access  Private/Tenant
exports.getMyReviews = async (req, res) => {
    try {
        // --- THIS IS THE NEW ROBUST LOGIC ---
        // 1. Find all reviews by the user without complex population
        const reviews = await Review.find({ user: req.user._id }).sort({ createdAt: -1 });

        // 2. Manually and safely populate each review
        const populatedReviews = await Promise.all(
            reviews.map(async (review) => {
                if (review.onModel === 'Apartment') {
                    await review.populate({ path: 'reviewFor', select: 'name' });
                } else if (review.onModel === 'Service') {
                    await review.populate({
                        path: 'reviewFor',
                        select: 'serviceType provider',
                        populate: { path: 'provider', select: 'name' }
                    });
                }
                return review;
            })
        );

        res.json(populatedReviews);
    } catch (error) {
        console.error("Error fetching user's reviews:", error);
        res.status(500).json({ message: 'Server Error' });
    }
};