const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Notification = require('../models/Notification');

// @desc   Get notifications for current user
// @route  GET /api/notifications
// @access Private
exports.getNotifications = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  const notifs = await Notification.find({ user: req.user.id })
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(limit);

  const unreadCount = await Notification.countDocuments({ user: req.user.id, read: false });

  res.status(200).json({ success: true, unreadCount, count: notifs.length, data: notifs });
});

// @desc   Mark a notification as read
// @route  PUT /api/notifications/:id/read
// @access Private
exports.markRead = asyncHandler(async (req, res, next) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { read: true },
    { new: true }
  );
  if (!notif) return next(new ErrorResponse('Notification not found', 404));
  res.status(200).json({ success: true, data: notif });
});

// @desc   Mark all notifications as read
// @route  PUT /api/notifications/read-all
// @access Private
exports.markAllRead = asyncHandler(async (req, res, next) => {
  await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
  res.status(200).json({ success: true });
});

// @desc   Delete a notification
// @route  DELETE /api/notifications/:id
// @access Private
exports.deleteNotification = asyncHandler(async (req, res, next) => {
  await Notification.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  res.status(200).json({ success: true, data: {} });
});

// Internal helper: create a notification (called by other services)
exports.createNotification = async ({ userId, title, body, type = 'system', data = {} }) => {
  return await Notification.create({ user: userId, title, body, type, data });
};
