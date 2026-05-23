const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');

// Send token response helper
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  const options = {
    expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  };
  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      savedBusinessIds: user.savedBusinessIds,
    },
  });
};

// @desc   Register user
// @route  POST /api/auth/register
// @access Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone, role } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const allowedRole = ['customer', 'owner'].includes(role) ? role : 'customer';

  if (process.env.NODE_ENV === 'development') {
    console.log(`[AUTH][REGISTER] email=${normalizedEmail} role=${allowedRole} pwLen=${String(password || '').length}`);
  }

  const user = await User.create({ name, email: normalizedEmail, password, phone, role: allowedRole });
  sendTokenResponse(user, 201, res);
});

// @desc   Login user
// @route  POST /api/auth/login
// @access Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) return next(new ErrorResponse('Please provide email and password', 400));

  if (process.env.NODE_ENV === 'development') {
    console.log(`[AUTH][LOGIN] email=${normalizedEmail} pwLen=${String(password || '').length}`);
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    if (process.env.NODE_ENV === 'development') console.log('[AUTH][LOGIN] user not found');
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    if (process.env.NODE_ENV === 'development') console.log('[AUTH][LOGIN] password mismatch');
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
});

// @desc   Get current logged in user
// @route  GET /api/auth/me
// @access Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate('savedBusinessIds', 'name coverImage category rating');
  res.status(200).json({ success: true, data: user });
});

// @desc   Update user profile
// @route  PUT /api/auth/updateprofile
// @access Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = { name: req.body.name, phone: req.body.phone };
  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, { new: true, runValidators: true });
  res.status(200).json({ success: true, data: user });
});

// @desc   Update password
// @route  PUT /api/auth/updatepassword
// @access Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return next(new ErrorResponse('Current password is incorrect', 401));
  }
  user.password = req.body.newPassword;
  await user.save();
  sendTokenResponse(user, 200, res);
});

// @desc   Toggle save/unsave a business
// @route  PUT /api/auth/saved/:businessId
// @access Private
exports.toggleSaved = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  const bizId = req.params.businessId;
  const idx = user.savedBusinessIds.findIndex((id) => id.toString() === bizId);

  if (idx === -1) {
    user.savedBusinessIds.push(bizId);
  } else {
    user.savedBusinessIds.splice(idx, 1);
  }

  await user.save({ validateBeforeSave: false });
  res.status(200).json({
    success: true,
    saved: idx === -1,
    savedBusinessIds: user.savedBusinessIds,
  });
});

// @desc   Logout (clear cookie)
// @route  GET /api/auth/logout
// @access Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.cookie('token', 'none', { expires: new Date(Date.now() + 10 * 1000), httpOnly: true });
  res.status(200).json({ success: true, data: {} });
});

// @desc   Upload user avatar
// @route  PUT /api/auth/avatar
// @access Private
exports.uploadAvatar = asyncHandler(async (req, res, next) => {
  if (!req.file) return next(new ErrorResponse('Please upload a file', 400));
  const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  await User.findByIdAndUpdate(req.user.id, { avatar: url }, { new: true });
  res.status(200).json({ success: true, data: { avatar: url } });
});
