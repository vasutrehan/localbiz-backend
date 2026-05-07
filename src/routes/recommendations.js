const express = require('express');
const router = express.Router();
const axios = require('axios');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const { protect } = require('../middleware/auth');
const Business = require('../models/Business');

// @desc   Get AI recommendations for current user
// @route  GET /api/recommendations?lat=28.40&lng=77.31
// @access Private
router.get(
  '/',
  protect,
  asyncHandler(async (req, res, next) => {
    const { lat, lng } = req.query;

    try {
      // Call Python ML microservice
      const mlRes = await axios.get(`${process.env.ML_SERVICE_URL}/recommend`, {
        params: { userId: req.user.id.toString(), lat, lng },
        timeout: 5000,
      });

      const { recommendations } = mlRes.data;

      // Hydrate with full business data from MongoDB
      const businessIds = recommendations.map((r) => r.businessId);
      const businesses = await Business.find({ _id: { $in: businessIds }, isActive: true }).lean();

      const hydrated = recommendations
        .map((rec) => {
          const biz = businesses.find((b) => b._id.toString() === rec.businessId);
          if (!biz) return null;
          return { ...biz, score: rec.score, reason: rec.reason };
        })
        .filter(Boolean);

      res.status(200).json({ success: true, count: hydrated.length, data: hydrated });
    } catch (err) {
      // Fallback: return top-rated nearby businesses if ML service is down
      console.warn('ML service unavailable, using fallback recommendations'.yellow);
      const fallback = await Business.find({ isActive: true })
        .sort({ rating: -1, totalReviews: -1 })
        .limit(10)
        .lean();

      const withReason = fallback.map((b) => ({ ...b, score: 0.8, reason: 'Popular near you' }));
      res.status(200).json({ success: true, count: withReason.length, data: withReason, fallback: true });
    }
  })
);

module.exports = router;
