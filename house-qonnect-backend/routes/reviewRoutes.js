const express = require('express');
const router = express.Router();
const { createReview, getReviews, getMyReviews } = require('../controllers/reviewController'); // 1. Import getMyReviews
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('tenant'), createReview);

// 2. Add the new route. Must be before '/:id'
router.route('/my-reviews')
  .get(protect, authorize('tenant'), getMyReviews);

router.route('/:id')
  .get(getReviews);

module.exports = router;