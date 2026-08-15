const express = require('express');
const router = express.Router();
// 1. Import the new functions
const { 
  createService, 
  getServices, 
  getServiceById, 
  getMyService, 
  updateService, 
  deleteService 
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('service-provider'), createService)
  .get(getServices);

router.route('/my-service')
  .get(protect, authorize('service-provider'), getMyService);

// 2. Add the PUT and DELETE methods to this route
router.route('/:id')
  .get(getServiceById)
  .put(protect, authorize('service-provider'), updateService)
  .delete(protect, authorize('service-provider'), deleteService);

module.exports = router;