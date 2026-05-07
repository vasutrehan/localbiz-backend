const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Review = require('../models/Review');
const Business = require('../models/Business');

// @desc   Get reviews for a business
// @route  GET /api/businesses/:businessId/reviews
// @access Public
exports.getReviews = asyncHandler(async (req, res, next) => {
  const reviews = await Review.find({ business: req.params.businessId, isVisible: true })
    .populate('user', 'name avatar')
    .sort('-createdAt');

  res.status(200).json({ success: true, count: reviews.length, data: reviews });
});

// @desc   Add review
// @route  POST /api/businesses/:businessId/reviews
// @access Private
exports.addReview = asyncHandler(async (req, res, next) => {
  req.body.business = req.params.businessId;
  req.body.user = req.user.id;

  const business = await Business.findById(req.params.businessId);
  if (!business) return next(new ErrorResponse('Business not found', 404));

  // Check duplicate
  const existing = await Review.findOne({ business: req.params.businessId, user: req.user.id });
  if (existing) return next(new ErrorResponse('You have already reviewed this business', 400));

  const review = await Review.create(req.body);
  await review.populate('user', 'name avatar');

  res.status(201).json({ success: true, data: review });
});

// @desc   Update review
// @route  PUT /api/reviews/:id
// @access Private
exports.updateReview = asyncHandler(async (req, res, next) => {
  let review = await Review.findById(req.params.id);
  if (!review) return next(new ErrorResponse('Review not found', 404));

  if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorised to update this review', 403));
  }

  review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  // Trigger rating recalculation
  await Review.getAverageRating(review.business);
  res.status(200).json({ success: true, data: review });
});

// @desc   Delete review
// @route  DELETE /api/reviews/:id
// @access Private
exports.deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new ErrorResponse('Review not found', 404));

  if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorised', 403));
  }

  await review.deleteOne();
  res.status(200).json({ success: true, data: {} });
});

// @desc   Owner reply to a review
// @route  PUT /api/reviews/:id/reply
// @access Private (owner)
exports.replyToReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id).populate('business');
  if (!review) return next(new ErrorResponse('Review not found', 404));

  if (review.business.owner.toString() !== req.user.id) {
    return next(new ErrorResponse('Only the business owner can reply', 403));
  }

  review.ownerReply = req.body.reply;
  await review.save();
  res.status(200).json({ success: true, data: review });
});

// @desc   Mark review as helpful
// @route  PUT /api/reviews/:id/helpful
// @access Private
exports.markHelpful = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new ErrorResponse('Review not found', 404));

  if (review.helpfulVoters.includes(req.user.id)) {
    return next(new ErrorResponse('You already marked this as helpful', 400));
  }

  review.helpful += 1;
  review.helpfulVoters.push(req.user.id);
  await review.save();
  res.status(200).json({ success: true, helpful: review.helpful });
});
