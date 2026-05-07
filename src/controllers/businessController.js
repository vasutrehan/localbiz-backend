const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Business = require('../models/Business');
const Review = require('../models/Review');

// @desc   Get all businesses (with advanced filtering)
// @route  GET /api/businesses
// @access Public
exports.getBusinesses = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});

// @desc   Get businesses within radius (geospatial)
// @route  GET /api/businesses/nearby?lat=28.40&lng=77.31&distance=5&unit=km
// @access Public
exports.getNearbyBusinesses = asyncHandler(async (req, res, next) => {
  const { lat, lng, distance = 5, unit = 'km', category, minRating, priceRange, isOpen } = req.query;

  if (!lat || !lng) return next(new ErrorResponse('Please provide lat and lng', 400));

  // Earth radius: km = 6378, miles = 3963
  const radius = unit === 'mi' ? distance / 3963 : distance / 6378;

  const filter = {
    location: {
      $geoWithin: { $centerSphere: [[parseFloat(lng), parseFloat(lat)], radius] },
    },
    isActive: true,
  };

  if (category && category !== 'all') filter.category = category;
  if (minRating) filter.rating = { $gte: parseFloat(minRating) };
  if (priceRange) filter.priceRange = { $in: priceRange.split(',').map(Number) };

  let query = Business.find(filter)
    .select('-__v')
    .lean();

  // Sort by distance using $nearSphere for accurate ordering
  const sortField = req.query.sort || 'distance';
  if (sortField === 'rating') query = query.sort({ rating: -1 });
  else if (sortField === 'newest') query = query.sort({ createdAt: -1 });
  else if (sortField === 'popular') query = query.sort({ totalReviews: -1 });

  const businesses = await query;

  // Compute haversine distance and isOpen for each business
  const now = new Date();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = dayNames[now.getDay()];
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const result = businesses.map((b) => {
    // Haversine
    const dLat = ((b.location.coordinates[1] - parseFloat(lat)) * Math.PI) / 180;
    const dLon = ((b.location.coordinates[0] - parseFloat(lng)) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((parseFloat(lat) * Math.PI) / 180) *
        Math.cos((b.location.coordinates[1] * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    const distKm = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;

    // isOpen
    const todayHours = b.openingHours?.[today];
    const isOpenNow = todayHours?.open && currentTime >= todayHours.from && currentTime <= todayHours.to;

    return { ...b, distance: distKm, isOpen: isOpenNow };
  });

  // Sort by distance if requested
  if (sortField === 'distance') result.sort((a, b) => a.distance - b.distance);

  // Filter open only
  const filtered = isOpen === 'true' ? result.filter((b) => b.isOpen) : result;

  res.status(200).json({ success: true, count: filtered.length, data: filtered });
});

// @desc   Full-text search businesses
// @route  GET /api/businesses/search?q=dal+makhani
// @access Public
exports.searchBusinesses = asyncHandler(async (req, res, next) => {
  const { q, lat, lng } = req.query;
  if (!q) return next(new ErrorResponse('Please provide a search query', 400));

  const results = await Business.find(
    { $text: { $search: q }, isActive: true },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(20)
    .lean();

  res.status(200).json({ success: true, count: results.length, data: results });
});

// @desc   Get single business
// @route  GET /api/businesses/:id
// @access Public
exports.getBusiness = asyncHandler(async (req, res, next) => {
  const business = await Business.findById(req.params.id)
    .populate('owner', 'name email phone')
    .lean();

  if (!business) return next(new ErrorResponse(`Business not found with id ${req.params.id}`, 404));

  // Increment view count
  await Business.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

  res.status(200).json({ success: true, data: business });
});

// @desc   Create business
// @route  POST /api/businesses
// @access Private (owner, admin)
exports.createBusiness = asyncHandler(async (req, res, next) => {
  req.body.owner = req.user.id;

  // Wrap coordinates in GeoJSON format
  if (req.body.latitude && req.body.longitude) {
    req.body.location = {
      type: 'Point',
      coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)],
    };
  }

  const business = await Business.create(req.body);

  if (req.user.role === 'customer') {
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user.id, { role: 'owner' });
  }

  res.status(201).json({ success: true, data: business });
});

// @desc   Update business
// @route  PUT /api/businesses/:id
// @access Private (owner of this biz or admin)
exports.updateBusiness = asyncHandler(async (req, res, next) => {
  let business = await Business.findById(req.params.id);
  if (!business) return next(new ErrorResponse('Business not found', 404));

  // Ensure owner or admin
  if (business.owner.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorised to update this business', 403));
  }

  if (req.body.latitude && req.body.longitude) {
    req.body.location = {
      type: 'Point',
      coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)],
    };
  }

  business = await Business.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.status(200).json({ success: true, data: business });
});

// @desc   Delete business
// @route  DELETE /api/businesses/:id
// @access Private (owner or admin)
exports.deleteBusiness = asyncHandler(async (req, res, next) => {
  const business = await Business.findById(req.params.id);
  if (!business) return next(new ErrorResponse('Business not found', 404));

  if (business.owner.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorised to delete this business', 403));
  }

  await business.deleteOne();
  await Review.deleteMany({ business: req.params.id });
  res.status(200).json({ success: true, data: {} });
});

// @desc   Track WhatsApp click
// @route  POST /api/businesses/:id/whatsapp-click
// @access Public
exports.trackWhatsAppClick = asyncHandler(async (req, res, next) => {
  await Business.findByIdAndUpdate(req.params.id, { $inc: { whatsappClickCount: 1 } });
  res.status(200).json({ success: true });
});

// @desc   Verify business (admin only)
// @route  PUT /api/businesses/:id/verify
// @access Private (admin)
exports.verifyBusiness = asyncHandler(async (req, res, next) => {
  const business = await Business.findByIdAndUpdate(
    req.params.id,
    { isVerified: req.body.isVerified ?? true },
    { new: true }
  );
  if (!business) return next(new ErrorResponse('Business not found', 404));
  res.status(200).json({ success: true, data: business });
});

// @desc   Upload business photo (cover image or logo)
// @route  PUT /api/businesses/:id/photo
// @access Private (owner, admin)
exports.uploadBusinessPhoto = asyncHandler(async (req, res, next) => {
  if (!req.file) return next(new ErrorResponse('Please upload a file', 400));
  const business = await Business.findById(req.params.id);
  if (!business) return next(new ErrorResponse('Business not found', 404));

  const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  const field = req.query.type === 'logo' ? 'logo' : 'coverImage';

  const update = field === 'coverImage'
    ? { coverImage: url, $push: { images: url } }
    : { logo: url };

  await Business.findByIdAndUpdate(req.params.id, update, { new: true });
  res.status(200).json({ success: true, data: { [field]: url } });
});

