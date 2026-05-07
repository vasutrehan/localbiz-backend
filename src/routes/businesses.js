const express = require('express');
const router = express.Router();
const {
  getBusinesses, getNearbyBusinesses, searchBusinesses,
  getBusiness, createBusiness, updateBusiness, deleteBusiness,
  trackWhatsAppClick, verifyBusiness, uploadBusinessPhoto,
} = require('../controllers/businessController');
const { protect, authorize } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const Business = require('../models/Business');
const upload = require('../middleware/upload');

// Include review router
const reviewRouter = require('./reviews');
router.use('/:businessId/reviews', reviewRouter);

router.get('/nearby', getNearbyBusinesses);
router.get('/search', searchBusinesses);

router
  .route('/')
  .get(advancedResults(Business, { path: 'owner', select: 'name email' }), getBusinesses)
  .post(protect, authorize('customer', 'owner', 'admin'), createBusiness);

router
  .route('/:id')
  .get(getBusiness)
  .put(protect, authorize('owner', 'admin'), updateBusiness)
  .delete(protect, authorize('owner', 'admin'), deleteBusiness);

router.post('/:id/whatsapp-click', trackWhatsAppClick);
router.put('/:id/verify', protect, authorize('admin'), verifyBusiness);
router.put('/:id/photo', protect, authorize('owner', 'admin'), upload.single('photo'), uploadBusinessPhoto);

module.exports = router;
