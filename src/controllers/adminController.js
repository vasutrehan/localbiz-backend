const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');
const Business = require('../models/Business');
const Review = require('../models/Review');

// @desc   Get dashboard stats
// @route  GET /api/admin/stats
// @access Private (admin)
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers, totalBusinesses, totalReviews,
    verifiedBusinesses, pendingVerification,
    categoryBreakdown, recentUsers, recentBusinesses,
  ] = await Promise.all([
    User.countDocuments(),
    Business.countDocuments({ isActive: true }),
    Review.countDocuments({ isVisible: true }),
    Business.countDocuments({ isVerified: true }),
    Business.countDocuments({ isVerified: false, isActive: true }),
    Business.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    User.find().sort('-createdAt').limit(5).select('name email createdAt role'),
    Business.find().sort('-createdAt').limit(5).select('name category isVerified rating createdAt'),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalBusinesses,
      totalReviews,
      verifiedBusinesses,
      pendingVerification,
      categoryBreakdown,
      recentUsers,
      recentBusinesses,
    },
  });
});

// @desc   Get all users
// @route  GET /api/admin/users
// @access Private (admin)
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort('-createdAt');
  res.status(200).json({ success: true, count: users.length, data: users });
});

// @desc   Update user role / status
// @route  PUT /api/admin/users/:id
// @access Private (admin)
exports.updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id,
    { role: req.body.role, isActive: req.body.isActive },
    { new: true, runValidators: true }
  );
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

// @desc   Get all businesses (admin view)
// @route  GET /api/admin/businesses
// @access Private (admin)
exports.getAllBusinesses = asyncHandler(async (req, res) => {
  const businesses = await Business.find()
    .populate('owner', 'name email')
    .sort('-createdAt');
  res.status(200).json({ success: true, count: businesses.length, data: businesses });
});

// @desc   Flag/unflag review
// @route  PUT /api/admin/reviews/:id
// @access Private (admin)
exports.moderateReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findByIdAndUpdate(
    req.params.id, { isVisible: req.body.isVisible }, { new: true }
  );
  if (!review) return next(new ErrorResponse('Review not found', 404));
  if (!req.body.isVisible) await Review.getAverageRating(review.business);
  res.status(200).json({ success: true, data: review });
});
