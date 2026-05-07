const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getReviews, addReview, updateReview, deleteReview, replyToReview, markHelpful,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.route('/').get(getReviews).post(protect, addReview);
router.route('/:id').put(protect, updateReview).delete(protect, deleteReview);
router.put('/:id/reply', protect, replyToReview);
router.put('/:id/helpful', protect, markHelpful);

module.exports = router;
