const User = require('../models/User');
const Apartment = require('../models/Apartment');

// @desc    Bookmark or unbookmark an apartment
// @route   PATCH /api/users/bookmark/:id
// @access  Private/Tenant
exports.bookmarkApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);
    if (!apartment) {
      return res.status(404).json({ message: 'Apartment not found' });
    }

    const user = await User.findById(req.user._id);

    const isBookmarked = user.bookmarkedApartments.includes(req.params.id);

    if (isBookmarked) {
      // Remove from bookmarks
      user.bookmarkedApartments = user.bookmarkedApartments.filter(
        (aptId) => aptId.toString() !== req.params.id
      );
      await user.save();
      res.json({ message: 'Apartment removed from bookmarks' });
    } else {
      // Add to bookmarks
      user.bookmarkedApartments.push(req.params.id);
      await user.save();
      res.json({ message: 'Apartment added to bookmarks' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get logged-in user's bookmarked apartments
// @route   GET /api/users/bookmarks
// @access  Private/Tenant
exports.getBookmarkedApartments = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('bookmarkedApartments');
        res.json(user.bookmarkedApartments);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};