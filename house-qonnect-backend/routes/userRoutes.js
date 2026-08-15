const express = require('express');
const router = express.Router();
const { bookmarkApartment, getBookmarkedApartments } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route to add or remove a bookmark
router.route('/bookmark/:id')
  .patch(protect, authorize('tenant'), bookmarkApartment);

// Route to get all of a user's bookmarks
router.route('/bookmarks')
  .get(protect, authorize('tenant'), getBookmarkedApartments);

module.exports = router;