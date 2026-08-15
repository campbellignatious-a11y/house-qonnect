const express = require('express');
const router = express.Router();
const {
  createApartment,
  getApartments,
  getApartmentById,
  updateApartment,
  deleteApartment,
  getMyApartments,
  getApartmentBookmarks, // 1. Import the new controller function
} = require('../controllers/apartmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.route('/')
  .post(protect, authorize('landlord'), upload.array('images', 5), createApartment)
  .get(getApartments);

router.route('/my-apartments')
  .get(protect, authorize('landlord'), getMyApartments);

// 2. Add the new route for fetching bookmark data
router.route('/:id/bookmarks')
  .get(protect, authorize('landlord'), getApartmentBookmarks);

router.route('/:id')
  .get(getApartmentById)
  .put(protect, authorize('landlord'), updateApartment)
  .delete(protect, authorize('landlord'), deleteApartment);

module.exports = router;